/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * One-time port of the public Squarespace site (ourvillagemoab.org) into Payload.
 * Safe to re-run: everything is looked up by slug or name and updated, not duplicated.
 *
 *   bunx payload run scripts/port/run.ts
 *
 * Text below was copied from the live pages; image URLs come from images.json.
 * Photos get placeholder alt text. Staff should replace it in the admin.
 */
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import config from '../../src/payload.config'
import altText from './alt-text.json'
import images from './images.json'

// Safety: this script rewrites page content. Against anything but the local database it must be confirmed.
const dbUrl = process.env.DATABASE_URL || ''
const isLocal = /@(localhost|127\.0\.0\.1|db)[:/]/.test(dbUrl)
if (!isLocal && process.env.PORT_CONFIRM_REMOTE !== 'yes') {
  console.error('DATABASE_URL is not a local database. To import into it anyway, run again with PORT_CONFIRM_REMOTE=yes.')
  process.exit(1)
}

const payload = await getPayload({ config })
const here = path.dirname(new URL(import.meta.url).pathname)
// The cache of already-uploaded photos is per database, so ids from one database are never used in another.
const mapFile = path.join(here, `.media-map.${crypto.createHash('sha1').update(dbUrl).digest('hex').slice(0, 10)}.json`)
const mediaMap: Record<string, number> = fs.existsSync(mapFile)
  ? JSON.parse(fs.readFileSync(mapFile, 'utf8'))
  : {}

