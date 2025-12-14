# Environment Setup

## Prerequisites

- Node.js 22.x (use `nvm install 22` or download from nodejs.org)
- Yarn 4.x (will be configured via corepack)
- Docker Desktop (for Postgres, Redis, MailHog)
- Git

## Environment Overview

The project uses three environments with separate configuration files:

| Environment | Backend Config | Frontend Config | Use Case |
|-------------|----------------|-----------------|----------|
| **Test** | `.env.test` | N/A | Automated testing, CI |
| **Development** | `.env.development` | `.env.local` | Local development |
| **Production** | `.env.production` | `.env.production` | Live deployment |

## Initial Setup

### 1. Clone and Install

```bash
git clone <repo-url> starter-monorepo
cd starter-monorepo

# Enable Yarn 4 via corepack
corepack enable
corepack prepare yarn@4 --activate

# Install all dependencies
yarn install
```

### 2. Start Docker Services

> Note: MailHog is no longer maintained. The compose file still uses MailHog for SMTP capture, but migration to Mailpit (https://mailpit.axllent.org/) is planned.

```bash
# Start Postgres, Redis, MailHog
docker compose up -d

# Verify services are running
docker compose ps
```

Services available at:
- Postgres: `localhost:5432` (user: `starter`, pass: `starter_local`)
  - Database: `starter_development` (for development)
  - Database: `starter_test` (for tests - created automatically)
- Redis: `localhost:6379`
- MailHog UI: `http://localhost:8025` (catches all outgoing emails in test)

### 3. Configure Environment Files

```bash
# Backend - Development environment
cp backend/.env.development.example backend/.env.development

# Backend - Test environment
cp backend/.env.test.example backend/.env.test

# Frontend - Local development
# Create .env.local with NEXT_PUBLIC_API_URL=http://localhost:3333
```

## Environment Details

### Test Environment (`.env.test`)

Used when running automated tests. Key differences from development:

```bash
NODE_ENV=test
LOG_LEVEL=silent           # Suppress logs during tests
DB_DATABASE=starter_test       # Separate test database
SESSION_DRIVER=cookie      # Simple session driver for tests
MAIL_DRIVER=smtp           # Uses MailHog (no real emails)
```

**Reference:** `backend/.env.test.example`

### Development Environment (`.env.development`)

Used for local development. Runs against local Docker services:

```bash
NODE_ENV=development
HOST=localhost
LOG_LEVEL=info
DB_DATABASE=starter_development
SESSION_DRIVER=redis       # Redis-backed sessions
MAIL_DRIVER=resend         # Sends real emails via Resend
```

**Reference:** `backend/.env.development.example`

**Note:** Development uses Resend for email, which sends real emails. Use test email addresses or verify your Resend domain is in sandbox mode during development.

### Production Environment (`.env.production`)

Used in deployed environments. Uses managed cloud services:

```bash
NODE_ENV=production
HOST=0.0.0.0
LOG_LEVEL=info
DB_SSL=true                # SSL required for Neon
REDIS_TLS=true             # TLS required for Upstash
SESSION_DRIVER=redis
MAIL_DRIVER=resend
CORS_ORIGIN=https://yourdomain.com  # Restrict CORS
```

**Reference:** `backend/.env.production.example`, `frontend/.env.production.example`

## Service Configuration by Environment

| Service | Test | Development | Production |
|---------|------|-------------|------------|
| **Database** | Local Docker (starter_test) | Local Docker (starter_development) | Neon Postgres |
| **Redis** | Local Docker | Local Docker | Upstash Redis |
| **Email** | MailHog (captured) | Resend (real emails) | Resend |
| **Logging** | Silent | Info | Info |

### 4. Create Test Database

The test database needs to be created separately:

```bash
# Connect to postgres container and create test database
docker compose exec postgres createdb -U starter starter_test
```

### 5. Run Migrations

```bash
# Development database
yarn workspace @starter/backend node ace migration:run

# Test database (automatically handled by test runner, but can run manually)
NODE_ENV=test yarn workspace @starter/backend node ace migration:run
```

### 6. Seed Initial Data (Optional)

```bash
yarn workspace @starter/backend node ace db:seed
```

Creates a test user: `admin@example.com` / `password123`

### 7. Start Development Servers

```bash
# Start everything (recommended)
yarn dev

# Or start individually:
yarn workspace @starter/backend dev      # Backend on :3333
yarn workspace @starter/frontend dev     # Frontend on :3000
yarn workspace @starter/backend node ace queue:listen  # Queue worker
```

## Generating Keys

### APP_KEY

Generate a secure 32-byte key for session encryption:

```bash
openssl rand -base64 32
```

### Resend API Key

1. Sign up at https://resend.com
2. Create an API key in the dashboard
3. Add to `.env.development` as `RESEND_API_KEY`

## Docker Compose Reference

The `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: starter
      POSTGRES_PASSWORD: starter_local
      POSTGRES_DB: starter_development
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  mailhog:
    image: mailhog/mailhog
    ports:
      - "1025:1025"   # SMTP
      - "8025:8025"   # Web UI

volumes:
  postgres_data:
  redis_data:
```

## Common Commands

```bash
# Monorepo
yarn dev                    # Start all services
yarn build                  # Build all packages
yarn lint                   # Lint all packages
yarn lint --fix             # Fix lint issues

# Backend
yarn workspace @starter/backend dev                    # Start dev server
yarn workspace @starter/backend node ace migration:run # Run migrations
yarn workspace @starter/backend node ace migration:rollback
yarn workspace @starter/backend node ace make:migration <name>
yarn workspace @starter/backend node ace make:model <name>
yarn workspace @starter/backend node ace make:controller <name>
yarn workspace @starter/backend node ace queue:listen  # Start queue worker
yarn workspace @starter/backend node ace test          # Run tests

# Frontend
yarn workspace @starter/frontend dev      # Start dev server
yarn workspace @starter/frontend build    # Production build
yarn workspace @starter/frontend lint     # Lint frontend

# Docker
docker compose up -d        # Start services
docker compose down         # Stop services
docker compose logs -f      # View logs
docker compose ps           # Check status
```

## Troubleshooting

### Port already in use
```bash
# Find process using port
lsof -i :3333
# Kill it
kill -9 <PID>
```

### Database connection refused
```bash
# Check Postgres is running
docker compose ps
# Restart if needed
docker compose restart postgres
```

### Redis connection issues
```bash
# Test Redis connection
docker compose exec redis redis-cli ping
# Should return PONG
```

### Yarn/Node version issues
```bash
# Ensure correct Node version
nvm use
# Reinstall dependencies
rm -rf node_modules backend/node_modules frontend/node_modules
yarn install
```

### Wrong environment loaded
```bash
# Verify which environment file is being used
# AdonisJS loads .env.{NODE_ENV} automatically
echo $NODE_ENV

# Force a specific environment
NODE_ENV=development yarn workspace @starter/backend dev
NODE_ENV=test yarn workspace @starter/backend node ace test
```

## Windows (WSL) Notes

- Run Docker Desktop in WSL 2 mode
- Clone repo inside WSL filesystem (not `/mnt/c/`)
- Use WSL terminal for all commands
- VS Code: Open folder via "Remote - WSL" extension
