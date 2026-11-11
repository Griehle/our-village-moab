import React from 'react'

type Item = {
  id?: string | null
  caption?: string | null
  image: { url?: string | null; alt?: string | null; width?: number | null; height?: number | null } | string | number
}

export function MediaBlock({ images }: { images?: Item[] | null }) {
  if (!images?.length) return null
  return (
    // Two photos share the row; more than two fill three across.
    <div className={`grid gap-4 ${images.length === 1 ? '' : images.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
      {images.map((item, i) => {
        if (typeof item.image !== 'object' || !item.image.url) return null
        return (
          <figure key={item.id ?? i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image.url}
              alt={item.image.alt ?? ''}
              width={item.image.width ?? undefined}
              height={item.image.height ?? undefined}
              className="aspect-[4/3] w-full rounded-2xl object-cover"
              loading="lazy"
            />
            {item.caption ? (
              <figcaption className="mt-1 text-sm text-muted-foreground">{item.caption}</figcaption>
            ) : null}
          </figure>
        )
      })}
    </div>
  )
}
