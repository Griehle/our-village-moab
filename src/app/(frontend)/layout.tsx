import { Figtree, Fraunces } from 'next/font/google'
import React from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import './styles.css'

// The two site fonts. To change them, swap these two lines; nothing else needs to move.
const body = Figtree({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const heading = Fraunces({ subsets: ['latin'], variable: '--font-heading', display: 'swap' })

// The menu and footer come from the database, so never bake them in at build time.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Our Village Community Center',
  description: 'Our Village Community Center in Moab, Utah.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-screen antialiased">
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
