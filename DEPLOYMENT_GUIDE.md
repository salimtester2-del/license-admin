# License Admin Panel - Deployment Guide

## Prerequisites

- Node.js 18+ and npm 9+
- Vercel account (for hosting)
- Supabase project (for database and auth)
- Git

## Step 1: Database Setup (Supabase)

### 1.1 Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and API keys

### 1.2 Run Migrations
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-id your-project-id

# Push migrations
supabase db push
```

### 1.3 Create Admin User

In Supabase dashboard:
1. Go to SQL Editor
2. Run the following SQL:

```sql
INSERT INTO public.admins (id, email, role)
VALUES (
  gen_random_uuid(),
  'your-email@example.com',
  'super_admin'
);
```

### 1.4 Create Auth User

1. Go to Supabase > Authentication > Users
2. Click "Add user"
3. Enter email and password
4. Copy the user ID and update the admin record

## Step 2: Environment Configuration

### 2.1 Local Development

Create `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 2.2 Vercel Deployment

1. Create `.env.production.local`:
   - Same as above, but for production

2. Set environment variables in Vercel:
   - Go to Project > Settings > Environment Variables
   - Add the same variables

**IMPORTANT:** Never commit `.env.local` or `.env.production.local` to Git!

## Step 3: Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Visit http://localhost:3000
```

## Step 4: Deployment to Vercel

### 4.1 Connect Git Repository

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository

### 4.2 Configure Environment Variables

In Vercel dashboard:
1. Go to Project > Settings > Environment Variables
2. Add all required environment variables
3. Make sure to add them to Production environment

### 4.3 Deploy

```bash
# Vercel will automatically deploy on git push
# Or manually trigger deployment from dashboard
```

## Step 5: Post-Deployment

### 5.1 Test Login

1. Visit your deployed URL
2. Login with admin credentials
3. Verify dashboard loads correctly

### 5.2 Test License Generation

1. Go to License Generator
2. Generate a test license
3. Verify it appears in License Management

### 5.3 Test Extension Verification

Test the Chrome extension verification endpoint:

```bash
curl -X POST https://your-domain.com/api/verify-license \
  -H "Content-Type: application/json" \
  -d '{
    "licenseKey": "AIFA-XXXX-XXXX-XXXX",
    "deviceId": "test-device-123"
  }'
```

## Security Checklist

- [ ] Service Role Key is NOT in `.env.example` or version control
- [ ] All sensitive operations use server-side functions
- [ ] RLS policies are correctly configured
- [ ] Middleware protects admin routes
- [ ] Environment variables are set in Vercel
- [ ] CORS is properly configured
- [ ] Security headers are set (see next.config.ts)

## Monitoring & Maintenance

### 1. Regular Backups

Supabase automatically backs up your data, but you can:
```bash
# Export data
supabase db pull
```

### 2. Check Logs

Monitor logs in Vercel dashboard:
- Project > Deployments > Logs

### 3. Performance Monitoring

- Use Vercel Analytics
- Monitor database queries in Supabase dashboard

## Troubleshooting

### Login Issues

1. Verify Supabase URL and keys are correct
2. Check that admin user exists in database
3. Verify auth user matches admin record

### API Errors

1. Check browser console for errors
2. Verify middleware is not blocking routes
3. Check RLS policies in Supabase

### Database Connection Issues

1. Verify Supabase is running
2. Check network connectivity
3. Verify NEXT_PUBLIC_SUPABASE_URL is correct

## Scaling & Future Updates

This architecture is designed to scale:

1. Add new features in `src/features/` directory
2. Create new server functions in `src/server/`
3. Add new API routes as needed
4. Extend database schema with migrations

For more details, see `ARCHITECTURE.md`

## Support

For issues:
1. Check logs in Vercel
2. Check Supabase logs
3. Check browser console
4. Open an issue on GitHub
