import { postgresAdapter } from '@payloadcms/db-postgres'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { layoutPlugin } from 'payload-page-layout'
import { APIError, buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { adminOnly, isAdminUser } from './access/roles'
import { CallToAction } from './blocks/CallToAction/config'
import { CardGrid } from './blocks/CardGrid/config'
import { Directory } from './blocks/Directory/config'
import { Hero } from './blocks/Hero/config'
import { Quote } from './blocks/Quote/config'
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
// Optional: the bucket's public address (r2.dev or a custom domain), so images skip the site.
const r2PublicUrl = process.env.R2_PUBLIC_URL

// On Vercel, stop early and plainly if the settings are still the example values from `.env.example`.
if (process.env.VERCEL) {
  const databaseUrl = process.env.DATABASE_URL || ''
  if (!databaseUrl || /@(localhost|127\.0\.0\.1)[:/]/.test(databaseUrl)) {
    throw new Error(
      'DATABASE_URL is missing or points at a local database. In Vercel, open Settings > Environment Variables and set it to your Neon pooled connection string.',
    )
  }
  const secret = process.env.PAYLOAD_SECRET || ''
  if (secret.length < 32 || /YOUR_SECRET/i.test(secret)) {
    throw new Error(
      'PAYLOAD_SECRET is missing, too short, or still the example value. Set it to a new random string of at least 32 characters (for example the output of `openssl rand -base64 32`).',
    )
  }
}

// On Vercel the disk is read-only, so photo uploads cannot work without R2. The site itself still builds and
// runs without it, so the first deploy can go out before Cloudflare is set up; uploads then say why they fail.
const uploadsUnavailable = Boolean(process.env.VERCEL) && !r2Enabled
if (uploadsUnavailable) {
  console.warn('[media] R2 is not set up (R2_BUCKET, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY): photo uploads are turned off.')
}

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
    // Use Neon's pooled connection string (host contains "-pooler"). Keep each serverless instance's pool small.
    pool: { connectionString: process.env.DATABASE_URL || '', max: process.env.VERCEL ? 3 : 10 },
  }),
  sharp,
  plugins: [
    layoutPlugin({
      collections: ['pages'],
      linkRelationTo: ['pages'],
      extraBlocks: [Hero, CardGrid, Quote, CallToAction, MediaBlock, Directory],
    }),
    redirectsPlugin({
      collections: ['pages'],
      overrides: {
        admin: { group: 'Settings', hidden: ({ user }) => !isAdminUser(user) },
        access: { create: adminOnly, update: adminOnly, delete: adminOnly },
      },
    }),
    // Tidy the admin sidebar: put the layout package's collections under Content.
    // Also stop photo uploads with a clear message when there is nowhere to store them (see above).
    (incoming) => ({
      ...incoming,
      collections: (incoming.collections ?? []).map((collection) => {
        if (uploadsUnavailable && ['media', 'flipbooks'].includes(collection.slug)) {
          collection = {
            ...collection,
            hooks: {
              ...collection.hooks,
              beforeOperation: [
                ...(collection.hooks?.beforeOperation ?? []),
                ({ operation, req }) => {
                  if (operation === 'create' || operation === 'update') {
                    if (req.file) {
                      throw new APIError(
                        'Photo storage is not set up yet. Add the R2_* settings in Vercel (see docs/deploy.md), then try again.',
                        503,
                      )
                    }
                  }
                },
              ],
            },
          }
        }
        return ['sliders', 'flipbooks'].includes(collection.slug)
          ? { ...collection, admin: { ...collection.admin, group: 'Content' } }
          : collection.slug === 'users'
            ? { ...collection, admin: { ...collection.admin, group: 'Settings' } }
            : collection
      }),
    }),
    s3Storage({
      enabled: r2Enabled,
      // Browsers upload straight to R2 (Vercel limits request bodies to about 4.5 MB).
      // This needs a CORS rule on the bucket; see docs/deploy.md.
      clientUploads: true,
      collections: {
        media: r2PublicUrl
          ? {
              // Serve images from R2's public address instead of through the site.
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) =>
                [r2PublicUrl.replace(/\/$/, ''), prefix, filename].filter(Boolean).join('/'),
            }
          : true,
      },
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
