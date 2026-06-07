# License Admin Panel - Security Best Practices

## Critical Security Requirements

### 1. Service Role Key Protection

**NEVER expose the Service Role Key to the browser!**

✅ **CORRECT:**
- Use Service Role Key only in:
  - Server Actions
  - API Routes (server-side)
  - Edge Functions
  - Server Components (next/server exports)

❌ **WRONG:**
- Never use in client components
- Never expose in environment variables sent to client
- Never commit to version control

**Implementation:**
```typescript
// ✅ Correct - Server-side only
import { supabaseServer } from "@/lib/supabase-server"

export async function deleteAdminLicense(licenseId: string) {
  const { error } = await supabaseServer
    .from("licenses")
    .delete()
    .eq("id", licenseId)
}

// ❌ Wrong - Don't do this in client
// const response = await fetch("/api/...", {
//   headers: { "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` }
// })
```

### 2. Row Level Security (RLS)

All tables must have RLS enabled and policies configured:

```sql
-- Enable RLS
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
CREATE POLICY "Admins can view all licenses" ON public.licenses
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );
```

**Key Points:**
- RLS policies are the first line of defense
- Never rely on client-side authorization alone
- Test policies with various user scenarios

### 3. Authentication

```typescript
// ✅ Always verify auth before sensitive operations
const supabase = createServerComponentClient({ cookies })
const { data: { user } } = await supabase.auth.getUser()

if (!user) {
  return NextResponse.json({ success: false }, { status: 401 })
}

// ✅ Verify admin status
const isAdmin = await verifyAdminUser(user.id)
if (!isAdmin) {
  return NextResponse.json({ success: false }, { status: 403 })
}
```

### 4. Middleware Protection

Middleware protects routes before they reach API handlers:

```typescript
// src/middleware.ts
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public).*)"],
}

export async function middleware(request: NextRequest) {
  if (isProtectedRoute(request.pathname)) {
    const token = request.cookies.get("sb-access-token")?.value
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }
  }
}
```

## Validation & Input Sanitization

### 1. Use Zod for Validation

```typescript
import { z } from "zod"

const CreateLicenseSchema = z.object({
  customer_name: z.string().min(1).max(255),
  email: z.string().email(),
  max_devices: z.number().int().positive(),
})

// Validate input
const input = CreateLicenseSchema.parse(body)
```

### 2. Type Safety

Always use TypeScript strict mode:

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}
```

## API Security

### 1. Protect All Admin Endpoints

```typescript
// ✅ Every admin endpoint must verify auth
export async function POST(request: NextRequest) {
  const supabase = createServerComponentClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ success: false }, { status: 401 })
  }

  const isAdmin = await verifyAdminUser(user.id)
  if (!isAdmin) {
    return NextResponse.json({ success: false }, { status: 403 })
  }

  // Proceed with operation
}
```

### 2. Rate Limiting

For production, implement rate limiting:

```typescript
// Consider using: https://vercel.com/docs/edge-middleware/libraries#rate-limiting
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 h"),
})

const { success } = await ratelimit.limit(ip)
if (!success) {
  return new Response("Rate limit exceeded", { status: 429 })
}
```

### 3. CORS Configuration

For the verify-license endpoint (public):

```typescript
// Headers for public endpoints
const headers = {
  "Access-Control-Allow-Origin": "https://your-extension-domain.com",
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Allow-Headers": "Content-Type",
}
```

## Data Protection

### 1. Encryption at Rest

Supabase provides encryption at rest automatically.

### 2. Encryption in Transit

Always use HTTPS:
- Vercel provides automatic HTTPS
- All environment variables are encrypted

### 3. Sensitive Data

Never log sensitive data:

```typescript
// ❌ Don't do this
console.log("License key:", licenseKey)

// ✅ Do this
console.log("License key created")
```

## Audit Logging

Log all sensitive operations:

```typescript
// Log license changes
await logLicenseAction(
  licenseId,
  "created",
  user.id,
  "License created by admin"
)
```

**What to Log:**
- License creation/update/delete
- Admin login/logout
- Failed access attempts
- Device registration
- License expiration

## Environment Variables

### Production Environment

```bash
# .env.production (never commit)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxxxxx...

# Server only
SUPABASE_SERVICE_ROLE_KEY=xxxxxxxx...
```

### Vercel Setup

1. Go to Project Settings > Environment Variables
2. Add variables for Production only
3. Never add Service Role Key to Public variables

## Security Headers

Configured in `next.config.ts`:

```typescript
headers: async () => {
  return [
    {
      source: "/:path*",
      headers: [
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
        {
          key: "X-Frame-Options",
          value: "DENY",
        },
        {
          key: "X-XSS-Protection",
          value: "1; mode=block",
        },
      ],
    },
  ]
}
```

## Regular Security Audits

### Monthly Checklist

- [ ] Review RLS policies
- [ ] Check audit logs for suspicious activity
- [ ] Update dependencies: `npm update`
- [ ] Run security audit: `npm audit`
- [ ] Review access logs in Vercel
- [ ] Verify no credentials in logs

### Quarterly Checklist

- [ ] Review admin user list
- [ ] Check for unused API keys
- [ ] Review database backups
- [ ] Security training for team

## Incident Response

### If Service Role Key is Compromised

1. Immediately rotate the key in Supabase
2. Review access logs
3. Deploy new key to Vercel
4. Audit all changes made

### If Account is Breached

1. Reset password immediately
2. Audit recent activities
3. Check all sessions
4. Notify users if necessary

## Resources

- [Supabase Security](https://supabase.com/docs/guides/self-hosting/security)
- [OWASP Top 10](https://owasp.org/Top10/)
- [Next.js Security](https://nextjs.org/docs/routing/middleware#security)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/nodejs-security/)
