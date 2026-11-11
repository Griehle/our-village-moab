import type { Block } from 'payload'

export const iconOptions = [
  { label: 'None', value: 'none' },
  { label: 'Plant', value: 'plant' },
  { label: 'Leaf', value: 'leaf' },
  { label: 'Heart', value: 'heart' },
  { label: 'People', value: 'people' },
  { label: 'Sun', value: 'sun' },
  { label: 'Tree', value: 'tree' },
  { label: 'Apple', value: 'apple' },
  { label: 'Book', value: 'book' },
  { label: 'Sparkle', value: 'sparkle' },
] as const

/** A row of cards, each with an icon, a title and a short text. */
export const CardGrid: Block = {
  slug: 'cardGrid',
  labels: { singular: 'Cards', plural: 'Cards' },
  interfaceName: 'CardGridBlock',
  fields: [
    { name: 'heading', type: 'text', admin: { description: 'Optional heading above the cards.' } },
    { name: 'intro', type: 'textarea' },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: '2 across', value: '2' },
        { label: '3 across', value: '3' },
        { label: '4 across', value: '4' },
      ],
    },
    {
      name: 'cards',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'icon', type: 'select', defaultValue: 'none', options: [...iconOptions] },
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
  ],
}
