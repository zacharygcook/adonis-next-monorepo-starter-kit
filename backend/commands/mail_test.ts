import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import mail from '@adonisjs/mail/services/main'

export default class MailTest extends BaseCommand {
  static commandName = 'mail:test'
  static description = 'Send a test email to verify mail configuration'

  static options: CommandOptions = {
    startApp: true,
  }

  @args.string({ description: 'Email address to send test email to' })
  declare email: string

  async run() {
    this.logger.info(`Sending test email to ${this.email}...`)

    try {
      await mail.send((message) => {
        message.to(this.email).subject('Starter Kit - Test Email').html(`
            <h1>Test Email</h1>
            <p>If you're reading this, your email configuration is working correctly!</p>
            <p><strong>Sent at:</strong> ${new Date().toISOString()}</p>
            <p><strong>Environment:</strong> ${process.env.NODE_ENV}</p>
            <p><strong>Mail Driver:</strong> ${process.env.MAIL_DRIVER || 'smtp'}</p>
          `)
      })

      this.logger.success(`Test email sent successfully to ${this.email}`)
    } catch (error) {
      this.logger.error('Failed to send test email')
      this.logger.error(error.message)
      this.exitCode = 1
    }
  }
}
