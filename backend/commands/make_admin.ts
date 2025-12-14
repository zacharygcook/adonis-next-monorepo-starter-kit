import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import User from '#models/user'
import { randomUUID } from 'node:crypto'

export default class MakeAdmin extends BaseCommand {
  static commandName = 'make:admin'
  static description = 'Create the initial admin user (for bootstrapping)'

  static options: CommandOptions = {
    startApp: true,
  }

  @args.string({ description: 'Email address for the admin user' })
  declare email: string

  @flags.string({ alias: 'n', description: 'Name for the admin user' })
  declare name?: string

  @flags.string({ alias: 'p', description: 'Password (will prompt if not provided)' })
  declare password?: string

  async run() {
    this.logger.info('Creating admin user...')

    const existingAdmins = await User.query().where('role', 'admin').count('* as total')
    const adminCount = Number(existingAdmins[0].$extras.total)

    if (adminCount > 0) {
      const confirm = await this.prompt.confirm(
        `There are already ${adminCount} admin(s) in the system. Create another?`
      )
      if (!confirm) {
        this.logger.info('Aborted')
        return
      }
    }

    const existingUser = await User.findBy('email', this.email)
    if (existingUser) {
      this.logger.error(`User with email ${this.email} already exists`)
      return
    }

    let password: string
    if (this.password) {
      password = this.password
    } else {
      password = await this.prompt.secure('Enter password (min 12 characters)')
      if (password.length < 12) {
        this.logger.error('Password must be at least 12 characters')
        return
      }

      const confirmPassword = await this.prompt.secure('Confirm password')
      if (password !== confirmPassword) {
        this.logger.error('Passwords do not match')
        return
      }
    }

    const name = this.name || (await this.prompt.ask('Enter name (optional)', { default: '' }))

    const user = await User.create({
      id: randomUUID(),
      email: this.email,
      password,
      name: name || null,
      role: 'admin',
      isActive: true,
    })

    this.logger.success(`Admin user created successfully!`)
    this.logger.info(`  ID: ${user.id}`)
    this.logger.info(`  Email: ${user.email}`)
    this.logger.info(`  Name: ${user.name || '(none)'}`)
  }
}
