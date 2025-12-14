# System Architecture

## Overview

Monorepo starter kit for internal tools with AdonisJS backend and Next.js frontend.

**Two main components:**
1. **Backend** - AdonisJS 6 API server with authentication
2. **Frontend** - Next.js 14 dashboard with protected routes

## Project Structure

```
├── backend/               # AdonisJS 6 API
│   ├── app/
│   │   ├── controllers/   # HTTP request handlers
│   │   ├── models/        # Lucid ORM models
│   │   ├── middleware/    # Auth, admin guards
│   │   └── validators/    # Request validation
│   ├── database/
│   │   └── migrations/    # Database schema
│   └── start/
│       ├── routes.ts      # API routes
│       └── kernel.ts      # Middleware registration
│
├── frontend/              # Next.js 14 dashboard
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # UI components
│   │   ├── contexts/      # Auth context
│   │   └── lib/           # API client, utilities
│   └── public/
│
└── packages/
    └── shared/            # Shared TypeScript types
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            AUTHENTICATION FLOW                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  INVITE FLOW (Admin creates user)                                           │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │  Admin   │───▶│  Create  │───▶│  Email   │───▶│  User    │              │
│  │  Panel   │    │  Invite  │    │  Sent    │    │ Accepts  │              │
│  └──────────┘    └──────────┘    └──────────┘    └────┬─────┘              │
│                                                       │                      │
│                                                       ▼                      │
│                                              ┌──────────────┐                │
│                                              │   Account    │                │
│                                              │   Created    │                │
│                                              └──────────────┘                │
│                                                                              │
│  LOGIN FLOW                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │  Login   │───▶│ Validate │───▶│  Create  │───▶│ Dashboard│              │
│  │  Form    │    │  Creds   │    │ Session  │    │  Access  │              │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘              │
│                                                                              │
│  PASSWORD RESET FLOW                                                         │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │  Forgot  │───▶│  Create  │───▶│  Email   │───▶│  Reset   │              │
│  │  Form    │    │  Token   │    │  Sent    │    │  Form    │              │
│  └──────────┘    └──────────┘    └──────────┘    └────┬─────┘              │
│                                                       │                      │
│                                                       ▼                      │
│                                              ┌──────────────┐                │
│                                              │  Auto-Login  │                │
│                                              └──────────────┘                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## API Routes

### Public Routes
```
POST /auth/login              # Email/password login
POST /auth/forgot-password    # Request password reset
GET  /auth/reset-password/:token   # Validate reset token
POST /auth/reset-password/:token   # Submit new password
GET  /auth/invite/:token      # Validate invite token
POST /auth/invite/:token/accept    # Accept invite, create account
```

### Protected Routes (Auth Required)
```
POST /auth/logout             # End session
GET  /auth/me                 # Current user info
GET  /api/*                   # Your domain API routes go here
```

### Admin Routes (Auth + Admin Role)
```
GET  /admin/invites           # List all invites
POST /admin/invites           # Create new invite
DELETE /admin/invites/:id     # Revoke invite
POST /admin/invites/:id/resend    # Resend invite email
```

## Frontend Routes

### Public Pages
```
/login                 # Login form
/forgot-password       # Request password reset
/reset-password        # Reset password form (with token)
/accept-invite         # Accept invite form (with token)
```

### Protected Pages (Redirect to /login if not authenticated)
```
/                      # Dashboard home
/settings              # User settings
```

## Database Schema

See `data_schema.md` for full schema.

```
users                  # Dashboard users with roles
invite_tokens          # Pending user invitations
password_reset_tokens  # Password reset requests
```

## Middleware

### `auth` Middleware
- Validates session cookie
- Redirects to login if not authenticated
- Attaches `auth.user` to request context

### `admin` Middleware
- Requires `auth` middleware first
- Checks `user.role === 'admin'`
- Returns 403 if not admin

### `guest` Middleware
- For login/register pages
- Redirects to dashboard if already authenticated

## Session Management

- **Storage:** Redis-backed sessions (via `@adonisjs/session`)
- **Cookie:** `httpOnly`, `secure` in production, `sameSite: lax`
- **Expiry:** 7 days (configurable in `config/session.ts`)

## Error Handling

- **401 Unauthorized** - Not logged in
- **403 Forbidden** - Logged in but lacks permission (not admin)
- **404 Not Found** - Resource doesn't exist
- **422 Unprocessable** - Validation errors (returns field-level errors)

## Infrastructure

```
Local Development:
├── Docker Compose
│   ├── Postgres 16
│   ├── Redis 7
│   └── MailHog (email testing)
├── Frontend: localhost:3000
└── Backend: localhost:3333

Production:
├── Frontend: Next.js (Vercel, PM2, or Docker)
├── Backend: AdonisJS (PM2 or Docker)
├── Postgres: Neon, Supabase, or self-hosted
├── Redis: Upstash or self-hosted
└── Reverse Proxy: Caddy or Nginx
```

## Adding New Features

### Adding a Protected API Route

1. Create controller:
   ```bash
   yarn workspace @starter/backend node ace make:controller Items
   ```

2. Add route in `start/routes.ts`:
   ```typescript
   router
     .group(() => {
       router.get('/items', [ItemsController, 'index'])
       router.post('/items', [ItemsController, 'store'])
     })
     .prefix('/api')
     .use(middleware.auth())
   ```

### Adding an Admin-Only Route

```typescript
router
  .group(() => {
    router.get('/admin/users', [UsersController, 'index'])
  })
  .use([middleware.auth(), middleware.admin()])
```

### Adding a Frontend Page

1. Create page in `frontend/src/app/your-page/page.tsx`
2. Add navigation link in `components/layout/sidebar.tsx`
3. Page automatically protected by auth context
