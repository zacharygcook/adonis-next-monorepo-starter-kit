import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'invite_tokens'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))

      // Invite details
      table.string('email', 255).notNullable()
      table.string('token', 64).notNullable().unique()
      table.string('role', 20).notNullable().defaultTo('standard')

      // Who created the invite
      table
        .uuid('invited_by_id')
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')

      // Token lifecycle
      table.timestamp('expires_at').notNullable()
      table.timestamp('accepted_at').nullable()
      table.uuid('accepted_by_id').nullable().references('id').inTable('users').onDelete('SET NULL')

      table.timestamp('created_at').defaultTo(this.now())
      table.timestamp('updated_at').defaultTo(this.now())

      // Indexes
      table.index(['email'], 'idx_invite_tokens_email')
      table.index(['expires_at'], 'idx_invite_tokens_expires')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
