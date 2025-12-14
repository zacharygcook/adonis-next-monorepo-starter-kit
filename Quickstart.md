# Quickstart

Get the starter kit running locally in 10 minutes.

## Prerequisites

- Node.js 22.x (`nvm install 22`)
- Yarn 4 via Corepack (`corepack enable && corepack prepare yarn@4 --activate`)
- Docker with Compose v2
- Git

## Setup

### 1. Create Your Project

```bash
# Option A: Copy the template
cp -r adonis-next-monorepo-starter-kit my-project
cd my-project
rm -rf .git && git init

# Option B: Clone (if hosted as repo)
git clone <template-repo-url> my-project
cd my-project
rm -rf .git && git init
```

### 2. Install Dependencies

```bash
corepack enable && corepack prepare yarn@4 --activate
yarn install
```

### 3. Start Local Services

```bash
docker compose up -d
docker compose ps  # Verify: postgres, redis, mailhog running
```

### 4. Configure Environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Generate and add app key to backend/.env
yarn workspace @starter/backend node ace generate:key
```

Edit `backend/.env`:
```
APP_KEY=<paste generated key>
```

### 5. Run Migrations

```bash
yarn db:migrate
```

### 6. Create First Admin User

```bash
yarn db:seed  # Creates test admin user (check seeder for credentials)
```

### 7. Start Development Servers

```bash
yarn dev
```

Open:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3333
- MailHog (email testing): http://localhost:8025

## Verify It Works

1. Go to http://localhost:3000/login
2. Log in with seeded admin credentials
3. You should see the dashboard

## Next Steps

### Rename the Package Namespace (Optional)

Find/replace `@starter/` with your project namespace across:
- `package.json` (root + all workspaces)
- `turbo.json`
- Import statements

### Add Your Domain

1. **Database:** Create migrations and models
   ```bash
   yarn workspace @starter/backend node ace make:migration create_items
   yarn workspace @starter/backend node ace make:model Item
   ```

2. **API:** Add routes in `backend/start/routes.ts`

3. **Frontend:** Add pages in `frontend/src/app/`

4. **Types:** Add shared types in `packages/shared/src/index.ts`

## Common Commands

| Command | Description |
|---------|-------------|
| `yarn dev` | Start all services |
| `yarn build` | Build all packages |
| `yarn lint` | Lint all packages |
| `yarn lint:fix` | Auto-fix lint issues |
| `yarn db:migrate` | Run migrations |
| `yarn db:seed` | Seed database |
| `docker compose up -d` | Start local Postgres/Redis/MailHog |
| `docker compose down` | Stop local services |
| `docker compose logs -f postgres` | View service logs |

## Troubleshooting

**Port conflicts:** Stop processes using 3000, 3333, 5432, or 6379.

**Database connection failed:** Check Docker is running (`docker compose ps`).

**Missing APP_KEY:** Run `yarn workspace @starter/backend node ace generate:key` and add to `.env`.

**Permission issues with Yarn:** Run `corepack enable` as admin/sudo.
