import type { CollectionConfig } from 'payload'

import { publishedOrStaff, staff } from '../access/roles'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data }) => {
        const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
        return `${base}${data?.slug === 'home' ? '/' : `/${data?.slug ?? ''}`}`
      },
    },
  },
  access: {
    read: publishedOrStaff,
    create: staff,
    update: staff,
    delete: staff,
  },
  versions: {
    drafts: true,
    maxPerDoc: 25,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'The web address. Use "home" for the front page.',
      },
    },
    {
      // Filled with blocks by payload-page-layout.
      name: 'layout',
      type: 'blocks',
      blocks: [],
      required: true,
    },
  ],
}
