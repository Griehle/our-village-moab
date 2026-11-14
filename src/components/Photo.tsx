import Image from 'next/image'
import React from 'react'

type Props = {
  src: string
  alt: string
  // The photo's real size, when known. It reserves the right amount of space while the photo loads.
  width?: number | null
  height?: number | null
  // Tell the browser how wide the photo is shown, so it downloads a resized copy, not the 2500 px original.
  sizes?: string
  className?: string
  priority?: boolean
}

// Photos from our own storage can be resized by Next.js. Anything else is shown as it is,
// so a photo saved under a different address never breaks the page.
function canResize(src: string): boolean {
  if (src.startsWith('/')) return !src.toLowerCase().endsWith('.svg')
  try {
    const own = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL).host : null
    return Boolean(own) && new URL(src).host === own && !src.toLowerCase().endsWith('.svg')
  } catch {
    return false
  }
}

/** A photo that downloads at the size it is shown, with space reserved while it loads. */
export function Photo({ src, alt, width, height, sizes, className, priority }: Props) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width && height ? width : 1200}
      height={width && height ? height : 800}
      sizes={sizes}
      className={className}
      priority={priority}
      unoptimized={!canResize(src)}
    />
  )
}

/** A photo that fills its (relative, sized) parent. Use inside a box with an aspect ratio. */
export function FillPhoto({ src, alt, sizes, className, priority }: Omit<Props, 'width' | 'height'>) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      unoptimized={!canResize(src)}
    />
  )
}
