import type { Block } from 'payload'

/** Shows entries from one collection (Programs, Partners, Sponsors or Animals) on a page. */
export const Directory: Block = {
  slug: 'directory',
  labels: { singular: 'List of Programs, Partners or Animals', plural: 'Lists' },
  interfaceName: 'DirectoryBlock',
  fields: [
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'programs',
      options: [
        { label: 'Programs (grouped by Program Area)', value: 'programs' },
        { label: 'Partners', value: 'partners' },
        { label: 'Sponsors (logos)', value: 'sponsors' },
        { label: 'Animals', value: 'animals' },
      ],
    },
  ],
}
