# Accessibility

The goal is **WCAG 2.1 Level AA**, the standard the ADA is measured against for websites.
The public site is covered here. Payload's admin area is Payload's own product and is not part of this audit.

## What the site does

- Every page has its own title, one main heading, and heading levels that do not skip.
- A "Skip to main content" link is the first thing a keyboard user reaches.
- Everything works from the keyboard, with a clearly visible focus outline (white on dark areas, green on light ones).
- Text meets the 4.5:1 contrast minimum, including white text over the home page photo (worst case about 6:1).
- Every photo has a real text description. The two Impact Report images are also written out as text on that page.
- Links that open a new tab say so to screen readers.
- No sideways scrolling at 320 px wide or at 200% zoom. Text spacing can be increased without cutting anything off.
- Animations stop for visitors who set "reduce motion".
- `/accessibility` is a public statement with a way to report problems. It is linked from every page's footer.

## Checking it

With the site running, run this after any change to layout, colors or blocks:

```bash
bun run a11y
```

It scans every page with axe-core, on a desktop and a phone screen, and exits with an error if anything fails.
Automated tools find only part of the problems, so also do these by hand when something visual changes:

1. **Keyboard only.** Press Tab through the page. Can you see where you are, and reach and use everything?
2. **Zoom to 200%.** Does any text overlap or get cut off?
3. **Screen reader.** Try VoiceOver (Mac: Cmd+F5) on the home page and one other page.
4. **Colors.** If you change the theme colors, check text against its background (4.5:1; 3:1 for large text).

## Keeping it accessible: for staff

- **Photo descriptions are required.** The admin refuses an empty or placeholder description.
  Describe what the photo shows, as you would to someone on the phone. Skip "Photo of".
- **Do not put words inside images.** If a flyer or report is an image, put the same words on the page as text, as on the Impact Report page.
- **Use headings in order.** The page title is the main heading. Use the next size down for sections, and the next for parts of those. Do not pick a heading for its size.
- **Say where a link goes.** "Read the 2025 report" is clear; "click here" is not.
- **Check new videos.** Videos need captions. There are none on the site today.

## What has not been done

- **No testing with real assistive technology.** This audit used an automated scanner and scripted keyboard, contrast and zoom checks. A pass with VoiceOver and someone who uses a screen reader daily would catch more.
- **Outside services are not covered.** PayPal, FundHero, Zeffy (market orders) and Facebook/Instagram are run by other companies.
  The `/accessibility` page tells people they can give or order another way by contacting Our Village.
- **The accessibility statement wording** was written as a plain-language starting point. Our Village should read it and confirm it is something they will stand behind (for example, that they can respond to reports).
- **The Impact Report text** was typed from the images. Please check the figures against the original report.
- **WCAG 2.2** items beyond 2.1 AA were scanned (axe tags `wcag22aa`) and pass, but 2.2 was not the target.

## Audit log: November 11, 2026

Found and fixed:

| Problem | WCAG | Fix |
| --- | --- | --- |
| Every page had the same browser title | 2.4.2 | Each page now has its own title |
| No way to skip the menu | 2.4.1 | Skip link, and a landmark to jump to |
| Placeholder photo descriptions on all 53 photos | 1.1.1 | Real descriptions; admin now rejects placeholders |
| Impact Report numbers existed only inside images | 1.1.1 / 1.4.5 | Full text version on the page |
| White hero text dropped to 2.4:1 over bright parts of the photo | 1.4.3 | Darker overlay: 6:1 worst case |
| Focus outline nearly invisible on the dark banner and green call-to-action buttons | 2.4.7 | White outline on dark; stronger ring on light |
| Heading levels skipped on 6 pages | 1.3.1 (best practice) | Card, partner and page headings re-leveled |
| New-tab links not announced | 3.2.5 (advisory) | Hidden "(opens in a new tab)" note |
| "Visit website" link did not say which partner | 2.4.4 / 2.5.3 | The link text names the partner |
| No accessibility statement | best practice | `/accessibility` page and footer link |
| No "reduce motion" support | 2.3.3 (advisory) | Added |

After the fixes: 0 automated violations on 13 pages at 2 screen sizes.
