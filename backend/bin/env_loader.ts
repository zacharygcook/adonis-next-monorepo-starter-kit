/*
|--------------------------------------------------------------------------
| Environment file loader
|--------------------------------------------------------------------------
|
| Loads the appropriate .env file based on NODE_ENV before the app boots.
| - .env.test for NODE_ENV=test
| - .env.development for NODE_ENV=development (default)
| - .env.production for NODE_ENV=production
|
*/

import { config } from 'dotenv'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const currentDir = fileURLToPath(new URL('.', import.meta.url))
const rootDir = join(currentDir, '..')

const nodeEnv = process.env.NODE_ENV || 'development'
const envFile = `.env.${nodeEnv}`
const envPath = join(rootDir, envFile)

if (existsSync(envPath)) {
  config({ path: envPath })
} else {
  console.warn(`Warning: ${envFile} not found, falling back to process.env`)
}
