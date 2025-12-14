/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import env from '#start/env'
import { renderRootPage } from '#views/root_page'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const InvitesController = () => import('#controllers/invites_controller')

router.get('/', async ({ response }) => {
  const uptimeSeconds = Math.floor(process.uptime())
  const startedAt = new Date(Date.now() - uptimeSeconds * 1000).toUTCString()

  response.type('html').send(
    renderRootPage({
      environment: env.get('NODE_ENV'),
      nodeVersion: process.version,
      uptimeSeconds,
      startedAt,
    })
  )
})

/*
|--------------------------------------------------------------------------
| Auth Routes
|--------------------------------------------------------------------------
*/
router
  .group(() => {
    router.post('/login', [AuthController, 'login']).use(middleware.guest())
    router.post('/logout', [AuthController, 'logout']).use(middleware.auth())
    router.get('/me', [AuthController, 'me']).use(middleware.auth())
    router.get('/invite/:token', [AuthController, 'validateInvite'])
    router.post('/invite/:token/accept', [AuthController, 'acceptInvite'])
    // Password reset
    router.post('/forgot-password', [AuthController, 'forgotPassword']).use(middleware.guest())
    router.get('/reset-password/:token', [AuthController, 'validateResetToken'])
    router.post('/reset-password/:token', [AuthController, 'resetPassword'])
  })
  .prefix('/auth')

/*
|--------------------------------------------------------------------------
| Admin Routes (Auth + Admin Role Required)
|--------------------------------------------------------------------------
*/
router
  .group(() => {
    router.get('/invites', [InvitesController, 'index'])
    router.post('/invites', [InvitesController, 'store'])
    router.delete('/invites/:id', [InvitesController, 'destroy'])
    router.post('/invites/:id/resend', [InvitesController, 'resend'])
  })
  .prefix('/admin')
  .use([middleware.auth(), middleware.admin()])

/*
|--------------------------------------------------------------------------
| Protected API Routes (Auth Required)
|--------------------------------------------------------------------------
*/
router
  .group(() => {
    // Add your protected API endpoints here
  })
  .prefix('/api')
  .use(middleware.auth())
