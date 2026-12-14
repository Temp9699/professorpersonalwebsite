import * as migration_20261214_051313_initial from './20261214_051313_initial';

export const migrations = [
  {
    up: migration_20261214_051313_initial.up,
    down: migration_20261214_051313_initial.down,
    name: '20261214_051313_initial'
  },
];
