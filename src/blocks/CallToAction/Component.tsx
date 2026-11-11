import React from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  heading: string
  text?: string | null
  links?: { label: string; url: string; id?: string | null }[] | null
}

export function CallToActionBlock({ heading, text, links }: Props) {
  return (
    <section className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 sm:py-16">
      <h2 className="m-0 text-3xl text-primary-foreground sm:text-4xl">{heading}</h2>
      {text ? <p className="mx-auto mt-4 max-w-prose text-lg text-primary-foreground/90">{text}</p> : null}
      {links?.length ? (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {links.map((link, i) => (
            <Button
              key={link.id ?? i}
              asChild
              className={cn(
                'h-11 px-6 text-base no-underline focus-visible:outline-solid focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:ring-0',
                // The first button is the main action: gold. The rest are quieter.
                i === 0
                  ? 'bg-accent text-accent-foreground hover:bg-accent/90'
                  : 'border-white/50 bg-white/10 text-white hover:bg-white/20',
              )}
            >
              <a href={link.url}>{link.label}</a>
            </Button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
