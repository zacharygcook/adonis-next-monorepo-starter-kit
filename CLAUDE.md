# AdonisJS + Next.js Monorepo Starter Kit

Opinionated monorepo template for internal tools with authentication out of the box. Clone this to start new projects without reinventing the auth wheel.

## What's Included

### Core Stack
- **Backend:** AdonisJS 6 (Node 22) with Lucid ORM, session auth, Redis queues
- **Frontend:** Next.js 14 (App Router) with TypeScript, Tailwind CSS
- **Shared:** TypeScript types package for API contracts
- **Tooling:** Yarn 4 workspaces, Turbo, ESLint, Docker Compose

### Authentication System (Ready to Use)
- Session-based auth with Redis storage
- User invite flow (admin invites, user accepts via email link)
- Password reset flow (email link, 1-hour expiry, auto-login)
- Role-based access (admin/standard roles)
- Middleware: `auth`, `admin`, `guest`

### Infrastructure
- Local: Docker Compose (Postgres 16, Redis 7, MailHog)
- Production-ready: PM2 + Caddy configs included
- 3-environment pattern: test, development, production

## Project Structure

```
frontend/         → Next.js 14 dashboard
backend/          → AdonisJS 6 API + workers
packages/shared/  → Shared TypeScript types
agent_docs/       → Architecture, schema, deployment docs
```

## Quick Commands

```bash
yarn install                  # Install all workspaces
yarn dev                      # Start all services
yarn build                    # Build all packages
yarn lint                     # Lint all packages

yarn workspace @starter/backend node ace migration:run
yarn workspace @starter/backend node ace queue:listen
```

## Using This Template

### 1. Clone and Rename

```bash
cp -r adonis-next-monorepo-starter-kit your-project-name
cd your-project-name
rm -rf .git && git init
```

### 2. Rename Packages (Optional)

Find and replace `@starter/` with your namespace (e.g., `@myapp/`):
- `package.json` (root and all workspaces)
- `turbo.json`
- Import statements

### 3. Customize

| What | Where |
|------|-------|
| Database name | `docker-compose.yml`, `.env.*` files |
| App name/branding | Frontend components, email templates |
| Add domain models | `backend/app/models/`, `backend/database/migrations/` |
| Add API routes | `backend/start/routes.ts` |
| Add pages | `frontend/src/app/` |
| Shared types | `packages/shared/src/index.ts` |

### 4. Environment Setup

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
yarn workspace @starter/backend node ace generate:key  # Add to backend/.env
docker compose up -d
yarn db:migrate
yarn dev
```

## Documentation

Read the `agent_docs/` folder for detailed architecture and guides:

| Doc | When to Read |
|-----|--------------|
| `architecture.md` | Understanding the auth flow, routes, middleware |
| `data_schema.md` | Database tables, adding new models |
| `environment_setup.md` | Setting up local dev environment |
| `deployment.md` | Production deployment patterns |
| `tech_stack.md` | Dependencies and tooling |

## Code Style

- TypeScript strict mode
- Prefer explicit types over `any`
- Use Adonis import aliases (`#controllers/*`, `#models/*`) over relative paths
- ESLint handles formatting: `yarn lint --fix`
