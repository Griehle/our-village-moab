import type { Block } from 'payload'

/** A large banner with a photo, a heading and up to two buttons. Use it at the top of a page. */
export const Hero: Block = {
  slug: 'hero',
  labels: { singular: 'Banner', plural: 'Banners' },
  interfaceName: 'HeroBlock',
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'A wide photo works best.' } },
    { name: 'heading', type: 'text', required: true },
    { name: 'text', type: 'textarea', admin: { description: 'One or two sentences under the heading.' } },
    {
      name: 'buttons',
      type: 'array',
      maxRows: 2,
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'url',
          type: 'text',
          required: true,
          admin: { description: 'A page address like /donate, or a full https:// link.' },
        },
        {
          name: 'style',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Green', value: 'primary' },
            { label: 'Gold (stands out most)', value: 'accent' },
            { label: 'Light outline', value: 'outline' },
          ],
        },
      ],
    },
  ],
}
