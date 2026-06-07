# License Admin Panel

SaaS License Management Panel untuk Chrome Extension "AI Form Assistant".

## Fitur Utama

### 🔐 Authentication
- Login admin dengan email & password
- Session management via Supabase Auth
- Protected routes dengan middleware
- Logout functionality

### 📋 License Management
- Create, read, update, delete licenses
- Search dan filter licenses
- Pagination support
- Bulk actions
- Status tracking (active/disabled)
- Expiration dates
- Device tracking

### 🎫 License Generator
- Generate single atau multiple licenses
- Custom prefix support
- Format: `PREFIX-XXXX-XXXX-XXXX`
- Secure random generation

### 📊 Dashboard
- License statistics
- Quick actions
- Admin overview

### 🔍 Device Management
- Track devices per license
- Device limit enforcement
- Reset devices
- Remove specific devices

### 📝 Audit Logging
- Track semua perubahan license
- Admin activity logs
- License usage logs

### ✅ License Verification
- Public API untuk Chrome extension
- Verify license validity
- Device registration
- Expiration checking

## Tech Stack

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Styling**: Tailwind CSS + Shadcn/UI
- **Backend**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Hosting**: Vercel
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- Supabase account
- Vercel account (optional, for production)

### Installation

```bash
# Clone repository
git clone <your-repo>
cd license-admin

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Fill in your Supabase credentials
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# SUPABASE_SERVICE_ROLE_KEY=...

# Run migrations
supabase db push

# Start development server
npm run dev
```

Visit `http://localhost:3000`

## Project Structure

```
src/
├── app/              # Next.js App Router
├── components/       # React components
├── hooks/           # Custom hooks
├── lib/             # Utilities & helpers
├── server/          # Server functions
├── types/           # TypeScript types
├── validations/     # Zod schemas
└── styles/          # Global styles

supabase/
├── migrations/      # Database migrations
└── config.toml      # Supabase config
```

## API Documentation

### Authentication

- `POST /api/auth/login` - Login admin
- `POST /api/auth/logout` - Logout
- `GET /api/auth/user` - Get current user

### License Management

- `GET /api/licenses` - Get all licenses (paginated)
- `POST /api/licenses` - Create new license
- `GET /api/licenses/[id]` - Get license details
- `PATCH /api/licenses/[id]` - Update license
- `DELETE /api/licenses/[id]` - Delete license
- `POST /api/licenses/[id]/enable` - Enable license
- `POST /api/licenses/[id]/disable` - Disable license
- `POST /api/licenses/[id]/reset-devices` - Reset devices
- `POST /api/licenses/generate` - Generate licenses

### Public API

- `POST /api/verify-license` - Verify license (for extension)

## Available Scripts

```bash
# Development
npm run dev

# Production build
npm run build
npm start

# Type checking
npm run type-check

# Linting
npm run lint

# Database
npm run db:push      # Push migrations
npm run db:pull      # Pull schema
npm run db:reset     # Reset database

# Generate types
supabase gen types typescript --local
```

## Environment Variables

### Required

```
NEXT_PUBLIC_SUPABASE_URL=           # Your Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=      # Supabase anonymous key
SUPABASE_SERVICE_ROLE_KEY=          # Service role key (server-only!)
```

## Security

- ✅ Row Level Security (RLS) enabled on all tables
- ✅ Service Role Key only used on server
- ✅ Admin verification on all protected endpoints
- ✅ Middleware protection for admin routes
- ✅ Type-safe with TypeScript strict mode
- ✅ Input validation with Zod
- ✅ Security headers configured

See [SECURITY.md](./SECURITY.md) for detailed security practices.

## Deployment

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for complete deployment instructions.

Quick deploy to Vercel:

```bash
# 1. Push to GitHub
git push origin main

# 2. Import in Vercel
# https://vercel.com/new

# 3. Set environment variables in Vercel dashboard

# 4. Deploy!
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for architecture details and scaling information.

## Database Schema

### admins
- `id` - UUID
- `email` - String (unique)
- `role` - 'admin' | 'super_admin'
- `created_at` - Timestamp
- `updated_at` - Timestamp

### licenses
- `id` - UUID
- `license_key` - String (unique)
- `customer_name` - String
- `email` - String
- `active` - Boolean
- `plan` - 'free' | 'pro' | 'enterprise'
- `max_devices` - Integer
- `devices` - Integer
- `expires_at` - Timestamp (nullable)
- `notes` - String (nullable)
- `created_at` - Timestamp
- `updated_at` - Timestamp

### license_logs
- `id` - UUID
- `license_id` - UUID (foreign key)
- `action` - String
- `admin_id` - UUID (foreign key, nullable)
- `description` - String (nullable)
- `created_at` - Timestamp

### license_devices
- `id` - UUID
- `license_id` - UUID (foreign key)
- `device_id` - String
- `device_name` - String (nullable)
- `last_active_at` - Timestamp
- `created_at` - Timestamp

## Future Features

- [ ] Subscription system
- [ ] Payment gateway integration (Stripe, Midtrans, Xendit)
- [ ] Email notifications
- [ ] Telegram/Discord notifications
- [ ] Analytics dashboard
- [ ] Customer portal
- [ ] Reseller system
- [ ] Affiliate system
- [ ] API key management
- [ ] Team management
- [ ] Feature flags
- [ ] Update channel

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.

## Changelog

### v1.0.0
- Initial release
- Core license management
- Admin authentication
- License verification API
- Dashboard with statistics
- License generator
- Audit logging
