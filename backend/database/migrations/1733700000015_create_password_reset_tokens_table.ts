import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'password_reset_tokens'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))

      // User requesting reset
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')

      // Token
      table.string('token', 64).notNullable().unique()

      // Token lifecycle
      table.timestamp('expires_at').notNullable()
      table.timestamp('used_at').nullable()

      table.timestamp('created_at').defaultTo(this.now())
      table.timestamp('updated_at').defaultTo(this.now())

      // Indexes
      table.index(['token'], 'idx_password_reset_tokens_token')
      table.index(['user_id'], 'idx_password_reset_tokens_user_id')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
