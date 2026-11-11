import { postgresAdapter } from '@payloadcms/db-postgres'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { layoutPlugin } from 'payload-page-layout'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { adminOnly, isAdminUser } from './access/roles'
import { CallToAction } from './blocks/CallToAction/config'
import { Directory } from './blocks/Directory/config'
import { MediaBlock } from './blocks/MediaBlock/config'
import { Animals } from './collections/Animals'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Partners } from './collections/Partners'
import { ProgramAreas } from './collections/ProgramAreas'
import { Programs } from './collections/Programs'
import { Users } from './collections/Users'
import { Navigation } from './globals/Navigation'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Media goes to Cloudflare R2 when its settings exist; otherwise to local disk (dev).
const r2Enabled = Boolean(process.env.R2_BUCKET && process.env.R2_ENDPOINT)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' - Our Village' },
  },
  collections: [Pages, Programs, ProgramAreas, Partners, Animals, Media, Users],
  globals: [Navigation, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
  }),
  sharp,
  plugins: [
    layoutPlugin({
      collections: ['pages'],
      linkRelationTo: ['pages'],
      extraBlocks: [CallToAction, MediaBlock, Directory],
    }),
    redirectsPlugin({
      collections: ['pages'],
      overrides: {
        admin: { group: 'Settings', hidden: ({ user }) => !isAdminUser(user) },
        access: { create: adminOnly, update: adminOnly, delete: adminOnly },
      },
    }),
    // Tidy the admin sidebar: put the layout package's collections under Content.
    (incoming) => ({
      ...incoming,
      collections: (incoming.collections ?? []).map((collection) =>
        ['sliders', 'flipbooks'].includes(collection.slug)
          ? { ...collection, admin: { ...collection.admin, group: 'Content' } }
          : collection.slug === 'users'
            ? { ...collection, admin: { ...collection.admin, group: 'Settings' } }
            : collection,
      ),
    }),
    s3Storage({
      enabled: r2Enabled,
      collections: { media: true },
      bucket: process.env.R2_BUCKET || '',
      config: {
        endpoint: process.env.R2_ENDPOINT,
        region: 'auto',
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
