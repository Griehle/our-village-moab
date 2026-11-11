import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { NewTabHint } from '@/components/NewTabHint'

export async function SiteFooter() {
  const payload = await getPayload({ config: configPromise })
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  const { contact, social, donationLinks } = settings

  return (
    <footer className="bg-secondary mt-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <section>
          <h2 className="!mt-0 text-xl">Visit us</h2>
          {contact?.address ? <p className="whitespace-pre-line">{contact.address}</p> : null}
          {contact?.hours ? <p>{contact.hours}</p> : null}
        </section>

        <section>
          <h2 className="!mt-0 text-xl">Contact</h2>
          {contact?.phone ? <p>{contact.phone}</p> : null}
          {contact?.email ? (
            <p>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </p>
          ) : null}
          <p className="flex gap-4">
            {social?.facebook ? (
              <a href={social.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
                <NewTabHint />
              </a>
            ) : null}
            {social?.instagram ? (
              <a href={social.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
                <NewTabHint />
              </a>
            ) : null}
          </p>
        </section>

        <section>
          <h2 className="!mt-0 text-xl">Give</h2>
          <ul className="space-y-1">
            {(donationLinks ?? []).map((l) => (
              <li key={l.id ?? l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  {l.label}
                  <NewTabHint />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm sm:px-6">
          <a href="/accessibility">Accessibility statement</a>
        </p>
      </div>
    </footer>
  )
}
