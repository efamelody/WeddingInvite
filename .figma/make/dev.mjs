import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const result = spawnSync(
  process.execPath,
  [
    require.resolve('next/dist/bin/next'),
    'dev',
    '--port',
    process.env.PORT || '3000',
    '--hostname',
    process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_OPTIONS: [process.env.NODE_OPTIONS, '--no-deprecation'].filter(Boolean).join(' '),
    },
  },
)

if (result.error) throw result.error
process.exit(result.status ?? 1)