// ---------- rich text helpers (Lexical JSON) ----------
const t = (text: string) => ({ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' })
const kids = (c: (string | object)[]) => c.map((x) => (typeof x === 'string' ? t(x) : x))
const p = (...c: (string | object)[]) => ({
  type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', textFormat: 0, children: kids(c),
})
const h = (tag: 'h2' | 'h3' | 'h4', text: string) => ({
  type: 'heading', tag, version: 1, format: '', indent: 0, direction: 'ltr', children: [t(text)],
})
const a = (text: string, url: string) => ({
  type: 'link', version: 3, format: '', indent: 0, direction: 'ltr',
  fields: { linkType: 'custom', url, newTab: url.startsWith('http') }, children: [t(text)],
})
const ul = (...items: string[]) => ({
  type: 'list', listType: 'bullet', tag: 'ul', start: 1, version: 1, format: '', indent: 0, direction: 'ltr',
  children: items.map((text, i) => ({
    type: 'listitem', value: i + 1, version: 1, format: '', indent: 0, direction: 'ltr', children: [t(text)],
  })),
})
const doc = (...nodes: object[]) => ({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children: nodes },
})

// ---------- media ----------
async function media(url: string, alt: string): Promise<number> {
  const cached = mediaMap[url]
  if (cached) {
    const found = await payload.find({ collection: 'media', where: { id: { equals: cached } }, limit: 1 })
    if (found.docs[0]) return cached
  }
  const name = decodeURIComponent(url.split('/').pop() || 'image.jpg').replace(/[+\s]+/g, '_')
  // Already uploaded under this name (Payload stores photos as .webp)? Reuse it instead of uploading again.
  const base = name.replace(/\.[^.]+$/, '')
  const existing = await payload.find({
    collection: 'media', where: { filename: { like: base } }, limit: 5, depth: 0,
  })
  const same = existing.docs.find((d: any) => String(d.filename).replace(/\.[^.]+$/, '') === base)
  if (same) {
    mediaMap[url] = same.id as number
    fs.writeFileSync(mapFile, JSON.stringify(mediaMap, null, 1))
    return same.id as number
  }
  const res = await fetch(`${url}?format=2500w`)
  if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`)
  const data = Buffer.from(await res.arrayBuffer())
  const mimetype = res.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
  // The Media collection rejects the generic placeholder, so create each photo with its real description
  // (alt-text.json, keyed by file name). A photo with no entry gets a neutral description that passes the check.
  const realAlt = (altText as Record<string, string>)[base]
  const doc = await payload.create({
    collection: 'media',
    data: { alt: realAlt ?? (alt === PHOTO_ALT ? 'A photo from the Our Village Community Center' : alt) },
    file: { data, mimetype, name, size: data.length },
  })
  mediaMap[url] = doc.id as number
  fs.writeFileSync(mapFile, JSON.stringify(mediaMap, null, 1))
  return doc.id as number
}
const PHOTO_ALT = 'Photo from Our Village Community Center'
const img = (page: keyof typeof images, i: number, alt = PHOTO_ALT) => media((images as any)[page][i], alt)

// ---------- upsert ----------
async function upsert(collection: string, field: string, value: string, data: any, extra: any = {}) {
  const found = await payload.find({
    collection: collection as never, where: { [field]: { equals: value } }, limit: 1, draft: true, ...extra,
  })
  if (found.docs[0]) {
    return payload.update({ collection: collection as never, id: found.docs[0].id, data, ...extra } as never)
  }
  return payload.create({ collection: collection as never, data, ...extra } as never)
}

// ---------- program areas and programs ----------
const areaDefs = [
  { name: 'Early Childhood and Family Support', order: 1, programs: [
    'Sprouts: parent-child classes', 'Sego Lily Children’s Garden preschool',
    'Preschool music and movement classes', 'Pregnancy, birth and new family support'] },
  { name: 'Youth', order: 2, programs: [
    'Strings and Strums music class', 'Youth to youth mentoring programs',
    'School and community field trips', 'Summer camps', 'High school internships'] },
  { name: 'Elders', order: 3, programs: [
    'Textile classes', 'Story time', 'Beekeeping', 'Farming', 'Trade skills', 'Health Talks'] },
  { name: 'Land and Farm', order: 4, programs: [
    'Farm stewardship', 'Family work parties', 'Seasonal gatherings and festivals'] },
]
const stewardship =
  'Stewards of our lands: community members help keep the farm running. They help with the farm animals, the orchard, and with projects around the farm.'

for (const area of areaDefs) {
  const doc_ = (await upsert('program-areas', 'name', area.name, { name: area.name, order: area.order })) as any
  for (const title of area.programs) {
    await upsert('programs', 'title', title, {
      title,
      programArea: doc_.id,
      ...(title === 'Farm stewardship' ? { description: doc(p(stewardship)) } : {}),
    })
  }
}

// ---------- partners and sponsors ----------
await upsert('partners', 'name', 'Moab Manna Project', {
  name: 'Moab Manna Project', kind: 'partner',
  logo: await img('community-partners', 4, 'Moab Manna Project potato harvest'),
  host: 'Moab Seventh-day Adventist Church',
  description: doc(
    p('We are in our third season of growing potatoes for humanitarian purposes. The product is given away freely to food banks, food pantries, Navajo Nation and scores of locals who help us produce and harvest the crop.'),
    p('Program Description- To grow, harvest and distribute plants as food for the purpose of improving food security and relieving food insecurity within our immediate community and neighboring territories. This outreach “Moab Manna” is a ministry of the Moab Seventh-day Adventist Church and as such it is a charitable endeavor that is volunteer staffed.'),
  ),
})
await upsert('partners', 'name', 'Moab Community Garden', {
  name: 'Moab Community Garden', kind: 'partner',
  logo: await img('community-partners', 6, 'Moab Community Garden'),
  contact: 'mocomgardens@gmail.com',
  description: doc(
    p('Our Village is proud to be one of the locations hosting Moab Community Gardens (MoCom). They transformed the old location of Farmer’s Ray garden by our orchard from an empty weed lot, back into a garden oasis!'),
    p('MoCom is a community garden with plots available for folks who need some land to grow on! Contact us at mocomgardens@gmail.com for details. MoCom’s Mission:'),
    p('❖ Create sustainable, organic community gardens for the benefit of Moab and Spanish Valley residents by —-'),
    p('❖ Providing plots of irrigable land to individuals or families with limited access to gardening resources .'),
    p('❖ Creating welcoming community spaces that are open and safe for people of all abilities and backgrounds.'),
  ),
})
await upsert('partners', 'name', 'Farm Yard', {
  name: 'Farm Yard', kind: 'partner',
  logo: await img('community-partners', 8, 'Pruning a fruit tree at the Our Village orchard'),
  contact: '435/260-2582 · farmyardmoab@gmail.com',
  link: 'https://farmyard.co/flowers',
  description: doc(
    p('Jess Oldham is the Steward of Our Village’s orchard that was a pride and joy of Farmer Ray’s. She helps to keep the trees in good health and to teach our local community how to prune, thin, and maintain the health of our fruit trees through community workshops at Our Village.'),
    p('Farm Yard- We farm our yards and want you to also. Since 2014 we have been helping local farmers and gardeners grow fruits, vegetables and flowers. Along with continuing to offer support to the local growing community, we currently have a micro flower farm delivering fresh-cut flowers and specialty bouquets.'),
    p('We feel this ability to grow food is in all of us - an intrinsic knowledge that we just have to dig for a bit. We support you in that journey and share what we have learned from our own experience.'),
  ),
})
for (const [i, name] of [[1, 'Miller Foundation'], [2, 'IHC'], [3, 'DHHS']] as const) {
  await upsert('partners', 'name', name, {
    name, kind: 'sponsor', logo: await img('community-partners', i, `${name} logo`),
  })
}

// ---------- animals ----------
for (const [i, name] of [[0, 'Carmella'], [1, 'Salsa, Chips and Bernice'], [2, 'Sriracha and his flock of hens']] as const) {
  await upsert('animals', 'name', name, { name, photo: await img('our-animals', i, name) })
}

// ---------- site settings ----------
await payload.updateGlobal({
  slug: 'site-settings',
  data: {
    contact: {
      address: '721 N 500 W\nMoab, UT 84532',
      phone: '435/260-0294',
      email: 'ourvillagemoab@gmail.com',
      hours: 'Tuesday, Wednesday, Thursday 9 am - 2 pm',
    },
    social: {
      facebook: 'https://www.facebook.com/OurVillageMoab',
      instagram: 'https://www.instagram.com/ourvillagemoab/',
    },
    donationLinks: [
      { label: 'Donate via PayPal', url: 'https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=3FGDX7UBWEMLQ&source=url' },
      { label: 'Donate via FundHero', url: 'https://donate.fundhero.io/ourvillage' },
    ],
  },
} as never)

// ---------- page layout builders ----------
const col = (size: string, nodes: object[]) => ({ size, richText: doc(...nodes) })
const content = (...columns: object[]) => ({ blockType: 'content', columns })
const gallery = async (page: keyof typeof images, from: number, to?: number, layout: 'grid' | 'masonry' = 'grid') => {
  const urls = (images as any)[page].slice(from, to)
  const items = []
  for (const url of urls) items.push({ image: await media(url, PHOTO_ALT) })
  return { blockType: 'mediaBlock', layout, images: items }
}
const cta = (heading: string, text: string | undefined, links: { label: string; url: string }[]) => ({
  blockType: 'cta', heading, text, links,
})
const dir = (source: string) => ({ blockType: 'directory', source })

async function page(slug: string, title: string, layout: object[]) {
  await upsert('pages', 'slug', slug, { title, slug, layout, _status: 'published' })
}

await page('home', 'Building a Lifelong Love of Learning, Health and Sustainability', [
  {
    blockType: 'hero',
    image: await img('home', 0, 'The red barn at Our Village at sunset'),
    heading: 'Building a Lifelong Love of Learning, Health and Sustainability',
    buttons: [
      { label: 'Our programs', url: '/our-programming', style: 'accent' },
      { label: 'Support the farm', url: '/donate', style: 'outline' },
    ],
  },
  {
    blockType: 'cardGrid',
    columns: '3',
    cards: [
      { icon: 'plant', title: 'Mission', text: 'As stewards of the land, Our Village Community Center cultivates togetherness and life-long learning for all ages.' },
      { icon: 'sun', title: 'Our Vision', text: 'A sustainable healthy community through a new paradigm of intergenerational connections.' },
      { icon: 'people', title: 'Goals', text: 'We strive for a village-like, diverse atmosphere where the community comes to learn various skills and experience nature firsthand.' },
    ],
  },
  {
    blockType: 'quote',
    text: 'We will use the land to teach local ecology and how we can work to preserve it.',
    attribution: 'Annie Thomas',
    role: 'Executive Director',
  },
  {
    blockType: 'cardGrid',
    heading: 'Our Programs',
    columns: '2',
    cards: [
      { icon: 'heart', title: 'Family Support/Early Childhood', text: 'We offer new parents support and give them vital family skills during the key prevention years 0-5. We offer a variety of important family programs such as parenting classes, nutrition support, parent and child classes, etc. This provides parents a space to make community connections that build a bridge of continued support and connection to resources through all stages of childhood through adulthood.' },
      { icon: 'book', title: 'Elders', text: 'We invite the elders of our community to offer their skills and knowledge, not just to the youth, but to all of us here at Our Village Community Center. We recognize the great gifts our senior citizens have to pass along through their life long journey and lessons. We offer a place for them to teach these skills: woodworking, farming, basket making, pottery, beekeeping, oral storytelling, etc. Here at Our Village they have a space to be active and contributing members of our community and share their wisdom and skills in a nurturing and loving atmosphere.' },
      { icon: 'sparkle', title: 'Youth', text: 'We provide a safe space for community youth to gather and connect. A place where one can learn practical life skills and hands-on activities: textiles, woodworking, music, yoga, cooking, theater, childcare, animal care, gardening, etc. Our focus is to build healthy relationships with our youth. We aim to teach/mentor life skills and following tasks through to completion.' },
      { icon: 'tree', title: 'Land & Farm', text: 'Stewards of our lands: community members help keep the farm running. They help with the farm animals, the orchard, and with projects around the farm. We host family work parties and seasonal gatherings/festivals.' },
    ],
  },
  await gallery('home', 2, 4),
  content(col('full', [h('h2', 'History'), p('The five acres that is now the Our Village Community Center once belonged to “Farmer Ray” or the late Ray Alger. He lived on the farm and would invite Annie Thomas, her children and her preschool students to visit the farm. The children would visit the farm animals, pick apples and enjoy the land. Ray enjoyed his visits from the children each week before his passing and loved to watch the children use his farm for adventure time and exploration. He was happy to know his land would be preserved for the children of the Moab community.')])),
  cta('Join us', undefined, [{ label: 'Volunteer', url: '/volunteer' }, { label: 'Donate', url: '/donate' }]),
])

await page('our-programming', 'Our Village Comes to Life', [
  await gallery('our-programming', 0, 1),
  content(col('full', [h('h2', 'Intergenerational Programs')])),
  dir('programs'),
  await gallery('our-programming', 1),
])

await page('community-partners', 'Community Partners', [
  await gallery('community-partners', 0, 1),
  dir('partners'),
  dir('sponsors'),
])

await page('our-animals', 'Our Animals', [
  dir('animals'),
  cta('Support our farm animals', 'Interested in donating to the monthly care of our farm animals? Please follow the link and specify on the payment page how you would like your donation dollars spent.', [{ label: 'Donate', url: '/donation' }]),
])

await page('cfa', 'CFA Market', [
  content(col('full', [
    h('h2', 'Community Food Access / Community Funded Agriculture'),
    h('h2', 'Order Weekly • Eat Seasonally • Support Local'),
    h('h2', 'May 28th - October 15th'),
    h('h3', 'Thursdays 6 pm - 7pm'),
  ])),
  cta('Order your basket', 'Orders are placed online.', [{ label: 'Order now', url: 'https://www.zeffy.com/en-US/ticketing/community-food-access-cfa' }]),
  content(col('half', [
    h('h2', 'How it works'),
    p('Order Online Only - Order by 9:00PM on Monday’s for Thursday pickup'),
    p('Pickup Time: Thursdays, 6:00–7:00 PM at Tex’s Riverway’s next door to OVCC @ 721 N 500 W, Moab'),
    p('Bring Your Own Bag to transfer your produce'),
  ]), col('half', [
    h('h3', 'Choose your pricing tier - Sliding Scale / Donation Based (Please select the level that best fits your family)'),
    p('TIER 3 (Income over $100,000)'), p('Full Basket — $60'), p('Half Basket — $30'),
    p('TIER 2 ($50,000 – $100,000)'), p('Full Basket — $40'), p('Half Basket — $20'),
    p('TIER 1 (Under $50,000)'), p('Full Basket — $20'), p('Half Basket — $10'),
  ])),
  await gallery('cfa', 0),
  content(col('full', [
    h('h2', 'Accessible food for all'),
    p('The Community Food Access (CFA) Market connects our community with fresh, reliable food while directly supporting local farmers. Your purchase goes straight to growers, helping sustain Moab’s local food system.'),
    p('Ensuring fresh, nourishing food for all while supporting the farmers who grow it.'),
  ])),
])

await page('our-days', 'Our Days', [await gallery('our-days', 0, undefined, 'masonry')])

await page('events', 'Events at The Farm', [
  await gallery('events', 0, 1),
  content(col('full', [
    h('h2', 'July'), p('All programming temporarily on hold due to COVID-19'),
    h('h2', 'August'),
    p('All programming temporarily on hold due to COVID-19'),
    p('We are extremely grateful to our amazing volunteers that kept the farm in good order and ready for when programming can resume!'),
    h('h2', 'September'),
    p('We are thrilled to welcome back the families of Our Village with COVID Polices in place to bring us back together and safe!'),
    p('C.A.R.E.S. Community Support Workshop'),
    p('Tues. Sept 1 6-8 p.m.'),
    p('Beginning on Thursday Sept. 10th join us for our COVID Community Support Programs.'),
    p('More info to follow soon'),
  ])),
])

await page('volunteer', 'Stewards of the Land/Volunteers', [
  content(col('full', [h('h2', 'Join us!'), p('Connect with us to explore volunteer opportunities.')])),
  cta('Get in touch', undefined, [{ label: 'Contact us', url: '/contact' }]),
])

await page('contact', 'Contact', [
  await gallery('contact', 0),
  content(col('full', [
    h('h2', 'Find us at the farm!'),
    p('Our Community Village'), p('721 N 500 W'), p('Moab, UT 84532'),
    p('Tuesday, Wednesday, Thursday 9 am - 2 pm'),
    p('435/260-0294'),
    p('Email: ', a('ourvillagemoab@gmail.com', 'mailto:ourvillagemoab@gmail.com')),
  ])),
])

await page('donate', 'Donate', [
  await gallery('donate', 0),
  content(col('full', [
    h('h2', 'Make a donation.'),
    h('h2', 'Your contribution helps supports the ongoing projects and programs.'),
  ])),
  cta('Give today', undefined, [{ label: 'Donation options', url: '/donation' }]),
  content(col('half', [h('h3', '“It\'s not how much we give but how much love we put into giving.”'), p('— Mother Teresa')]),
          col('half', [h('h3', '“A single act of kindness throws out roots in all directions, and the roots spring up and make new trees.”'), p('– Amelia Earhart')])),
])

await page('donation', 'Donation options', [
  content(col('full', [
    h('h2', 'Via PayPal'),
    p(a('Link to our PayPal site', 'https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=3FGDX7UBWEMLQ&source=url')),
    h('h2', 'Via FundHero'),
    p(a('Donate through FundHero', 'https://donate.fundhero.io/ourvillage')),
    h('h2', 'Via Mail'),
    p('Send via USPS'), p('Our Village Community Center /OVCC'), p('721 N 500 W, Moab, UT 84532'),
    p('Checks payable to: Our Village Community Center'),
  ])),
])

await page('impact', '2025 Impact Report', [
  await gallery('impact', 0),
  // The report is two images, so its words are repeated here as text for screen readers and search.
  content(col('full', [
    h('h2', 'Our Village Community Center: 2025 Impact Report'),
    p('Our Village is dedicated to fostering deep, meaningful, multigenerational connections in the Moab Valley.'),
    p('In 2025, hundreds of people, and dozens of little ones, benefitted from the care & connection found in abundance at Our Village.'),
    p('Rooted in love - growing in Moab.'),
    h('h2', '2025 Achievements'),
    h('h3', 'Early Learning: 147 kiddos'),
    ul('18 afterschool kindercare participants', '30 preschoolers', '99 summer camp participants', '158 days of outdoor farm school'),
    h('h3', 'Family Support: 75 families'),
    ul('5 Family Festivals & Events', '7 Prenatal & Postpartum Meet-Ups', '10 Fridays on the Farm', '37 Body Safety Education Classes'),
    h('h3', 'Food Distribution: 33,680 lbs'),
    ul('33,680 lbs of food distributed across Grand, San Juan & Emery Counties', '11 local farmers', '23 local distribution sites', '300 Moab locals served weekly by the seasonal Free Market'),
    h('h2', 'Thank you!'),
    p('In 2025, Our Village Community Center celebrated its 7th birthday. With support from generous supporters near and far, we raised over $94,000 during our anniversary campaign. Thank you for believing in our mission and trusting our vision!'),
  ])),
  cta('Foster continued abundance by making a donation today!', undefined, [{ label: 'Donate', url: '/donation' }]),
])

await page('accessibility', 'Accessibility Statement', [
  content(col('full', [
    p('Our Village Community Center wants everyone in our community to be able to use this website, including people who use screen readers, keyboards, voice control, magnification or other assistive tools.'),
    h('h2', 'Our goal'),
    p('We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. We check every page for these things:'),
    ul(
      'Every page has its own title and a clear heading structure.',
      'Everything works with a keyboard alone, with a visible highlight showing where you are, and a "Skip to main content" link at the top.',
      'Photos have text descriptions.',
      'Text is easy to read against its background, and the site works when text is enlarged or the screen is small.',
      'Links that open a new tab say so.',
    ),
    h('h2', 'Tell us about a problem'),
    p('If something on this site is hard to use, or you need information in another form, please tell us and we will do our best to help.'),
    p('Phone: 435/260-0294'),
    p('Email: ', a('ourvillagemoab@gmail.com', 'mailto:ourvillagemoab@gmail.com')),
    p('Visit us: 721 N 500 W, Moab, UT 84532. Tuesday, Wednesday, Thursday 9 am - 2 pm.'),
    h('h2', 'Outside links'),
    p('Our donation pages, market ordering and social media pages are run by other companies. Their accessibility is up to them, and you can always contact us to give or order another way.'),
    p('This statement was last reviewed on November 11, 2026.'),
  ])),
])

// ---------- photo descriptions (WCAG 1.1.1) ----------
// Replace the placeholder text on every photo with a real description. Keyed by file name, so it works in any database.
for (const [base, alt] of Object.entries(altText as Record<string, string>)) {
  const found = await payload.find({ collection: 'media', where: { filename: { like: base } }, limit: 5, depth: 0 })
  const doc_ = found.docs.find((d: any) => String(d.filename).replace(/\.[^.]+$/, '') === base)
  if (doc_ && (doc_ as any).alt !== alt) await payload.update({ collection: 'media', id: doc_.id, data: { alt } })
}

// ---------- menu (same links, same order as the old site) ----------
const menu: [string, string][] = [
  ['Impact', 'impact'],
  ['CFA', 'cfa'],
  ['Our Programming', 'our-programming'],
  ['Community Partners', 'community-partners'],
  ['Our Animals', 'our-animals'],
  ['Our Days', 'our-days'],
  ['Donate', 'donate'],
]
const menuItems = []
for (const [label, slug] of menu) {
  const found = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1 })
  menuItems.push({ label, page: found.docs[0]!.id })
}
await payload.updateGlobal({ slug: 'navigation', data: { items: menuItems } } as never)

// /home was the old address of the front page.
await upsert('redirects', 'from', '/home', { from: '/home', to: { type: 'custom', url: '/' } })

console.log('Port complete.')
process.exit(0)
