import type { CollectionConfig } from 'payload'

import { anyone, staff } from '../access/roles'

/**
 * Partners work with Our Village and have a description, host and contact.
 * Sponsors are funders shown by logo only. Both live here, told apart by `kind`.
 */
export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Partner or Sponsor', plural: 'Partners and Sponsors' },
  admin: { group: 'Content', useAsTitle: 'name', defaultColumns: ['name', 'kind'] },
  access: { read: anyone, create: staff, update: staff, delete: staff },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'partner',
      options: [
        { label: 'Partner', value: 'partner' },
        { label: 'Sponsor (logo only)', value: 'sponsor' },
      ],
    },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'description',
      type: 'richText',
      admin: { condition: (_, siblingData) => siblingData?.kind === 'partner' },
    },
    {
      name: 'host',
      type: 'text',
      admin: { condition: (_, siblingData) => siblingData?.kind === 'partner' },
    },
    {
      name: 'contact',
      type: 'text',
      admin: { condition: (_, siblingData) => siblingData?.kind === 'partner' },
    },
    { name: 'link', type: 'text', admin: { description: 'Website address, if any.' } },
  ],
}
