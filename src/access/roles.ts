import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor'

export const isAdminUser = (user: unknown): boolean =>
  (user as { role?: Role | null } | null | undefined)?.role === 'admin'

export const anyone: Access = () => true

/** Any signed-in staff member (Admin or Editor). */
export const staff: Access = ({ req: { user } }) => Boolean(user)

/** Admins only. */
export const adminOnly: Access = ({ req: { user } }) => isAdminUser(user)

export const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdminUser(user)

/** Published content is public; drafts are visible to signed-in staff only. */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}
