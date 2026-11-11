import type { Block } from 'payload'

export const Quote: Block = {
  slug: 'quote',
  labels: { singular: 'Quote', plural: 'Quotes' },
  interfaceName: 'QuoteBlock',
  fields: [
    {
      name: 'text',
      type: 'textarea',
      required: true,
      admin: { description: 'The words only. Quotation marks are added for you.' },
    },
    { name: 'attribution', type: 'text', admin: { description: 'Who said it.' } },
    { name: 'role', type: 'text', admin: { description: 'Their role or title (optional).' } },
  ],
}
