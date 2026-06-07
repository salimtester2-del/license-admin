# Architecture & Scalability

## Project Structure

```
src/
├── app/                      # Next.js App Router
│   ├── api/                  # API Routes
│   │   ├── auth/            # Authentication endpoints
│   │   ├── licenses/        # License management APIs
│   │   └── verify-license/  # Public verification endpoint
│   ├── auth/                # Auth pages
│   ├── dashboard/           # Admin dashboard
│   └── layout.tsx           # Root layout
│
├── components/              # Reusable components
│   ├── ui/                 # UI components (shadcn/ui)
│   ├── dashboard/          # Dashboard-specific components
│   └── features/           # Feature-specific components
│
├── hooks/                  # Custom React hooks
├── lib/                    # Utilities & helpers
│   ├── supabase-client.ts  # Client-side Supabase
│   ├── supabase-server.ts  # Server-side Supabase
│   ├── license-generator.ts
│   ├── license-verifier.ts
│   └── utils.ts
│
├── server/                 # Server functions
│   ├── admin.ts           # Admin operations
│   ├── licenses.ts        # License operations
│   └── devices.ts         # Device management
│
├── types/                 # TypeScript types
│   └── database.types.ts  # Generated DB types
│
├── validations/           # Zod schemas
│   └── index.ts
│
└── styles/               # Global styles
    └── globals.css
```

## Service Layer Architecture

### 1. Server Functions (`src/server/`)

Each server module handles database operations with full RLS support:

```typescript
// src/server/licenses.ts
export async function createLicense(...) { }
export async function getLicense(...) { }
export async function updateLicense(...) { }
export async function deleteLicense(...) { }
export async function getAllLicenses(...) { }
```

**Benefits:**
- Centralized database logic
- Type-safe operations
- Easy to reuse across API routes
- Server-side only (secure)

### 2. API Routes (`src/app/api/`)

API routes handle HTTP requests and delegate to server functions:

```typescript
// src/app/api/licenses/route.ts
export async function GET(request: NextRequest) {
  // Verify auth
  // Call server function
  // Return response
}
```

**Benefits:**
- Clear REST structure
- Built-in middleware support
- Easy rate limiting
- Request/response handling

### 3. Client-Side (`src/components/`)

Components use APIs to fetch data:

```typescript
// Fetch in useEffect
const response = await fetch("/api/licenses")
const data = await response.json()
```

**Benefits:**
- Clean separation
- Type-safe responses
- Error handling
- Loading states

## Adding New Features

### Example: Payment System

1. Create server function:

```typescript
// src/server/payments.ts
export async function createPayment(licenseId: string, amount: number) {
  // Use Stripe/Midtrans/Xendit
}
```

2. Create API route:

```typescript
// src/app/api/payments/route.ts
export async function POST(request: NextRequest) {
  const isAdmin = await verifyAdminUser(user.id)
  const payment = await createPayment(licenseId, amount)
  return NextResponse.json({ success: true, data: { payment } })
}
```

3. Create page/component:

```typescript
// src/app/dashboard/payments/page.tsx
export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  
  useEffect(() => {
    fetch("/api/payments").then(r => r.json()).then(d => setPayments(d.data))
  }, [])
}
```

### Future Features to Add

#### 1. Subscription System

```typescript
// src/server/subscriptions.ts
export async function createSubscription(...) { }
export async function updateSubscription(...) { }
export async function cancelSubscription(...) { }

// Database table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  license_id UUID REFERENCES licenses(id),
  plan TEXT,
  status TEXT,
  renewal_date TIMESTAMP,
  ...
)
```

#### 2. Payment Gateway Integration

```typescript
// src/server/stripe.ts
export async function createPaymentIntent(...) { }
export async function handleWebhook(...) { }

// src/app/api/webhooks/stripe/route.ts
export async function POST(request: NextRequest) {
  const event = await validateStripeWebhook(request)
  await handleStripeEvent(event)
}
```

#### 3. Notifications

```typescript
// src/server/notifications.ts
export async function sendEmail(...) { }
export async function sendTelegram(...) { }
export async function sendDiscord(...) { }

// Integration
await sendEmail(customer.email, "License expiring soon")
await sendTelegram(adminId, "New license created")
```

#### 4. Analytics

