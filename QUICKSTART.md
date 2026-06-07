# Quick Start Guide

## 5-Minute Setup

### 1. Prerequisites

- Node.js 18+ installed
- Supabase account
- Git

### 2. Clone & Install

```bash
git clone <your-repo>
cd license-admin
npm install
```

### 3. Setup Supabase

1. Go to [supabase.com](https://supabase.com) and create a project
2. Wait for project to initialize
3. Copy your project URL and API keys

### 4. Configure Environment

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

### 5. Run Migrations

```bash
npx supabase link --project-id YOUR_PROJECT_ID
npx supabase db push
```

### 6. Create Admin User

In Supabase SQL Editor, run:

```sql
-- Get user ID first (create auth user in dashboard first)
INSERT INTO public.admins (id, email, role)
VALUES ('user-uuid-here', 'your@email.com', 'super_admin');
```

### 7. Start Development

```bash
npm run dev
```

Visit `http://localhost:3000`

## First Steps

1. **Login**: Use email & password you set in Supabase
2. **Generate License**: Dashboard → License Generator → Generate test license
3. **Test Verification**: `curl -X POST http://localhost:3000/api/verify-license -H "Content-Type: application/json" -d '{"licenseKey":"AIFA-XXXX-XXXX-XXXX","deviceId":"test-device"}'`
4. **View Dashboard**: Dashboard → License Management

## Common Commands

```bash
# Development
npm run dev

# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
npm start

# Database
npm run db:push        # Apply migrations
npm run db:pull        # Pull schema changes
npm run db:reset       # Reset local database
```

## Structure Overview

```
src/
├── app/              # Pages & API routes
├── components/       # Reusable components
├── lib/             # Helpers & utilities
├── server/          # Server functions
└── types/           # TypeScript definitions
```

## Next Steps

1. Read [README.md](./README.md) for full documentation
2. Check [ARCHITECTURE.md](./ARCHITECTURE.md) for scalability
3. Review [SECURITY.md](./SECURITY.md) for best practices
4. See [DEVELOPMENT.md](./DEVELOPMENT.md) for adding features

## Troubleshooting

**Problem**: "Cannot find module '@supabase/supabase-js'"
```bash
npm install
```

**Problem**: "NEXT_PUBLIC_SUPABASE_URL is not defined"
- Check `.env.local` file exists
- Restart: `npm run dev`

**Problem**: Login fails
- Create Supabase auth user first
- Add admin record to database
- Verify IDs match

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for more help.

## What's Included

✅ Full-featured license management
✅ Admin authentication
✅ License verification API
✅ Dashboard with UI
✅ License generator
✅ Audit logging
✅ Device tracking
✅ Production-ready security
✅ TypeScript support
✅ Responsive design

## Deployment

Ready for production? See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

Quick deploy:
1. Push to GitHub
2. Create Vercel project
3. Set environment variables
4. Deploy!

## Need Help?

- Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- Review [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- Check browser console for errors
- Review Supabase logs
