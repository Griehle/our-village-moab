import type { GlobalConfig } from 'payload'

import { anyone, staff } from '../access/roles'

/** The menu shown at the top of every page. Staff can reorder, rename, add and remove items. */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menu',
  admin: { group: 'Content', description: 'The links in the header at the top of every page.' },
  access: { read: anyone, update: staff },
  fields: [
    {
      name: 'items',
      label: 'Menu items',
      type: 'array',
      admin: { description: 'Drag to reorder.' },
      fields: [
        { name: 'label', type: 'text', required: true, admin: { description: 'The words shown in the menu.' } },
        {
          name: 'page',
          type: 'relationship',
          relationTo: 'pages',
          admin: { description: 'Pick a page on this site.' },
        },
        {
          name: 'externalUrl',
          label: 'Or a web address',
          type: 'text',
          admin: {
            description: 'Only used when no page is picked. Example: https://example.org',
            condition: (_, siblingData) => !siblingData?.page,
          },
        },
      ],
    },
  ],
}
