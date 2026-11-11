# Port notes: what the scrape could not capture

The public Squarespace site was ported on 2026-11-10 with `scripts/port/run.ts`
(safe to re-run; it updates by slug or name). Anything below needs a person.

## Needs staff attention

- **Photo alt text.** All 53 imported photos have the placeholder "Photo from Our Village Community Center"
  (animals and partners have real names). Real descriptions help blind visitors and search engines.
- **Impact Report numbers.** The 2025 Impact Report is two images; its figures are not available as text.
- **Events page is stale.** It still describes July to September 2020 (COVID). It was ported as-is.
  The old page also linked to `/future-programming`, which is not in the sitemap and was not ported.
- **Squarespace-only content.** Draft pages, hidden pages, form submissions, blog posts or anything not
  public could not be seen. We have no Squarespace access. Photos were downloaded at up to 2500px wide,
  which may be smaller than the originals.

## Judgment calls made during the port

- **Program Area names** were tidied: "Early Childhood and Family Support", "Youth", "Elders", "Land and Farm".
- **Land and Farm programs.** The old page had one paragraph and two bullet items. They became three programs:
  "Farm stewardship" (the paragraph), "Family work parties", "Seasonal gatherings and festivals".
- **Partners and sponsors.** Moab Manna Project, Moab Community Garden and Farm Yard are Partners.
  Miller Foundation, IHC and DHHS are Sponsors (logo only). Moab Manna's host was taken from its description.
- **Donation links** (PayPal, FundHero) are in Site Settings. The `/donation` page repeats them as page text,
  so a change has to be made in both places for now.
- **Typos and wording** were kept as published (for example "Tex's Riverway's"), so staff can decide what to fix.
- **`/home`** redirects to `/`.

## Not built yet

- The menu (Content → Menu in the admin) has the same seven links as the old site. Volunteer and Contact
  were never in the old menu; they are reached from page buttons, and contact details are in the footer.
- The CFA market's dates ("May 28th - October 15th") are text on that page, not data.
- Flipbook PDFs (PDF.js assets are not copied to `public/pdfjs`).
