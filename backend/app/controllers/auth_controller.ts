import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import InviteToken from '#models/invite_token'
import PasswordResetToken from '#models/password_reset_token'
import {
  loginValidator,
  acceptInviteValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '#validators/auth'
import { DateTime } from 'luxon'
import { randomUUID } from 'node:crypto'
import string from '@adonisjs/core/helpers/string'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'

export default class AuthController {
  /**
   * POST /auth/login
   * Authenticate user with email/password
   */
  async login({ request, auth, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    try {
      const user = await User.verifyCredentials(email, password)

      if (!user.isActive) {
        return response.forbidden({ error: 'Account is deactivated' })
      }

      await auth.use('web').login(user)

      user.lastLoginAt = DateTime.now()
      await user.save()

      return response.ok({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      })
    } catch {
      return response.unauthorized({ error: 'Invalid email or password' })
    }
  }

  /**
   * POST /auth/logout
   * End the user's session
   */
  async logout({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.ok({ message: 'Logged out successfully' })
  }

  /**
   * GET /auth/me
   * Return current authenticated user
   */
  async me({ auth, response }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ error: 'Not authenticated' })
    }

    return response.ok({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt?.toISO(),
      },
    })
  }

  /**
   * GET /auth/invite/:token
   * Validate an invite token (for frontend to check before showing form)
   */
  async validateInvite({ params, response }: HttpContext) {
    const { token } = params

    const invite = await InviteToken.query().where('token', token).preload('invitedBy').first()

    if (!invite) {
      return response.notFound({ error: 'Invalid invite token' })
    }

    if (!invite.isValid()) {
      const reason = invite.isAccepted() ? 'already accepted' : 'expired'
      return response.badRequest({ error: `Invite token is ${reason}` })
    }

    return response.ok({
      email: invite.email,
      role: invite.role,
      invitedBy: invite.invitedBy?.name || invite.invitedBy?.email,
      expiresAt: invite.expiresAt.toISO(),
    })
  }

  /**
   * POST /auth/invite/:token/accept
   * Accept an invite and create account
   */
  async acceptInvite({ params, request, auth, response }: HttpContext) {
    const { token } = params
    const data = await request.validateUsing(acceptInviteValidator)

    const invite = await InviteToken.query().where('token', token).first()

    if (!invite) {
      return response.notFound({ error: 'Invalid invite token' })
    }

    if (!invite.isValid()) {
      const reason = invite.isAccepted() ? 'already accepted' : 'expired'
      return response.badRequest({ error: `Invite token is ${reason}` })
    }

    const existingUser = await User.findBy('email', invite.email)
    if (existingUser) {
      return response.conflict({ error: 'An account with this email already exists' })
    }

    const user = await User.create({
      id: randomUUID(),
      email: invite.email,
      password: data.password,
      name: data.name || null,
      role: invite.role,
      isActive: true,
    })

    invite.acceptedAt = DateTime.now()
    invite.acceptedById = user.id
    await invite.save()

    await auth.use('web').login(user)

    return response.created({
      message: 'Account created successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  }

  /**
   * POST /auth/forgot-password
   * Request a password reset email
   */
  async forgotPassword({ request, response }: HttpContext) {
    const { email } = await request.validateUsing(forgotPasswordValidator)

    // Always return success to prevent email enumeration
    const successMessage =
      'If an account with that email exists, a password reset link has been sent'

    const user = await User.findBy('email', email)
    if (!user) {
      return response.ok({ message: successMessage })
    }

    if (!user.isActive) {
      return response.ok({ message: successMessage })
    }

    // Delete any existing unexpired tokens for this user
    await PasswordResetToken.query().where('user_id', user.id).whereNull('used_at').delete()

    // Generate new token
    const token = string.generateRandom(64)

    await PasswordResetToken.create({
      id: randomUUID(),
      userId: user.id,
      token,
      expiresAt: DateTime.now().plus({ hours: 1 }),
    })

    // Send reset email
    const frontendUrl = env.get('FRONTEND_URL', 'http://localhost:3000')
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`

    await mail.send((message) => {
      message.to(email).subject('Reset your password').html(`
          <h1>Password Reset Request</h1>
          <p>We received a request to reset your password.</p>
          <p><a href="${resetUrl}">Click here to reset your password</a></p>
          <p>This link expires in 1 hour.</p>
          <p>If you did not request a password reset, you can safely ignore this email.</p>
        `)
    })

    return response.ok({ message: successMessage })
  }

  /**
   * GET /auth/reset-password/:token
   * Validate a password reset token
   */
  async validateResetToken({ params, response }: HttpContext) {
    const { token } = params

    const resetToken = await PasswordResetToken.query()
      .where('token', token)
      .preload('user')
      .first()

    if (!resetToken) {
      return response.notFound({ error: 'Invalid reset token' })
    }

    if (!resetToken.isValid()) {
      const reason = resetToken.isUsed() ? 'already used' : 'expired'
      return response.badRequest({ error: `Reset token is ${reason}` })
    }

    // Mask email for privacy (show first char + domain)
    const emailParts = resetToken.user.email.split('@')
    const maskedEmail = `${emailParts[0][0]}***@${emailParts[1]}`

    return response.ok({
      email: maskedEmail,
      expiresAt: resetToken.expiresAt.toISO(),
    })
  }

  /**
   * POST /auth/reset-password/:token
   * Reset password using token
   */
  async resetPassword({ params, request, auth, response }: HttpContext) {
    const { token } = params
    const { password } = await request.validateUsing(resetPasswordValidator)

    const resetToken = await PasswordResetToken.query()
      .where('token', token)
      .preload('user')
      .first()

    if (!resetToken) {
      return response.notFound({ error: 'Invalid reset token' })
    }

    if (!resetToken.isValid()) {
      const reason = resetToken.isUsed() ? 'already used' : 'expired'
      return response.badRequest({ error: `Reset token is ${reason}` })
    }

    const user = resetToken.user

    // Update password
    user.password = password
    await user.save()

    // Mark token as used
    resetToken.usedAt = DateTime.now()
    await resetToken.save()

    // Auto-login the user
    await auth.use('web').login(user)

    return response.ok({
      message: 'Password reset successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  }
}
