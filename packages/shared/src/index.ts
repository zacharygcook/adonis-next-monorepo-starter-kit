// ===========================================
// Starter Kit - Shared Types
// ===========================================
// Types shared between frontend and backend.
// Add your domain-specific types below the examples.

// ===========================================
// User & Auth Types
// ===========================================

export type UserRole = 'admin' | 'standard'

export interface User {
  id: string
  email: string
  name: string | null
  role: UserRole
}

export interface InviteInfo {
  email: string
  role: UserRole
  invitedBy: string
  expiresAt: string
}

// ===========================================
// API Types
// ===========================================

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  meta?: PaginationMeta
}

export interface PaginationMeta {
  page: number
  perPage: number
  total: number
  totalPages: number
}

// ===========================================
// Example Domain Types (replace with your own)
// ===========================================

/**
 * Example entity type - replace with your domain model.
 *
 * Usage in frontend:
 *   import { ExampleEntity } from '@starter/shared'
 *
 * Usage in backend:
 *   import { ExampleEntity } from '@starter/shared'
 */
export interface ExampleEntity {
  id: string
  name: string
  description: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type ExampleEntityStatus = 'draft' | 'published' | 'archived'