```typescript
// src/server/analytics.ts
export async function trackLicenseUsage(...) { }
export async function generateReport(...) { }

// Database table
CREATE TABLE analytics (
  id UUID PRIMARY KEY,
  license_id UUID,
  action TEXT,
  timestamp TIMESTAMP,
  ...
)
```

#### 5. Team Management

```typescript
// src/server/teams.ts
export async function createTeam(...) { }
export async function addMember(...) { }
export async function removeMember(...) { }

// Database tables
CREATE TABLE teams (...)
CREATE TABLE team_members (...)
```

#### 6. API Key Management

```typescript
// src/server/api-keys.ts
export async function generateApiKey(...) { }
export async function revokeApiKey(...) { }
export async function validateApiKey(...) { }

// Database table
CREATE TABLE api_keys (
  id UUID PRIMARY KEY,
  key_hash TEXT UNIQUE,
  admin_id UUID REFERENCES admins(id),
  ...
)
```

## Database Scaling

### Current Schema

- `admins` - Admin users
- `licenses` - License records
- `license_logs` - Audit logs
- `license_devices` - Device tracking

### Scaling Considerations

1. **Indexes**
   - Added on `license_key`, `email`, `active`, `expires_at`
   - Add custom indexes for new queries

2. **Partitioning**
   - For large license tables, partition by `created_at`
   - Use monthly partitions

3. **Caching**
   - Cache frequently accessed data with Redis
   - Use Supabase Caching features

4. **Replication**
   - Enable read replicas for analytics queries
   - Use logical replication for backups

## Performance Optimization

### 1. Database Queries

```typescript
// ✅ Good - Only fetch needed columns
const { data } = await supabase
  .from("licenses")
  .select("id, license_key, customer_name, email")
  .limit(100)

// ❌ Bad - Fetching all columns
const { data } = await supabase
  .from("licenses")
  .select("*")
```

### 2. Caching

```typescript
// Use SWR for client-side caching
import useSWR from "swr"

export function useLicenses() {
  const { data, error, isLoading } = useSWR(
    "/api/licenses",
    fetcher,
    { revalidateOnFocus: false }
  )
  return { data, error, isLoading }
}
```

### 3. Pagination

Always paginate large datasets:

```typescript
const params = new URLSearchParams({
  page: "1",
  limit: "10"
})

const response = await fetch(`/api/licenses?${params}`)
```

## Monitoring & Observability

### 1. Application Logs

Use Vercel built-in logging:
```bash
vercel logs <deployment-url>
```

### 2. Error Tracking

Add error tracking (optional):
```bash
npm install @sentry/nextjs
```

### 3. Performance Monitoring

Monitor Web Vitals in Vercel Analytics:
- Largest Contentful Paint (LCP)
- First Input Delay (FID)
- Cumulative Layout Shift (CLS)

## Testing Strategy

### Unit Tests

```typescript
// tests/license-generator.test.ts
import { generateLicenseKey } from "@/lib/license-generator"

describe("License Generator", () => {
  it("generates valid license keys", () => {
    const key = generateLicenseKey("TEST")
    expect(key).toMatch(/^TEST-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/)
  })
})
```

### Integration Tests

```typescript
// tests/api/licenses.test.ts
describe("POST /api/licenses", () => {
  it("creates a new license", async () => {
    const response = await fetch("/api/licenses", {
      method: "POST",
      body: JSON.stringify({ ... })
    })
    expect(response.status).toBe(201)
  })
})
```

## Production Checklist

- [ ] All environment variables configured
- [ ] Database migrations applied
- [ ] RLS policies verified
- [ ] Authentication tested
- [ ] API endpoints tested
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] Security headers set
- [ ] Rate limiting configured
- [ ] Backups configured
- [ ] Monitoring enabled
- [ ] Documentation updated

## Deployment Strategies

### Blue-Green Deployment

Use Vercel's automatic deployments:
1. Deploy to staging first
2. Test thoroughly
3. Merge to main branch
4. Automatic production deployment

### Rollback

```bash
# If issues found, redeploy previous version
vercel --prod --yes
```

## Cost Optimization

### Supabase

- Free tier: Up to 500MB database, 2GB bandwidth
- Scale as needed with pay-as-you-go
- Use PostgREST for efficient queries

### Vercel

- Generous free tier for hobby projects
- Scales automatically with traffic
- Pay only for usage over limits

### Recommendations

- Monitor usage in dashboards
- Use database indexes efficiently
- Cache frequently accessed data
- Set up budget alerts
