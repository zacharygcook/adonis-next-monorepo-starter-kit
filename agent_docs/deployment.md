# Deployment

## Environment Overview

The project uses three environments:

| Environment | Purpose | Services | Config Files |
|-------------|---------|----------|--------------|
| **Test** | Automated testing, CI | Local Docker | `backend/.env.test` |
| **Development** | Local development | Local Docker | `backend/.env.development`, `frontend/.env.local` |
| **Production** | Live deployment | Neon, Upstash, Resend | `backend/.env.production`, `frontend/.env.production` |

## Infrastructure Diagram

```
┌─────────────────────────────────────────────────────┐
│                   Vultr VPS                         │
│  ┌─────────────────┐    ┌─────────────────┐        │
│  │   Frontend      │    │    Backend      │        │
│  │   (Next.js)     │    │   (AdonisJS)    │        │
│  │   :3000         │    │   :3333         │        │
│  └────────┬────────┘    └────────┬────────┘        │
│           │                      │                  │
│           └──────────┬───────────┘                  │
│                      │                              │
│              ┌───────▼────────┐                    │
│              │     Caddy      │                    │
│              │  (reverse proxy)│                    │
│              │     :80/:443    │                    │
│              └───────┬────────┘                    │
└──────────────────────┼──────────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
    ┌────▼────┐  ┌─────▼─────┐  ┌────▼────┐
    │  Neon   │  │  Upstash  │  │ Resend  │
    │ Postgres│  │   Redis   │  │  Email  │
    └─────────┘  └───────────┘  └─────────┘
```

## Environment Configuration

### Test Environment

Used for automated testing. See `backend/.env.test.example`:

```bash
NODE_ENV=test
LOG_LEVEL=silent
DB_DATABASE=starter_test           # Separate test database
SESSION_DRIVER=cookie          # Simple cookie sessions
MAIL_DRIVER=smtp               # MailHog captures emails
```

Key characteristics:
- Uses local Docker services (Postgres, Redis, MailHog)
- Separate `starter_test` database to avoid affecting development data
- Silent logging to keep test output clean
- No real emails sent (MailHog captures all)

### Development Environment

Used for local development. See `backend/.env.development.example`:

```bash
NODE_ENV=development
HOST=localhost
LOG_LEVEL=info
DB_DATABASE=starter_development
SESSION_DRIVER=redis
MAIL_DRIVER=resend             # Real emails via Resend
RESEND_API_KEY=<your-key>
```

Key characteristics:
- Uses local Docker services for database and Redis
- Resend for email (sends real emails - use test addresses!)
- Full logging for debugging

### Production Environment

Used in deployed environments. See `backend/.env.production.example` and `frontend/.env.production.example`:

**Backend:**
```bash
NODE_ENV=production
HOST=0.0.0.0
LOG_LEVEL=info
APP_KEY=<secure-32-byte-key>
APP_NAME=starter-monorepo
TZ=UTC

# Database (Neon Postgres)
DB_HOST=<neon-host>.neon.tech
DB_PORT=5432
DB_USER=<neon-user>
DB_PASSWORD=<neon-password>
DB_DATABASE=<database-name>
DB_SSL=true

# Redis (Upstash)
REDIS_HOST=<upstash-host>.upstash.io
REDIS_PORT=6379
REDIS_PASSWORD=<upstash-password>
REDIS_TLS=true

# Session
SESSION_DRIVER=redis

# Email (Resend)
MAIL_DRIVER=resend
EMAIL_FROM=noreply@yourdomain.com
RESEND_API_KEY=<resend-api-key>

# URLs
FRONTEND_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com
```

**Frontend:**
```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

Key characteristics:
- Managed database (Neon) with SSL required
- Managed Redis (Upstash) with TLS required
- CORS restricted to frontend domain
- Production-grade security settings

## Vultr VPS Setup

### 1. Provision Server

- OS: Ubuntu 24.04 LTS
- Plan: Start with 1 vCPU / 1GB RAM ($6/mo), scale up as needed
- Location: Dallas (closest to Texas target market)

### 2. Initial Server Setup

```bash
# SSH in as root
ssh root@<server-ip>

# Create deploy user
adduser deploy
usermod -aG sudo deploy

