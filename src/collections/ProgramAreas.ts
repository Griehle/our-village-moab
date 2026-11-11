import type { CollectionConfig } from 'payload'

import { anyone, staff } from '../access/roles'

export const ProgramAreas: CollectionConfig = {
  slug: 'program-areas',
  labels: { singular: 'Program Area', plural: 'Program Areas' },
  admin: { group: 'Content', useAsTitle: 'name' },
  access: { read: anyone, create: staff, update: staff, delete: staff },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers show first.' },
    },
  ],
}
