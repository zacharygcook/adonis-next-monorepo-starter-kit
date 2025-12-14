import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Admin middleware restricts access to admin users only.
 * Must be used after auth middleware.
 */
export default class AdminMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const user = ctx.auth.user

    if (!user) {
      return ctx.response.unauthorized({ error: 'Authentication required' })
    }

    if (!user.isAdmin()) {
      return ctx.response.forbidden({ error: 'Admin access required' })
    }

    return next()
  }
}
