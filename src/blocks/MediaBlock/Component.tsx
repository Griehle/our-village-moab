import React from 'react'

import { FillPhoto, Photo } from '@/components/Photo'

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
            <Photo
              src={image.url!}
              alt={image.alt ?? ''}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="h-auto w-full rounded-2xl bg-muted"
            />
            {item.caption ? (
              <figcaption className="mt-1 text-sm text-muted-foreground">{item.caption}</figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    )
  }

  // Two photos share the row; more than two fill three across.
  // `sizes` tells the browser how wide each photo is shown, so it downloads a resized copy.
  const sizes =
    photos.length === 1
      ? '(min-width: 1280px) 1100px, 100vw'
      : photos.length === 2
        ? '(min-width: 640px) 50vw, 100vw'
        : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'

  return (
    <div className={`grid gap-4 ${photos.length === 1 ? '' : photos.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
      {photos.map(({ item, image, key }) => (
        <figure key={key}>
          {/* The soft grey box holds the space while the photo loads. */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
            <FillPhoto src={image.url!} alt={image.alt ?? ''} sizes={sizes} className="object-cover" />
          </div>
          {item.caption ? (
            <figcaption className="mt-1 text-sm text-muted-foreground">{item.caption}</figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  )
}
