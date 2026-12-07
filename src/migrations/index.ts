import * as migration_20261207_162914_initial_neon from './20261207_162914_initial_neon';
import * as migration_20261207_181904_add_rsvps from './20261207_181904_add_rsvps';

export const migrations = [
  {
    up: migration_20261207_162914_initial_neon.up,
    down: migration_20261207_162914_initial_neon.down,
    name: '20261207_162914_initial_neon',
  },
  {
    up: migration_20261207_181904_add_rsvps.up,
    down: migration_20261207_181904_add_rsvps.down,
    name: '20261207_181904_add_rsvps'
  },
];
