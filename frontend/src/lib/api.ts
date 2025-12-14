import type { User, InviteInfo } from '@starter/shared'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333'

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new ApiError(
      data.error || data.message || `Request failed with status ${response.status}`,
      response.status,
      data
    )
  }

  return response.json()
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),

    logout: () =>
      request<{ message: string }>('/auth/logout', {
        method: 'POST',
      }),

    me: () => request<{ user: User }>('/auth/me'),

    validateInvite: (token: string) =>
      request<InviteInfo>(`/auth/invite/${token}`),

    acceptInvite: (token: string, password: string, name?: string) =>
      request<{ user: User }>(`/auth/invite/${token}/accept`, {
        method: 'POST',
        body: JSON.stringify({ password, name }),
      }),

    forgotPassword: (email: string) =>
      request<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),

    validateResetToken: (token: string) =>
      request<{ email: string; expiresAt: string }>(`/auth/reset-password/${token}`),

    resetPassword: (token: string, password: string) =>
      request<{ user: User }>(`/auth/reset-password/${token}`, {
        method: 'POST',
        body: JSON.stringify({ password }),
      }),
  },
}
