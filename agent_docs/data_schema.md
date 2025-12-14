# Data Schema

## Overview

PostgreSQL database with authentication tables. Using AdonisJS Lucid ORM with migrations.

## Entity Relationship

```
┌─────────────────┐
│      users      │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌─────────┐ ┌─────────────────────┐
│ invite  │ │ password_reset      │
│ tokens  │ │ tokens              │
└─────────┘ └─────────────────────┘
```

## Tables

### `users`
Dashboard users with role-based access.

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) UNIQUE NOT NULL,
  password        VARCHAR(255) NOT NULL,       -- Hashed via scrypt
  name            VARCHAR(255),
  role            VARCHAR(20) DEFAULT 'standard', -- 'admin' or 'standard'

  is_active       BOOLEAN DEFAULT TRUE,
  last_login_at   TIMESTAMP,

  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

**Roles:**
- `admin` - Full access, can invite users, manage settings
- `standard` - Regular user access

### `invite_tokens`
Pending user invitations. Admins create invites, users accept to create account.

```sql
CREATE TABLE invite_tokens (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) NOT NULL,
  token           VARCHAR(255) UNIQUE NOT NULL,
  role            VARCHAR(20) DEFAULT 'standard',

  -- Who sent the invite
  invited_by_id   UUID REFERENCES users(id) ON DELETE SET NULL,

  -- Lifecycle
  expires_at      TIMESTAMP NOT NULL,
  accepted_at     TIMESTAMP,
  accepted_by_id  UUID REFERENCES users(id) ON DELETE SET NULL,

  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_invite_tokens_token ON invite_tokens(token);
CREATE INDEX idx_invite_tokens_email ON invite_tokens(email);
```

**Invite Flow:**
1. Admin creates invite → token generated, email sent
2. User clicks link → validates token, shows registration form
3. User submits → account created, token marked accepted
4. Expired/accepted tokens rejected on validation

### `password_reset_tokens`
Password reset requests. One-time use tokens.

```sql
CREATE TABLE password_reset_tokens (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token           VARCHAR(255) UNIQUE NOT NULL,

  -- Lifecycle
  expires_at      TIMESTAMP NOT NULL,
  used_at         TIMESTAMP,

  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_user ON password_reset_tokens(user_id);
```

**Reset Flow:**
1. User requests reset → existing tokens deleted, new token created
2. Email sent with reset link (1 hour expiry)
3. User clicks link → validates token, shows password form
4. User submits → password updated, token marked used, auto-login

## Adding Domain Tables

When adding your own domain-specific tables:

1. Create migration:
   ```bash
   yarn workspace @starter/backend node ace make:migration create_your_table
   ```

2. Create model:
   ```bash
   yarn workspace @starter/backend node ace make:model YourModel
   ```

3. Run migrations:
   ```bash
   yarn workspace @starter/backend node ace migration:run
   ```

**Example domain table pattern:**

```sql
CREATE TABLE items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Your domain fields
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  status          VARCHAR(20) DEFAULT 'draft',

  -- Optional: link to user who created it
  created_by_id   UUID REFERENCES users(id) ON DELETE SET NULL,

  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

## Notes

- **UUIDs everywhere** - Better for security and future distribution
- **All timestamps in UTC** - Converted to local time in frontend
- **Soft deletes optional** - Add `deleted_at` column if needed
- **Audit trail** - Consider `created_by_id` / `updated_by_id` for important tables
