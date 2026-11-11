import type { Block } from 'payload'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  labels: { singular: 'Photos', plural: 'Photos' },
  interfaceName: 'MediaBlock',
  fields: [
    {
      name: 'layout',
      label: 'Look',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid (every photo the same shape)', value: 'grid' },
        { label: 'Tiles (photos keep their own shape, like a wall)', value: 'masonry' },
      ],
      admin: { description: 'Tiles work best with many photos.' },
    },
    {
      name: 'images',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
      ],
    },
  ],
}
