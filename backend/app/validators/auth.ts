import vine from '@vinejs/vine'

export const loginValidator = vine.compile(
  vine.object({
    email: vine.string().email().normalizeEmail(),
    password: vine.string().minLength(1),
  })
)

export const acceptInviteValidator = vine.compile(
  vine.object({
    token: vine.string().minLength(32).maxLength(64),
    password: vine.string().minLength(12).maxLength(128),
    name: vine.string().minLength(1).maxLength(255).optional(),
  })
)

export const forgotPasswordValidator = vine.compile(
  vine.object({
    email: vine.string().email().normalizeEmail(),
  })
)

export const resetPasswordValidator = vine.compile(
  vine.object({
    password: vine.string().minLength(12).maxLength(128),
  })
)
