import type { CollectionConfig } from 'payload'

import { adminOnly, adminOnlyField, isAdminUser } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role'],
    // Editors never see the Users list.
    hidden: ({ user }) => !isAdminUser(user),
  },
  auth: true,
  hooks: {
    // The very first account must be an Admin, or nobody could manage users.
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        return totalDocs === 0 ? { ...data, role: 'admin' } : data
      },
    ],
  },
  access: {
    create: adminOnly,
    delete: adminOnly,
    // Staff can read and update only their own account; Admins can manage all.
    read: ({ req: { user } }) => {
      if (isAdminUser(user)) return true
      return user ? { id: { equals: user.id } } : false
    },
    update: ({ req: { user } }) => {
      if (isAdminUser(user)) return true
      return user ? { id: { equals: user.id } } : false
    },
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      access: {
        create: adminOnlyField,
        update: adminOnlyField,
      },
      admin: {
        description: 'Admins manage users and site settings. Editors edit content.',
      },
    },
  ],
}
