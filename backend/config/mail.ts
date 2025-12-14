import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'

const mailDriver = env.get('MAIL_DRIVER', 'smtp') as 'smtp' | 'resend'

const smtpUsername = env.get('SMTP_USERNAME', '')
const smtpPassword = env.get('SMTP_PASSWORD', '')

const mailConfig = defineConfig({
  default: mailDriver,

  mailers: {
    /**
     * SMTP mailer for local development with MailHog
     * MailHog doesn't require authentication
     */
    smtp: transports.smtp({
      host: env.get('SMTP_HOST', 'localhost'),
      port: env.get('SMTP_PORT', 1025),
      // Only include auth if credentials are provided (MailHog doesn't need auth)
      ...(smtpUsername && smtpPassword
        ? {
            auth: {
              type: 'login' as const,
              user: smtpUsername,
              pass: smtpPassword,
            },
          }
        : {}),
    }),

    /**
     * Resend mailer for production
     * Uses SMTP transport with Resend's SMTP relay
     */
    resend: transports.smtp({
      host: 'smtp.resend.com',
      port: 465,
      secure: true,
      auth: {
        type: 'login' as const,
        user: 'resend',
        pass: env.get('RESEND_API_KEY', ''),
      },
    }),
  },

  from: {
    address: env.get('EMAIL_FROM'),
    name: 'Starter Kit',
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  interface MailersList extends InferMailers<typeof mailConfig> {}
}
