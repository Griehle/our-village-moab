/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Accessibility scan of every public page with axe-core (WCAG 2.0/2.1/2.2 A and AA rules),
 * on a desktop and a phone-sized screen. Needs the site running.
 *
 *   bun run a11y                      # scans http://localhost:3100
 *   SITE=https://example.org bun run a11y
 *
 * Exits with an error if any violation is found. Automated tools catch only part of what matters
 * (roughly a third), so this does not replace the manual checks in docs/accessibility.md.
 */
import AxeBuilder from '@axe-core/playwright'
import { chromium } from '@playwright/test'

const site = (process.env.SITE || 'http://localhost:3100').replace(/\/$/, '')
const pages = [
  '', 'our-programming', 'community-partners', 'our-animals', 'cfa', 'our-days',
  'events', 'volunteer', 'contact', 'donate', 'donation', 'impact', 'accessibility',
]
const screens = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'phone', width: 375, height: 812 },
]

// The full Chromium in its own headless mode, so no separate headless download is needed.
const browser = await chromium.launch({ headless: false, args: ['--headless=new'] })
let violations = 0
let skipped = 0

for (const screen of screens) {
  const context = await browser.newContext({ viewport: { width: screen.width, height: screen.height } })
  for (const slug of pages) {
    const page = await context.newPage()
    const res = await page.goto(`${site}/${slug}`, { waitUntil: 'networkidle' })
    if (!res || res.status() === 404) {
      skipped++
      await page.close()
      continue
    }
    // Lazy photos must load before they can be checked.
    await page.evaluate(async () => {
      for (const img of Array.from(document.images)) {
        img.loading = 'eager'
        await img.decode().catch(() => {})
      }
    })
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze()
    for (const v of results.violations) {
      violations += v.nodes.length
      console.log(`✗ [${screen.name}] /${slug}  ${v.id} (${v.impact})  ${v.nodes.length}x  ${v.help}`)
      for (const n of v.nodes.slice(0, 3)) console.log(`    ${n.target.join(' ')}`)
    }
    await page.close()
  }
  await context.close()
}
await browser.close()

console.log(`\n${violations} violation(s) across ${pages.length - skipped} page(s) x ${screens.length} screens${skipped ? ` (${skipped} missing page(s) skipped)` : ''}`)
process.exit(violations ? 1 : 0)
