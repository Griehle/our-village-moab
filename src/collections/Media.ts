import type { CollectionConfig } from 'payload'

import { anyone, staff } from '../access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: {
    read: anyone,
    create: staff,
    update: staff,
    delete: staff,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Description of the photo',
      // People who cannot see the photo hear this text read aloud (WCAG 1.1.1).
      validate: (value: string | null | undefined) => {
        const text = (value ?? '').trim()
        if (text.length < 8) return 'Please describe what the photo shows, in a few words.'
        if (/^photo from our village community center$/i.test(text)) return 'Please replace the placeholder with a real description of the photo.'
        return true
      },
      admin: {
        description:
          'Describe what the photo shows, as you would to someone on the phone. Example: "Children feeding goats at the farm". Do not start with "Photo of".',
      },
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
  },
}
