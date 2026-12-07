import * as migration_20261207_162914_initial_neon from './20261207_162914_initial_neon'

export const migrations = [
  {
    up: migration_20261207_162914_initial_neon.up,
    down: migration_20261207_162914_initial_neon.down,
    name: '20261207_162914_initial_neon',
  },
]
