import type { CollectionConfig } from 'payload'

import { anyone, staff } from '../access/roles'

export const Animals: CollectionConfig = {
  slug: 'animals',
  labels: { singular: 'Animal', plural: 'Animals' },
  admin: { group: 'Content', useAsTitle: 'name' },
  access: { read: anyone, create: staff, update: staff, delete: staff },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media', required: true },
  ],
}
