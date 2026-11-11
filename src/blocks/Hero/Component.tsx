import React from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Media = { url?: string | null; alt?: string | null } | string | number | null | undefined

type Props = {
  image?: Media
  heading: string
  text?: string | null
  buttons?: { label: string; url: string; style?: 'primary' | 'accent' | 'outline' | null; id?: string | null }[] | null
}

const buttonStyles = {
  primary: '',
  accent: 'bg-accent text-accent-foreground hover:bg-accent/90',
  outline: 'border-white/50 bg-white/15 text-white backdrop-blur hover:bg-white/25',
} as const

export function HeroBlock({ image, heading, text, buttons }: Props) {
  const src = image && typeof image === 'object' ? image.url : null
  const alt = image && typeof image === 'object' ? (image.alt ?? '') : ''

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-primary text-white">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/40 to-black/5" />

      <div className="flex min-h-[26rem] flex-col justify-end gap-5 p-6 sm:min-h-[32rem] sm:p-12">
        <h1 className="m-0 max-w-3xl text-4xl text-white sm:text-5xl lg:text-6xl">{heading}</h1>
        {text ? <p className="m-0 max-w-2xl text-lg text-white/90 sm:text-xl">{text}</p> : null}
        {buttons?.length ? (
          <div className="mt-2 flex flex-wrap gap-3">
            {buttons.map((b, i) => (
              <Button
                key={b.id ?? i}
                asChild
                className={cn('h-11 px-6 text-base no-underline', buttonStyles[b.style ?? 'primary'])}
              >
                <a href={b.url}>{b.label}</a>
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
