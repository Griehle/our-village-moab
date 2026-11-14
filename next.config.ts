import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

// Photos live in Cloudflare R2. Next.js may only resize photos from addresses listed here,
// so the bucket's public address (R2_PUBLIC_URL) is allowed when it is set.
const r2PublicUrl = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null

const nextConfig: NextConfig = {
  // payload-page-layout ships raw TypeScript.
  transpilePackages: ['payload-page-layout'],
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }],
    remotePatterns: r2PublicUrl
      ? [{ protocol: r2PublicUrl.protocol.replace(':', '') as 'http' | 'https', hostname: r2PublicUrl.hostname }]
      : [],
    // Photos rarely change, so keep the resized copies for a month instead of the 4-hour default.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
