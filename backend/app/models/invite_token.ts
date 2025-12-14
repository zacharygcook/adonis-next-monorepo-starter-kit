import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import type { UserRole } from '#models/user'

export default class InviteToken extends BaseModel {
  static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare email: string

  @column()
  declare token: string

  @column()
  declare role: UserRole

  @column()
  declare invitedById: string

  @column.dateTime()
  declare expiresAt: DateTime

  @column.dateTime()
  declare acceptedAt: DateTime | null

  @column()
  declare acceptedById: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User, { foreignKey: 'invitedById' })
  declare invitedBy: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'acceptedById' })
  declare acceptedByUser: BelongsTo<typeof User>

  isExpired(): boolean {
    return DateTime.now() > this.expiresAt
  }

  isAccepted(): boolean {
    return this.acceptedAt !== null
  }

  isValid(): boolean {
    return !this.isExpired() && !this.isAccepted()
  }
}
