import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { NewTabHint } from '@/components/NewTabHint'

type Item = { label: string; href: string; external: boolean }

async function getItems(): Promise<Item[]> {
  const payload = await getPayload({ config: configPromise })
  const nav = await payload.findGlobal({ slug: 'navigation', depth: 1 })
  const items: Item[] = []
  for (const it of nav.items ?? []) {
    if (it.page && typeof it.page === 'object' && it.page.slug) {
      items.push({ label: it.label, href: it.page.slug === 'home' ? '/' : `/${it.page.slug}`, external: false })
    } else if (it.externalUrl) {
      items.push({ label: it.label, href: it.externalUrl, external: true })
    }
  }
  return items
}

export async function SiteHeader() {
  const items = await getItems()
  const link = 'rounded px-3 py-2 no-underline hover:bg-secondary'

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="font-display text-xl text-primary no-underline">
          Our Village Community Center
        </a>

        {/* Desktop menu */}
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex flex-wrap items-center gap-1">
            {items.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={link}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {item.label}
                  {item.external ? <NewTabHint /> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile menu: a plain <details>, so it works without JavaScript */}
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded border border-primary px-3 py-2 text-primary">
            Menu
          </summary>
          <nav
            aria-label="Main"
            className="absolute right-0 z-10 mt-2 w-64 rounded-lg border border-border bg-background p-2 shadow-lg"
          >
            <ul>
              {items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={`block ${link}`}
                    {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {item.label}
                    {item.external ? <NewTabHint /> : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  )
}
