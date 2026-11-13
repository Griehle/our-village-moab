import configPromise from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayload } from 'payload'
import React from 'react'

import { Photo } from '@/components/Photo'

type Source = 'programs' | 'partners' | 'sponsors' | 'animals'

type Img =
  | { url?: string | null; alt?: string | null; width?: number | null; height?: number | null }
  | string
  | number
  | null
  | undefined

const imgUrl = (m: Img) => (m && typeof m === 'object' ? (m.url ?? null) : null)
const imgSize = (m: Img) =>
  m && typeof m === 'object' ? { width: m.width ?? null, height: m.height ?? null } : { width: null, height: null }
const imgAlt = (m: Img, fallback: string) => (m && typeof m === 'object' && m.alt ? m.alt : fallback)

export async function DirectoryBlock({ source }: { source: Source }) {
  const payload = await getPayload({ config: configPromise })

  if (source === 'programs') {
    const [areas, programs] = await Promise.all([
      payload.find({ collection: 'program-areas', sort: 'order', limit: 100, pagination: false }),
      payload.find({ collection: 'programs', sort: 'createdAt', limit: 500, depth: 0, pagination: false }),
    ])
    return (
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {areas.docs.map((area) => {
          const items = programs.docs.filter((p) => p.programArea === area.id)
          if (!items.length) return null
          return (
            <section key={area.id}>
              <h3 className="font-display mb-2 text-xl text-primary">{area.name}</h3>
              <ul className="list-disc space-y-1 pl-5">
                {items.map((p) => (
                  <li key={p.id}>{p.title}</li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    )
  }

  if (source === 'animals') {
    const animals = await payload.find({ collection: 'animals', limit: 100, depth: 1, pagination: false })
    return (
      <div className="grid gap-6 sm:grid-cols-3">
        {animals.docs.map((a) => (
          <figure key={a.id}>
            {imgUrl(a.photo) ? (
              <Photo
                src={imgUrl(a.photo)!}
                alt={imgAlt(a.photo, a.name)}
                {...imgSize(a.photo)}
                sizes="(min-width: 640px) 33vw, 100vw"
                className="h-auto w-full rounded-lg bg-muted object-cover"
              />
            ) : null}
            <figcaption className="mt-2 text-center font-medium">{a.name}</figcaption>
          </figure>
        ))}
      </div>
    )
  }

  const kind = source === 'sponsors' ? 'sponsor' : 'partner'
  const entries = await payload.find({
    collection: 'partners',
    where: { kind: { equals: kind } },
    limit: 100,
    depth: 1,
    pagination: false,
  })

  if (kind === 'sponsor') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-8">
        {entries.docs.map((s) => (
          imgUrl(s.logo) ? (
            <Photo
              key={s.id}
              src={imgUrl(s.logo)!}
              alt={s.name}
              {...imgSize(s.logo)}
              className="h-16 w-auto object-contain"
            />
          ) : null
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-10">
      {entries.docs.map((p) => (
        <section key={p.id} className="grid gap-4 sm:grid-cols-3">
          {imgUrl(p.logo) ? (
            <Photo
              src={imgUrl(p.logo)!}
              alt={imgAlt(p.logo, p.name)}
              {...imgSize(p.logo)}
              sizes="(min-width: 640px) 33vw, 100vw"
              className="h-auto w-full rounded-lg bg-muted object-cover"
            />
          ) : null}
          <div className="sm:col-span-2">
            <h2 className="m-0 text-2xl">{p.name}</h2>
            {p.description ? <RichText data={p.description} className="mt-2 space-y-3" /> : null}
            {p.host || p.contact ? (
              <p className="mt-2 text-muted-foreground text-sm">
                {[p.host && `Host: ${p.host}`, p.contact].filter(Boolean).join(' · ')}
              </p>
            ) : null}
            {p.link ? (
              <a href={p.link} className="mt-2 inline-block text-primary underline">
                Visit the {p.name} website
              </a>
            ) : null}
          </div>
        </section>
      ))}
    </div>
  )
}
