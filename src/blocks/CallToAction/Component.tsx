import React from 'react'

type Props = {
  heading: string
  text?: string | null
  links?: { label: string; url: string; id?: string | null }[] | null
}

export function CallToActionBlock({ heading, text, links }: Props) {
  return (
    <section className="bg-surface-alt rounded-lg p-8 text-center">
      <h2 className="font-display text-3xl text-brand">{heading}</h2>
      {text ? <p className="mx-auto mt-3 max-w-prose">{text}</p> : null}
      {links?.length ? (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {links.map((link, i) => (
            <a
              key={link.id ?? i}
              href={link.url}
              className="bg-brand text-brand-contrast rounded px-5 py-2 font-medium no-underline hover:opacity-90"
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </section>
  )
}
