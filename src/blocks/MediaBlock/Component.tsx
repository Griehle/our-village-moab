import React from 'react'

type Item = {
  id?: string | null
  caption?: string | null
  image: { url?: string | null; alt?: string | null; width?: number | null; height?: number | null } | string | number
}

type Props = { images?: Item[] | null; layout?: 'grid' | 'masonry' | null }

export function MediaBlock({ images, layout }: Props) {
  if (!images?.length) return null

  const photos = images.flatMap((item, i) =>
    typeof item.image === 'object' && item.image.url ? [{ item, image: item.image, key: item.id ?? String(i) }] : [],
  )

  if (layout === 'masonry') {
    // CSS columns: each photo keeps its own shape and the columns balance themselves.
    // Photos run down the first column, then the next, so the order reads top to bottom.
    return (
      <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
        {photos.map(({ item, image, key }) => (
          <figure key={key} className="mb-3 break-inside-avoid sm:mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url!}
              alt={image.alt ?? ''}
              width={image.width ?? undefined}
              height={image.height ?? undefined}
              className="h-auto w-full rounded-2xl"
              loading="lazy"
            />
            {item.caption ? (
              <figcaption className="mt-1 text-sm text-muted-foreground">{item.caption}</figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    )
  }

  return (
    // Two photos share the row; more than two fill three across.
    <div className={`grid gap-4 ${photos.length === 1 ? '' : photos.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
      {photos.map(({ item, image, key }) => (
        <figure key={key}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.url!}
            alt={image.alt ?? ''}
            width={image.width ?? undefined}
            height={image.height ?? undefined}
            className="aspect-[4/3] w-full rounded-2xl object-cover"
            loading="lazy"
          />
          {item.caption ? (
            <figcaption className="mt-1 text-sm text-muted-foreground">{item.caption}</figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  )
}
