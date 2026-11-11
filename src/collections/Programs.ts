import type { CollectionConfig } from 'payload'

import { anyone, staff } from '../access/roles'

export const Programs: CollectionConfig = {
  slug: 'programs',
  labels: { singular: 'Program', plural: 'Programs' },
  admin: { group: 'Content', useAsTitle: 'title', defaultColumns: ['title', 'programArea'] },
  access: { read: anyone, create: staff, update: staff, delete: staff },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'programArea',
      label: 'Program Area',
      type: 'relationship',
      relationTo: 'program-areas',
      required: true,
    },
    { name: 'description', type: 'richText' },
    {
      name: 'photos',
      type: 'array',
      fields: [{ name: 'photo', type: 'upload', relationTo: 'media', required: true }],
    },
  ],
}
