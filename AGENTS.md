# Starter Kit - Agent Reference

Concise reference for LLM agents. Keep outputs brief, avoid destructive commands.

## Structure

```
frontend/         → Next.js 14 + TypeScript (Yarn 4)
backend/          → AdonisJS 6 + Node 22 (Yarn 4)
packages/shared/  → Shared TypeScript types
agent_docs/       → Detailed architecture docs
```

## Commands

```bash
yarn install
yarn dev                      # All services via Turbo
yarn build
yarn lint

yarn workspace @starter/backend node ace migration:run
yarn workspace @starter/backend node ace queue:listen
yarn workspace @starter/backend node ace test
yarn workspace @starter/frontend test
```

## Environment

- Local: Docker Compose (Postgres, Redis, MailHog)
- Config: `.env` files per workspace, never commit secrets

## Before Working

Read `agent_docs/` based on task:

| Task | Doc |
|------|-----|
| Features / architecture | `architecture.md` |
| Database / models | `data_schema.md` |
| Local setup | `environment_setup.md` |
| Deployment | `deployment.md` |
| Dependencies | `tech_stack.md` |

## What's Pre-Built

**Auth system (don't rebuild):**
- Session auth with Redis
- Invite flow (admin creates, user accepts)
- Password reset flow
- Role middleware (`auth`, `admin`, `guest`)
- Tables: `users`, `invite_tokens`, `password_reset_tokens`

**Your job:** Add domain-specific models, routes, pages on top.

## Agent Guidelines

- Use `rg` for search, `yarn` for scripts
- Use Adonis import aliases (`#controllers/*`, `#models/*`) not relative paths
- TypeScript strict mode, explicit types, no `any`
- Run `yarn lint --fix` before finishing
- Ask before long-running or destructive commands
- Add comments only when logic is non-obvious

## Common Tasks

### Add API Route

```typescript
// backend/start/routes.ts
router.group(() => {
  router.get('/items', [ItemsController, 'index'])
}).prefix('/api').use(middleware.auth())
```

### Add Admin Route

```typescript
router.group(() => {
  router.get('/admin/reports', [ReportsController, 'index'])
}).use([middleware.auth(), middleware.admin()])
```

### Add Migration

```bash
yarn workspace @starter/backend node ace make:migration create_items
yarn workspace @starter/backend node ace make:model Item
yarn workspace @starter/backend node ace migration:run
```

### Add Frontend Page

Create `frontend/src/app/your-page/page.tsx` - auto-protected by auth context.
