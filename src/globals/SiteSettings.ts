import type { GlobalConfig } from 'payload'

import { adminOnly, anyone, isAdminUser } from '../access/roles'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Settings',
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: { read: anyone, update: adminOnly },
  fields: [
    {
      type: 'group',
      name: 'contact',
      fields: [
        { name: 'address', type: 'textarea' },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
        { name: 'hours', type: 'text', admin: { description: 'For example: Tue-Thu, 9am-2pm' } },
      ],
    },
    {
      type: 'group',
      name: 'social',
      fields: [
        { name: 'facebook', type: 'text' },
        { name: 'instagram', type: 'text' },
      ],
    },
    {
      // Donation Links point to outside platforms. The site never handles money.
      name: 'donationLinks',
      label: 'Donation Links',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
  ],
}
