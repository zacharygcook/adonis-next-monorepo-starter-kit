# Tech Stack

## Overview

Full-stack JavaScript/TypeScript monorepo following 12-Factor App principles.

## Frontend (`apps/frontend`)

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 14.x | React framework with App Router |
| TypeScript | 5.x | Type safety |
| React | 18.x | UI library |
| Tailwind CSS | 3.x | Styling |
| Yarn | 4.x | Package management |
| ESLint | 8.x | Linting |

### Key Dependencies (Frontend)
```json
{
  "next": "^14",
  "react": "^18",
  "typescript": "^5",
  "tailwindcss": "^3",
  "@tanstack/react-query": "^5",  // Server state management
  "zod": "^3",                     // Schema validation
  "lucide-react": "^0.400"        // Icons
}
```

## Backend (`apps/backend`)

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 22.x | Runtime |
| AdonisJS | 6.x | Framework |
| TypeScript | 5.x | Type safety |
| Lucid ORM | 21.x | Database ORM (part of Adonis) |
| BullMQ | 5.x | Job queue |
| Yarn | 4.x | Package management |

### Key Dependencies (Backend)
```json
{
  "@adonisjs/core": "^6",
  "@adonisjs/lucid": "^21",
  "@adonisjs/auth": "^9",
  "@adonisjs/session": "^7",
  "bullmq": "^5",
  "playwright": "^1.40",           // Web scraping
  "cheerio": "^1.0",               // HTML parsing
  "zod": "^3",                     // Schema validation
  "ioredis": "^5"                  // Redis client
}
```

## Infrastructure

| Service | Local | Production |
|---------|-------|------------|
| Database | Docker Postgres 16 | Neon |
| Cache/Queue | Docker Redis 7 | Upstash |
| Email | MailHog | TBD (not Resend - too expensive) |
| Hosting | localhost | Vultr VPS |
| Process Manager | - | PM2 |
| Reverse Proxy | - | Caddy |

## Monorepo Tooling

| Tool | Purpose |
|------|---------|
| Yarn Workspaces | Package linking |
| Turborepo | Build orchestration, caching |
| TypeScript Project References | Cross-package types |

### Workspace Structure
```
package.json          → Root workspace config
turbo.json            → Turborepo pipeline config
apps/
  frontend/           → @starter/frontend
  backend/            → @starter/backend
packages/
  shared/             → @starter/shared (types, utils)
```

## Development Tools

| Tool | Purpose |
|------|---------|
| Docker Desktop | Local Postgres/Redis/MailHog |
| VS Code / Cursor | IDE with AI assistance |
| Claude Code | AI coding agent |
| Postman / Insomnia | API testing |
| TablePlus / pgAdmin | Database GUI |

## Node Version Management

Using `.nvmrc` file in root:
```
22
```

Run `nvm use` in project root to switch to correct version.

## Why These Choices?

**AdonisJS over Express/Fastify:** Batteries-included framework with built-in ORM, auth, validation. Less glue code, faster MVP.

**BullMQ over Agenda/Bull:** Modern, TypeScript-first, excellent Redis integration, built-in rate limiting.

**Next.js App Router:** Latest patterns, server components for faster initial load, great DX.

**Turborepo over Nx:** Lighter weight, less config, sufficient for 2-3 packages.

**Neon over self-hosted Postgres:** Managed, auto-scaling, generous free tier, instant provisioning.

**Upstash over self-hosted Redis:** Serverless Redis, pay-per-request, no ops overhead.
