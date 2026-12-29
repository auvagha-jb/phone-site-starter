import { site } from './site'
import type { Page, PageId } from './types'

/** Every page on the phone. The companies, people and numbers are invented, so replace them all. */
const list: Page[] = [
  {
    id: 'work',
    title: 'Work',
    icon: { glyph: 'work' },
    lead: 'I lead product design at Example Company, on an app for planning journeys.',
    body: [
      {
        type: 'entries',
        items: [
          {
            title: 'Lead product designer',
            meta: 'Example Company · 2023 to present',
            text: 'Say what you do there in a sentence or two, with the newest role first.',
          },
          { title: 'Product designer', meta: 'Example Studio · 2020 to 2023', text: 'One or two sentences each is plenty.' },
        ],
      },
      {
        type: 'list',
        items: [
          'Use a list for results. Start each line with what changed, then say by how much.',
          'Keep it to three or four lines, so it reads in one look.',
          'Put anything longer on a page of its own.',
        ],
      },
    ],
  },
  {
    id: 'projects',
    title: 'Projects',
    icon: { glyph: 'projects' },
    lead: 'Small things, made for fun.',
    body: [
      {
        type: 'entries',
        items: [
          { title: 'Tide clock', meta: '2024', text: 'A clock that shows high and low water in place of hours.' },
          { title: 'Paper maps', meta: '2022', text: 'Walking maps that fold to fit a coat pocket.' },
        ],
      },
    ],
  },

  // About me
  {
    id: 'about',
    title: 'About',
    icon: { glyph: 'person' },
    lead: `I am ${site.name}, a product designer. I like problems that look boring until you watch someone struggle with them.`,
    body: [
      { type: 'text', text: 'Say how you work and what you care about, in your own voice.' },
      { type: 'text', text: 'This page is in the dock, so it is one tap away from every other page.' },
    ],
  },
  {
    id: 'skills',
    title: 'Skills',
    icon: { glyph: 'skills' },
    body: [
      {
        type: 'terms',
        items: [
          { term: 'Design', text: 'Interaction design, prototyping, design systems' },
          { term: 'Research', text: 'Interviews, usability tests, diary studies' },
          { term: 'Code', text: 'HTML, CSS, TypeScript, React' },
        ],
      },
    ],
  },
  {
    id: 'education',
    title: 'Education',
    icon: { glyph: 'education' },
    body: [
      {
        type: 'entries',
        items: [
          { title: 'Example University', meta: '2016 to 2020', text: 'Bachelor of Design.' },
          { title: 'Example College', meta: '2014 to 2016', text: 'Diploma in Graphic Arts.' },
        ],
      },
    ],
  },
]

export const pages = Object.fromEntries(list.map((page) => [page.id, page])) as Record<PageId, Page>

export const pageIds = list.map((page) => page.id)

export function isPageId(value: string | undefined): value is PageId {
  return value !== undefined && Object.hasOwn(pages, value)
}

/** Addresses of pages you have removed, and the page to open in their place. Without one, an old address opens home. */
export const movedPages = new Map<string, PageId>([
  // ['old-address', 'about'],
])
