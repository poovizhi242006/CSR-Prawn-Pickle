// Our Story page content.
// Everything in [BRACKETS] is a placeholder until CSR supplies its real story, in its own words.
// Photos marked `illustrative` are stand-ins until CSR supplies its own photography.

import heroSpoon from '../assets/hero-spoon.webp'

export type StoryChapter = {
  n: string
  kicker: string
  title: string
  text: string
  image?: string
  imageLabel: string
  illustrative?: boolean
}

export const STORY_INTRO = '[A two-line introduction to CSR Prawn Pickle, in the business’s own words.]'

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    n: '01',
    kicker: 'The coast',
    title: 'Where it begins',
    text: '[Where CSR’s prawns and seafood come from, and how the brand began. Two or three sentences, supplied by CSR.]',
    image: '/story/coast.webp',
    imageLabel: 'Story photo · the coast',
    illustrative: true,
  },
  {
    n: '02',
    kicker: 'The kitchen',
    title: 'How every batch is made',
    text: '[CSR’s real preparation approach: how the pickle is made, in a few sentences, supplied by CSR.]',
    image: '/products/chilli-prawn-pickle.webp',
    imageLabel: 'Story photo · the kitchen',
    illustrative: true,
  },
  {
    n: '03',
    kicker: 'The jar',
    title: 'Sealed with care',
    text: '[How the pickle is packed and what goes into every jar, supplied by CSR.]',
    image: heroSpoon,
    imageLabel: 'Story photo · the jar',
    illustrative: true,
  },
  {
    n: '04',
    kicker: 'Your table',
    title: 'Where the story ends, deliciously',
    text: '[How CSR wants customers to enjoy its pickles at home, supplied by CSR.]',
    image: '/products/prawn-pickle.webp',
    imageLabel: 'Story photo · the table',
    illustrative: true,
  },
]

export const FOUNDER_NOTE = {
  quote: '[A short note from the founder, in their own words.]',
  name: '[FOUNDER NAME]',
  role: '[ROLE], CSR Prawn Pickle',
}

/** Neutral headings only; the promises themselves come from CSR. */
export const STORY_VALUES = [
  { title: 'Our ingredients', text: '[What CSR uses, and why, supplied by CSR.]' },
  { title: 'Our method', text: '[How CSR prepares its pickles, supplied by CSR.]' },
  { title: 'Our promise', text: '[What customers can always expect from CSR, supplied by CSR.]' },
]
