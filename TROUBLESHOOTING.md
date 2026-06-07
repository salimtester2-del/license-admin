# Troubleshooting Guide

## Common Issues

### 1. "Cannot find module '@supabase/supabase-js'"

**Solution:**
```bash
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
```

### 2. "NEXT_PUBLIC_SUPABASE_URL is not defined"

**Solution:**
- Check `.env.local` file exists
- Ensure variables are set correctly
- Restart development server: `npm run dev`

### 3. "Service Role Key is undefined"

**Error:** This means the `SUPABASE_SERVICE_ROLE_KEY` is being accessed on the client.

**Solution:**
- Only use `supabaseServer` from `src/lib/supabase-server.ts` in server-side functions
- Never pass Service Role Key to client components
- Check that API route is using server-side Supabase client

### 4. Login Fails with "Invalid login credentials"

**Solution:**
1. Verify user exists in Supabase Authentication
2. Check admin record exists in database
3. Verify IDs match:
   ```sql
   SELECT id, email FROM public.admins;
   ```
4. Test credentials in Supabase dashboard

### 5. RLS Policy Errors

**Error:** "new row violates row-level security policy"

**Solution:**
1. Check RLS policy is correct:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'licenses';
   ```
2. Verify user is authenticated
3. Check user role/admin status
4. Test policy with specific user ID

### 6. "Next.js Server and Client Tree Mismatch"

**Error:** "useClient" directive but running server code

**Solution:**
- Add `"use client"` at the top of client components
- Don't use async components with client directive
- Use Server Components for data fetching

### 7. Build Fails with TypeScript Errors

**Solution:**
```bash
# Check for errors
npm run type-check

# Fix issues and rebuild
npm run build
```

Common issues:
- Missing type definitions
- Incorrect type usage
- Missing `await` on async functions

### 8. Database Connection Timeout

**Solution:**
1. Check Supabase project is running
2. Verify URL is correct:
   ```bash
   echo $NEXT_PUBLIC_SUPABASE_URL
   ```
3. Check network connectivity
4. Verify firewall allows connections

### 9. License Verification Returns "Invalid"

**Solution:**
1. Verify license exists:
   ```sql
   SELECT * FROM licenses WHERE license_key = 'AIFA-XXXX-XXXX-XXXX';
   ```
2. Check license is active
3. Check expiration date hasn't passed
4. Verify device limit not exceeded

### 10. Pagination Shows Wrong Page Count

**Solution:**
- Ensure limit parameter is consistent
- Check total count from API response
- Verify query string parameters

## Performance Issues

### 1. Slow License Search

**Solution:**
```sql
-- Create index on search columns
CREATE INDEX idx_licenses_search ON public.licenses(
  license_key,
  customer_name,
  email
);
```

### 2. Dashboard Takes Long to Load

**Solution:**
1. Check network tab in DevTools
2. Reduce API payload size
3. Implement pagination
4. Cache frequent queries

### 3. Memory Leak in Hooks

**Solution:**
```typescript
useEffect(() => {
  return () => {
    // Cleanup subscriptions
  }
}, []) // Don't forget dependencies
```

## Development Issues

### 1. Hot Reload Not Working

**Solution:**
```bash
# Restart development server
npm run dev
```

### 2. ESLint Errors

**Solution:**
```bash
# Fix automatically
npm run lint -- --fix

# Format code
npm run format
```

### 3. Port 3000 Already in Use

**Solution:**
```bash
# Kill process on port 3000
# macOS/Linux:
lsof -ti:3000 | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port:
npm run dev -- -p 3001
```

## Deployment Issues

### 1. "Invalid API Key" on Production

**Solution:**
1. Verify environment variables in Vercel
2. Check Service Role Key is set for production
3. Redeploy with new variables

### 2. Database Connection Fails After Deploy

**Solution:**
1. Verify Supabase URL is correct
2. Check API keys match between environments
3. Test connection manually:
   ```bash
   curl https://your-domain.com/api/licenses
   ```

### 3. Middleware Blocks All Requests

**Solution:**
1. Check middleware config matches routes
2. Verify auth cookies are set correctly
3. Test without auth:
   ```bash
   curl -H "Authorization: Bearer token" https://your-domain.com/api/licenses
   ```

## Debugging Tips

### 1. Enable Debug Logging

```typescript
// In server functions
console.log("Debug:", {
  userId: user?.id,
  isAdmin: adminStatus,
  timestamp: new Date().toISOString(),
})
```

### 2. Check Browser Console

- DevTools > Console tab
- Look for JavaScript errors
- Check Network tab for failed requests

### 3. Check Vercel Logs

```bash
vercel logs <project-url> --follow
```

### 4. Check Supabase Logs

- Supabase Dashboard > Logs
- Check for SQL errors
- Monitor API usage

### 5. Use Postman/Curl to Test APIs

```bash
# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Test license creation
curl -X POST http://localhost:3000/api/licenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{"customer_name":"Test","email":"test@example.com","plan":"pro"}'
```

## Getting Help

1. **Check logs** - Supabase, Vercel, browser console
2. **Review code** - Look for obvious mistakes
3. **Search docs** - Next.js, Supabase, React documentation
4. **Test in isolation** - Narrow down the issue
5. **Ask for help** - Include error message and relevant code

## Still Having Issues?

1. Check [GitHub Issues](https://github.com) for similar problems
2. Review [Stack Overflow](https://stackoverflow.com)
3. Ask in community forums
4. Contact Supabase or Vercel support
