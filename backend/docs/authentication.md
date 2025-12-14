# Authentication & Invitations (Backend)

This backend uses AdonisJS session auth with invite-only signup, admin/standard roles, and Redis-backed sessions (5-day sliding window).

## Sessions & Guards
- Session config: `backend/config/session.ts` — cookie `starter-session`, httpOnly, secure in prod, sameSite=lax, age `5d`, store driven by `SESSION_DRIVER` (`redis` recommended).
- Global middleware stack: `start/kernel.ts` registers session + auth init; named middleware `auth`, `guest`, `admin`.
  - `auth_middleware.ts`: enforces authentication (redirect target `/login` if used in browser contexts).
  - `guest_middleware.ts`: blocks logged-in users from guest routes (redirects to `/`).
  - `admin_middleware.ts`: requires `user.isAdmin()`.
  - `silent_auth_middleware.ts`: checks auth if present but does not block.

## Models
- `User` (`app/models/user.ts`): roles `admin | standard`, `isActive` flag, `withAuthFinder` for credentials, `isAdmin()` helper.
- `InviteToken` (`app/models/invite_token.ts`): email, token, role, invitedBy/acceptedBy, expiresAt, acceptedAt; helpers `isExpired()`, `isAccepted()`, `isValid()`.

## Controllers & Endpoints
- `AuthController`:
  - `POST /auth/login`: email/password -> session; rejects inactive users; updates `lastLoginAt`.
  - `POST /auth/logout`: clears session.
  - `GET /auth/me`: returns current user or 401.
  - `GET /auth/invite/:token`: validate invite token (404 if missing, 400 if expired/used).
  - `POST /auth/invite/:token/accept`: validate token + payload, create user, mark invite accepted, log in user. Password min 12 chars.
- `InvitesController` (admin-only):
  - `GET /admin/invites`: list invites with inviter/acceptor and expiration info.
  - `POST /admin/invites`: create invite (7-day expiry), send email link to `FRONTEND_URL/accept-invite?token=...`; prevents duplicate active invites/users.
  - `DELETE /admin/invites/:id`: revoke invite if not accepted.
  - `POST /admin/invites/:id/resend`: resend (extends expiry if expired).

## Validation
- `app/validators/auth.ts`: login (email/password), acceptInvite (token length, password 12-128, optional name).
- `app/validators/invite.ts`: admin invite creation (email, optional role; see file for specifics).

## Commands
- `make:admin` (`backend/commands/make_admin.ts`): CLI to seed an admin user (prompts for password if not provided).
- `mail:test` (`backend/commands/mail_test.ts`): send test email with current env/mail driver (uses configured mailer).

## Config/Env Notes
- Frontend invite links use `FRONTEND_URL` (defaults to `http://localhost:3000`).
- Mail uses the configured SMTP (Mailpit/MailHog locally) for invite and reset flows.
- Use `SESSION_DRIVER=redis` in production; cookie store is available for dev/testing.

## Behavior Highlights
- Invite-only: no public signup; admin issues invites.
- Accounts must be `isActive=true` to log in.
- Roles enforced via middleware; add `admin` to routes that should be restricted.
- Append-only user creation on invite accept; conflicts if user/email already exists.
