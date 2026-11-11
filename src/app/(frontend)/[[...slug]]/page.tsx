import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { RenderBlocks } from 'payload-page-layout/rsc'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { CardGridBlock } from '@/blocks/CardGrid/Component'
import { DirectoryBlock } from '@/blocks/Directory/Component'
import { HeroBlock } from '@/blocks/Hero/Component'
import { QuoteBlock } from '@/blocks/Quote/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'

export const dynamic = 'force-dynamic'

type Args = { params: Promise<{ slug?: string[] }> }

const SITE_NAME = 'Our Village Community Center'

// Looked up once per request, shared by the page and its title.
const getPage = cache(async (pageSlug: string, draft: boolean) => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: pageSlug } },
    draft,
    depth: 2,
    limit: 1,
    pagination: false,
  })
  return { payload, page: result.docs[0] }
})

// Every page gets its own title (WCAG 2.4.2), so people can tell tabs, history and search results apart.
export async function generateMetadata({ params }: Args) {
  const { slug } = await params
  const pageSlug = slug?.join('/') || 'home'
  const { isEnabled: draft } = await draftMode()
  const { page } = await getPage(pageSlug, draft)
  if (!page) return { title: SITE_NAME }
  return {
    title: pageSlug === 'home' ? SITE_NAME : `${page.title} | ${SITE_NAME}`,
  }
}

export default async function Page({ params }: Args) {
  const { slug } = await params
  const pageSlug = slug?.join('/') || 'home'
  // The front page lives at "/", never at "/home".
  if (slug?.join('/') === 'home') redirect('/')
  const { isEnabled: draft } = await draftMode()
  const { payload, page } = await getPage(pageSlug, draft)

  if (!page) {
    // Not a page: maybe staff set up a redirect for this address.
    const redirects = await payload.find({
      collection: 'redirects',
      where: { from: { equals: `/${pageSlug}` } },
      limit: 1,
      depth: 1,
    })
    const to = redirects.docs[0]?.to
    if (to?.type === 'custom' && to.url) redirect(to.url)
    if (to?.type === 'reference' && typeof to.reference?.value === 'object') {
      const target = to.reference.value as { slug?: string }
      if (target.slug) redirect(target.slug === 'home' ? '/' : `/${target.slug}`)
    }
    notFound()
  }

  const hasBanner = page.layout?.[0]?.blockType === 'hero'

  return (
    // A banner at the top supplies the page's main heading, so skip the plain title then.
    // The first block sits right under the header: no extra top margin.
    <article className="[&>div:first-child]:mt-0">
      {hasBanner ? null : <h1 className="mb-6 text-4xl sm:text-5xl">{page.title}</h1>}
      <RenderBlocks
        blocks={page.layout as never}
        blockComponents={{
          cta: CallToActionBlock as never,
          mediaBlock: MediaBlock as never,
          directory: DirectoryBlock as never,
          hero: HeroBlock as never,
          cardGrid: CardGridBlock as never,
          quote: QuoteBlock as never,
        }}
      />
    </article>
  )
}
