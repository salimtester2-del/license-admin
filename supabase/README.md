# Supabase Configuration

## Running Migrations Locally

```bash
# Push migrations to Supabase
supabase db push

# Pull schema changes
supabase db pull

# Reset local database
supabase db reset
```

## Setting Up RLS Policies

RLS policies are defined in `002_rls_policies.sql` migration.

### Testing RLS Policies

```bash
# Test with specific user role
# Run through supabase dashboard or CLI
```

## Environment for Supabase

The Supabase configuration uses the following environment:
- URL and API keys from Supabase dashboard
- Service Role Key for server-side operations
- Anon Key for client-side operations

## Backups

Supabase automatically backs up data. To export data:

```bash
supabase db pull --local
```

This will pull the current schema and can be used for backups.
