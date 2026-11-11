import React from 'react'

type Props = { text: string; attribution?: string | null; role?: string | null }

export function QuoteBlock({ text, attribution, role }: Props) {
  const credit = [attribution, role].filter(Boolean).join(' · ')
  return (
    <figure className="rounded-3xl bg-secondary px-6 py-12 text-center sm:px-12 sm:py-16">
      <blockquote className="mx-auto max-w-3xl font-heading text-2xl leading-snug text-primary sm:text-3xl">
        “{text}”
      </blockquote>
      {credit ? (
        <figcaption className="mt-6 text-sm font-medium tracking-wider text-muted-foreground uppercase">
          {credit}
        </figcaption>
      ) : null}
    </figure>
  )
}
