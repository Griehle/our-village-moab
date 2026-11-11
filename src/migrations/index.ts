import * as migration_20261111_164354_initial from './20261111_164354_initial';

export const migrations = [
  {
    up: migration_20261111_164354_initial.up,
    down: migration_20261111_164354_initial.down,
    name: '20261111_164354_initial'
  },
];
