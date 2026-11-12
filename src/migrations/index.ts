import * as migration_20261111_164354_initial from './20261111_164354_initial';
import * as migration_20261111_165225_masonry_photos_layout from './20261111_165225_masonry_photos_layout';
import * as migration_20261112_225928_add_r2_object_key from './20261112_225928_add_r2_object_key';

export const migrations = [
  {
    up: migration_20261111_164354_initial.up,
    down: migration_20261111_164354_initial.down,
    name: '20261111_164354_initial',
  },
  {
    up: migration_20261111_165225_masonry_photos_layout.up,
    down: migration_20261111_165225_masonry_photos_layout.down,
    name: '20261111_165225_masonry_photos_layout',
  },
  {
    up: migration_20261112_225928_add_r2_object_key.up,
    down: migration_20261112_225928_add_r2_object_key.down,
    name: '20261112_225928_add_r2_object_key'
  },
];
