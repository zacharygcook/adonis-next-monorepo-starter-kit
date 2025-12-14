# AdonisJS + Next.js Monorepo Starter Kit

Opinionated monorepo template for building internal tools. Ships with authentication, role-based access, and deployment configs so you can skip the boilerplate and start building features.

## Features

**Authentication (Ready to Use)**
- Session-based auth with Redis storage
- User invite system (admin invites users via email)
- Password reset flow with email links
- Role-based access control (admin/standard)
- Auth middleware: `auth`, `admin`, `guest`

**Tech Stack**
- **Backend:** AdonisJS 6, Node 22, Lucid ORM, Redis queues
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Database:** PostgreSQL 16
- **Tooling:** Yarn 4 workspaces, Turbo, ESLint

**Infrastructure**
- Docker Compose for local dev (Postgres, Redis, MailHog)
- PM2 + Caddy production deployment configs
- 3-environment pattern (test, development, production)

**Developer Experience**
- Shared TypeScript types between frontend/backend
- LLM-ready documentation (`CLAUDE.md`, `AGENTS.md`, `agent_docs/`)
- Consistent patterns and code style

## Quick Start

```bash
# 1. Create your project
cp -r adonis-next-monorepo-starter-kit my-project
cd my-project
rm -rf .git && git init

# 2. Install
corepack enable && corepack prepare yarn@4 --activate
yarn install

# 3. Start local services
docker compose up -d

# 4. Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
yarn workspace @starter/backend node ace generate:key  # Add to backend/.env

# 5. Setup database
yarn db:migrate
yarn db:seed

# 6. Run
yarn dev
```

Open http://localhost:3000 and log in with the seeded credentials.

See [Quickstart.md](./Quickstart.md) for detailed setup instructions.

## Project Structure

```
├── backend/              # AdonisJS 6 API
│   ├── app/
│   │   ├── controllers/  # HTTP handlers
│   │   ├── models/       # Lucid ORM models
│   │   └── middleware/   # Auth guards
│   ├── database/
│   │   └── migrations/   # Database schema
│   └── start/
│       └── routes.ts     # API routes
│
├── frontend/             # Next.js 14 dashboard
│   └── src/
│       ├── app/          # App router pages
│       ├── components/   # UI components
│       └── contexts/     # Auth context
│
├── packages/
│   └── shared/           # Shared TypeScript types
│
└── agent_docs/           # Architecture documentation
```

## What's Included

### Database Schema

| Table | Purpose |
|-------|---------|
| `users` | User accounts with roles (admin/standard) |
| `invite_tokens` | Pending user invitations |
| `password_reset_tokens` | Password reset requests |

### API Routes

**Public:**
- `POST /auth/login` - Login
- `POST /auth/forgot-password` - Request reset
- `POST /auth/reset-password/:token` - Reset password
- `GET /auth/invite/:token` - Validate invite
- `POST /auth/invite/:token/accept` - Accept invite

**Protected:**
- `POST /auth/logout` - Logout
- `GET /auth/me` - Current user
- `GET /api/*` - Your domain routes

**Admin:**
- `GET /admin/invites` - List invites
- `POST /admin/invites` - Create invite
- `DELETE /admin/invites/:id` - Revoke invite

### Frontend Pages

- `/login` - Login form
- `/forgot-password` - Password reset request
- `/reset-password` - Password reset form
- `/accept-invite` - Accept invitation
- `/` - Dashboard (protected)
- `/settings` - User settings (protected)

## Customization

### Rename Packages

Replace `@starter/` with your namespace in:
- `package.json` (root and workspaces)
- `turbo.json`
- Import statements

### Add Domain Features

1. **Models & Migrations:**
   ```bash
   yarn workspace @starter/backend node ace make:migration create_items
   yarn workspace @starter/backend node ace make:model Item
   ```

2. **API Routes:** Edit `backend/start/routes.ts`

3. **Frontend Pages:** Add to `frontend/src/app/`

4. **Shared Types:** Edit `packages/shared/src/index.ts`

## Commands

| Command | Description |
|---------|-------------|
| `yarn dev` | Start all services |
| `yarn build` | Build all packages |
| `yarn lint` | Lint all packages |
| `yarn db:migrate` | Run migrations |
| `yarn db:seed` | Seed database |

## Documentation

| File | Purpose |
|------|---------|
| `CLAUDE.md` | LLM context for Claude/AI assistants |
| `AGENTS.md` | Concise reference for automated agents |
| `Quickstart.md` | Step-by-step local setup |
| `agent_docs/architecture.md` | System architecture |
| `agent_docs/data_schema.md` | Database schema |
| `agent_docs/deployment.md` | Production deployment |

## License

MIT
