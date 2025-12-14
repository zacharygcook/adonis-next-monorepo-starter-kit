import vine from '@vinejs/vine'

export const createInviteValidator = vine.compile(
  vine.object({
    email: vine.string().email().normalizeEmail(),
    role: vine.enum(['admin', 'standard'] as const).optional(),
  })
)
