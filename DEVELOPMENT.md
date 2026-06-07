# Development Guide

## Adding New Features

This application is designed to be easily extensible. Here's how to add new features:

## 1. Adding a New API Endpoint

### Example: License Expiration Extension

```typescript
// src/app/api/licenses/[id]/extend/route.ts
import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { verifyAdminUser } from "@/server/admin"
import { updateLicense } from "@/server/licenses"
import { logLicenseAction } from "@/server/admin"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerComponentClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false }, { status: 401 })
    }

    const isAdmin = await verifyAdminUser(user.id)
    if (!isAdmin) {
      return NextResponse.json({ success: false }, { status: 403 })
    }

    const body = await request.json()
    const { days } = body // Days to extend

    // Calculate new expiration date
    const newDate = new Date()
    newDate.setDate(newDate.getDate() + days)

    const license = await updateLicense(params.id, {
      expires_at: newDate.toISOString(),
    })

    await logLicenseAction(
      params.id,
      "extended",
      user.id,
      `License extended by ${days} days`
    )

    return NextResponse.json({
      success: true,
      data: { license },
    })
  } catch (error) {
    console.error("Error extending license:", error)
    return NextResponse.json(
      { success: false, message: "Error extending license" },
      { status: 500 }
    )
  }
}
```

## 2. Adding a Database Migration

### Example: Adding Subscription Status

```sql
-- supabase/migrations/003_add_subscription_tracking.sql

ALTER TABLE public.licenses 
ADD COLUMN subscription_status TEXT CHECK (subscription_status IN ('active', 'cancelled', 'pending'));

ALTER TABLE public.licenses
ADD COLUMN subscription_renews_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX idx_licenses_subscription_status ON public.licenses(subscription_status);
```

Then run:
```bash
supabase db push
```

## 3. Adding a New Page

### Example: Payment Dashboard

```typescript
// src/app/dashboard/payments/page.tsx
"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      // Fetch from your API
      const response = await fetch("/api/payments")
      if (!response.ok) throw new Error("Failed to fetch")
      
      const data = await response.json()
      setPayments(data.data)
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8">Payment History</h1>
        
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid gap-4">
            {/* Render payments */}
          </div>
        )}
      </div>
    </div>
  )
}
```

## 4. Adding a Service Function

### Example: Email Service

```typescript
// src/server/email.ts
import nodemailer from "nodemailer" // Install: npm install nodemailer

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export async function sendLicenseExpringNotification(
  email: string,
  daysRemaining: number
) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `Your license expires in ${daysRemaining} days`,
      html: `
        <h2>License Expiring Soon</h2>
        <p>Your license will expire in ${daysRemaining} days.</p>
        <p>Please renew your license to continue using the service.</p>
      `,
    })
    return true
  } catch (error) {
    console.error("Error sending email:", error)
    return false
  }
}

export async function sendLicenseCreatedNotification(
  email: string,
  licenseKey: string
) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Your new license",
      html: `
        <h2>Welcome!</h2>
        <p>Your license has been created.</p>
        <p><strong>${licenseKey}</strong></p>
      `,
    })
    return true
  } catch (error) {
    console.error("Error sending email:", error)
    return false
  }
}
```

## 5. Adding Custom Hooks

### Example: useLicenses Hook

```typescript
// src/hooks/useLicenses.ts
import { useState, useEffect } from "react"

export function useLicenses(page = 1, limit = 10) {
  const [licenses, setLicenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchLicenses = async () => {
      try {
        const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() })
        const response = await fetch(`/api/licenses?${params}`)
        
        if (!response.ok) throw new Error("Failed to fetch")
        
        const data = await response.json()
        setLicenses(data.data.licenses)
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)))
      } finally {
        setLoading(false)
      }
    }

    fetchLicenses()
  }, [page, limit])

  return { licenses, loading, error }
}
```

## 6. Adding Components

### Example: License Card Component

```typescript
// src/components/dashboard/LicenseCard.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { License } from "@/validations"

interface LicenseCardProps {
  license: License
  onEdit?: (id: string) => void
}

export function LicenseCard({ license, onEdit }: LicenseCardProps) {
  const isExpired = license.expires_at && new Date(license.expires_at) < new Date()
  
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg font-mono">{license.license_key}</CardTitle>
            <CardDescription>{license.customer_name}</CardDescription>
          </div>
          <Badge variant={license.active ? "default" : "destructive"}>
            {license.active ? "Active" : "Disabled"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p>{license.email}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Plan</p>
            <p className="capitalize">{license.plan}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Devices</p>
            <p>{license.devices}/{license.max_devices}</p>
          </div>
          {license.expires_at && (
            <div>
              <p className="text-muted-foreground">Expires</p>
              <p className={isExpired ? "text-red-600" : ""}>
                {new Date(license.expires_at).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

## 7. Environment Variables for New Features

### Update .env.local

```bash
# Email Service
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@yourdomain.com

# Stripe (for payments)
STRIPE_API_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Telegram Notifications
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklmnoPQRSTuvwxyz
TELEGRAM_CHAT_ID=123456789

# Analytics
ANALYTICS_API_KEY=...
```

## Best Practices

1. **Always verify admin status** for protected endpoints
2. **Log all important actions** using `logLicenseAction()`
3. **Use TypeScript strict mode** for type safety
4. **Validate input** with Zod schemas
5. **Handle errors gracefully** and return appropriate HTTP status codes
6. **Use server functions** for database operations
7. **Keep API routes simple** - delegate to server functions
8. **Test thoroughly** before deploying

## Testing Your Changes

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Development server
npm run dev

# Build for production
npm run build
```

## Commit Convention

```
feat: add payment system integration
fix: correct license expiration check
docs: update deployment guide
style: format code with prettier
refactor: move license logic to service
test: add license verification tests
```

## Next Steps

After setting up the basic license system, consider adding:

1. **Payment Integration** - Accept payments via Stripe/Midtrans/Xendit
2. **Email Notifications** - Notify customers about expiration
3. **Analytics** - Track usage and generate reports
4. **Team Management** - Allow multiple admins
5. **Customer Portal** - Let customers manage their licenses
6. **API Keys** - Allow programmatic access
7. **Webhooks** - Integrate with external services
8. **Feature Flags** - Control feature rollouts

See [ARCHITECTURE.md](./ARCHITECTURE.md) for more information on adding features.