# Setup SSH for deploy user
mkdir -p /home/deploy/.ssh
cp ~/.ssh/authorized_keys /home/deploy/.ssh/
chown -R deploy:deploy /home/deploy/.ssh

# Disable root SSH login
# Edit /etc/ssh/sshd_config: PermitRootLogin no
systemctl restart sshd
```

### 3. Install Dependencies

```bash
# As deploy user
sudo apt update && sudo apt upgrade -y

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Caddy
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install caddy

# Enable Yarn
corepack enable
```

### 4. Deploy Application

```bash
# Clone repo
cd /home/deploy
git clone <repo-url> app
cd app

# Install dependencies
yarn install --immutable

# Build
yarn build

# Create production .env files from examples
cp backend/.env.production.example backend/.env.production
cp frontend/.env.production.example frontend/.env.production

# Edit with your production values
nano backend/.env.production
nano frontend/.env.production
```

**Generating APP_KEY:**
```bash
# Use openssl to generate a secure 32-byte key
openssl rand -base64 32
```

### 5. Configure PM2

Create `ecosystem.config.js` in project root:

```javascript
module.exports = {
  apps: [
    {
      name: 'starter-backend',
      cwd: './backend',
      script: 'build/bin/server.js',
      instances: 1,
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'starter-queue',
      cwd: './backend',
      script: 'build/bin/queue.js',
      instances: 1,
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'starter-frontend',
      cwd: './frontend',
      script: 'node_modules/.bin/next',
      args: 'start',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
```

Start services:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Follow instructions to enable on boot
```

### 6. Configure Caddy

Edit `/etc/caddy/Caddyfile`:

```
yourdomain.com {
    reverse_proxy localhost:3000
}

api.yourdomain.com {
    reverse_proxy localhost:3333
}
```

```bash
sudo systemctl reload caddy
```

Caddy auto-provisions SSL via Let's Encrypt.

## Database Migrations

### Development
```bash
yarn workspace @starter/backend node ace migration:run
```

### Test
```bash
NODE_ENV=test yarn workspace @starter/backend node ace migration:run
```

### Production
```bash
cd /home/deploy/app
NODE_ENV=production yarn workspace @starter/backend node ace migration:run --force
```

## Deployment Script

Create `deploy.sh`:

```bash
#!/bin/bash
set -e

cd /home/deploy/app

echo "Pulling latest code..."
git pull origin main

echo "Installing dependencies..."
yarn install --immutable

echo "Building..."
yarn build

echo "Running migrations..."
NODE_ENV=production yarn workspace @starter/backend node ace migration:run --force

echo "Restarting services..."
pm2 restart all

echo "Deployment complete!"
```

## Monitoring

### PM2 Logs
```bash
pm2 logs              # All logs
pm2 logs starter-backend  # Specific app
pm2 monit             # Real-time dashboard
```

### Health Checks
```bash
curl https://api.yourdomain.com/api/health
```

### Uptime Monitoring
Consider free tier of:
- UptimeRobot
- Better Uptime
- Healthchecks.io (for cron job monitoring)

## Backup Strategy

- **Database:** Neon provides automatic daily backups
- **Redis:** Upstash provides persistence, but queue data is transient anyway
- **Code:** Git is the backup

## Scaling Notes

When you need to scale:

1. **Vertical:** Upgrade Vultr VPS size (easy, minimal downtime)
2. **Queue Workers:** Increase `instances` in PM2 config
3. **Database:** Neon auto-scales, or upgrade plan
4. **Separate Services:** Move frontend/backend to separate VPS instances

## Security Checklist

- [ ] Firewall: Only ports 22, 80, 443 open
- [ ] SSH: Key-only auth, no root login
- [ ] Secrets: Never in git, use .env files
- [ ] Updates: Regular `apt update && apt upgrade`
- [ ] Backups: Verify Neon backups are enabled

## Environment-Specific Commands Reference

| Task | Test | Development | Production |
|------|------|-------------|------------|
| Start server | `yarn test` | `yarn dev` | `pm2 start` |
| Run migrations | `NODE_ENV=test yarn ... migration:run` | `yarn ... migration:run` | `NODE_ENV=production yarn ... migration:run --force` |
| View logs | Console output | Console output | `pm2 logs` |
| Email testing | MailHog UI (:8025) | Resend dashboard | Resend dashboard |
