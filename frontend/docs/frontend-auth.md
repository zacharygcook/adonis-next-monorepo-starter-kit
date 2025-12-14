# Frontend Authentication (Next.js)

Client-side flows rely on Adonis session cookies (with `credentials: 'include'`) and the API routes documented in `backend/docs/authentication.md`.

## Context & API
- `src/contexts/auth-context.tsx`: provides `user`, `isLoading`, `isAuthenticated`, `login`, `logout`, `setUser`. On mount, calls `api.auth.me()` to hydrate state; treats 401 as logged out.
- `src/lib/api.ts`: wraps fetch with `credentials: 'include'` against `NEXT_PUBLIC_API_URL` (default `http://localhost:3333`); exposes `auth.login/logout/me/validateInvite/acceptInvite`. Throws `ApiError` on non-OK.

## Pages (Auth)
- `src/app/(auth)/login/page.tsx`: login form; uses `useAuth().login`; redirects to `/` when already authenticated or after success; shows errors from `ApiError`.
- `src/app/(auth)/accept-invite/page.tsx`: validates invite token via `api.auth.validateInvite`, then accepts via `api.auth.acceptInvite` (password min 12, optional name); on success sets user and redirects to `/`.
- `src/app/(auth)/layout.tsx`: simple auth layout (logo/theme toggle) wrapping auth pages.

## Root & Layout
- `src/app/layout.tsx`: wraps app with `ThemeProvider` and `AuthProvider`; uses Inter font; sets metadata.

## Protection & UI
- `src/components/auth/protected-route.tsx`: client guard; while loading, shows spinner; redirects to `/login` if unauthenticated; renders children otherwise.
- `src/components/auth/user-menu.tsx`: shows current user initials/email/role; logout via `useAuth().logout` and redirects to `/login`.
- `src/components/layout/dashboard-layout.tsx`: wraps dashboard pages with `ProtectedRoute`, sidebar/header, and theme toggle/user menu via `Header`.
- `src/components/layout/header.tsx`: renders page title, theme toggle, and user menu.

## Notes
- All auth fetches include cookies; ensure API is on the same site/origin (or CORS allows credentials).
- No password reset UI yet (backend supports reset when added).
- Invite links use `FRONTEND_URL` on the backend; frontend expects `token` query param on `/accept-invite`.
