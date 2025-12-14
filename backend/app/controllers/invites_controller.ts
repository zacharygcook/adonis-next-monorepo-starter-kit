import type { HttpContext } from '@adonisjs/core/http'
import InviteToken from '#models/invite_token'
import User from '#models/user'
import { createInviteValidator } from '#validators/invite'
import { DateTime } from 'luxon'
import string from '@adonisjs/core/helpers/string'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'

export default class InvitesController {
  /**
   * GET /admin/invites
   * List all invite tokens (admin only)
   */
  async index({ response }: HttpContext) {
    const invites = await InviteToken.query()
      .preload('invitedBy')
      .preload('acceptedByUser')
      .orderBy('createdAt', 'desc')

    return response.ok({
      invites: invites.map((invite) => ({
        id: invite.id,
        email: invite.email,
        role: invite.role,
        invitedBy: invite.invitedBy?.email,
        expiresAt: invite.expiresAt.toISO(),
        isExpired: invite.isExpired(),
        acceptedAt: invite.acceptedAt?.toISO(),
        acceptedBy: invite.acceptedByUser?.email,
        createdAt: invite.createdAt.toISO(),
      })),
    })
  }

  /**
   * POST /admin/invites
   * Create a new invite and send email (admin only)
   */
  async store({ request, auth, response }: HttpContext) {
    const data = await request.validateUsing(createInviteValidator)
    const currentUser = auth.user!

    const existingInvite = await InviteToken.query()
      .where('email', data.email)
      .whereNull('acceptedAt')
      .where('expiresAt', '>', DateTime.now().toSQL()!)
      .first()

    if (existingInvite) {
      return response.conflict({ error: 'An active invite already exists for this email' })
    }

    const existingUser = await User.findBy('email', data.email)
    if (existingUser) {
      return response.conflict({ error: 'A user with this email already exists' })
    }

    const token = string.generateRandom(64)

    const invite = await InviteToken.create({
      email: data.email,
      token,
      role: data.role || 'standard',
      invitedById: currentUser.id,
      expiresAt: DateTime.now().plus({ days: 7 }),
    })

    const frontendUrl = env.get('FRONTEND_URL', 'http://localhost:3000')
    const inviteUrl = `${frontendUrl}/accept-invite?token=${token}`

    await mail.send((message) => {
      message.to(data.email).subject('You have been invited').html(`
          <h1>You're Invited!</h1>
          <p>${currentUser.name || currentUser.email} has invited you to join the platform.</p>
          <p><a href="${inviteUrl}">Click here to accept your invitation</a></p>
          <p>This invitation expires in 7 days.</p>
          <p>If you did not expect this invitation, you can safely ignore this email.</p>
        `)
    })

    return response.created({
      message: 'Invite sent successfully',
      invite: {
        id: invite.id,
        email: invite.email,
        role: invite.role,
        expiresAt: invite.expiresAt.toISO(),
      },
    })
  }

  /**
   * DELETE /admin/invites/:id
   * Revoke an invite (admin only)
   */
  async destroy({ params, response }: HttpContext) {
    const invite = await InviteToken.find(params.id)

    if (!invite) {
      return response.notFound({ error: 'Invite not found' })
    }

    if (invite.isAccepted()) {
      return response.badRequest({ error: 'Cannot revoke an accepted invite' })
    }

    await invite.delete()

    return response.ok({ message: 'Invite revoked successfully' })
  }

  /**
   * POST /admin/invites/:id/resend
   * Resend an invite email (admin only)
   */
  async resend({ params, auth, response }: HttpContext) {
    const invite = await InviteToken.find(params.id)

    if (!invite) {
      return response.notFound({ error: 'Invite not found' })
    }

    if (invite.isAccepted()) {
      return response.badRequest({ error: 'Cannot resend an accepted invite' })
    }

    if (invite.isExpired()) {
      invite.expiresAt = DateTime.now().plus({ days: 7 })
      await invite.save()
    }

    const currentUser = auth.user!
    const frontendUrl = env.get('FRONTEND_URL', 'http://localhost:3000')
    const inviteUrl = `${frontendUrl}/accept-invite?token=${invite.token}`

    await mail.send((message) => {
      message.to(invite.email).subject('Reminder: You have been invited').html(`
          <h1>Invitation Reminder</h1>
          <p>${currentUser.name || currentUser.email} is reminding you about your invitation.</p>
          <p><a href="${inviteUrl}">Click here to accept your invitation</a></p>
          <p>This invitation expires on ${invite.expiresAt.toFormat('LLL dd, yyyy')}.</p>
        `)
    })

    return response.ok({ message: 'Invite resent successfully' })
  }
}
