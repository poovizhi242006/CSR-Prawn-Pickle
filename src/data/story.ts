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
    title: 'Where the flavour begins.',
    text: 'Every great flavour has a beginning, and ours starts by the sea. Inspired by the richness of coastal life and the goodness of fresh prawns, our journey begins with a love for unforgettable seafood flavours.',
    image: '/story/coast.webp',
    imageLabel: 'Story photo · the coast',
    illustrative: true,
  },
  {
    n: '02',
    kicker: 'The kitchen',
    title: 'Where the magic happens.',
    text: 'This is where the real magic begins! Juicy prawns meet bold spices, rich masala and a burst of coastal flavour. Every ingredient adds its own character, creating a taste that makes you come back for more.',
    image: '/products/chilli-prawn-pickle.webp',
    imageLabel: 'Story photo · the kitchen',
    illustrative: true,
  },
  {
    n: '03',
    kicker: 'The jar',
    title: 'A little jar, a lot of flavour.',
    text: 'All that delicious goodness comes together in one jar. Rich in flavour and full of character, every spoonful brings you closer to the taste of the coast. Something special is always waiting to be opened!',
    image: heroSpoon,
    imageLabel: 'Story photo · the jar',
    illustrative: true,
  },
  {
    n: '04',
    kicker: 'Your table',
    title: 'Where the story becomes yours.',
    text: 'From steaming hot rice to your favourite homemade meals, our prawn pickle makes every serving more exciting. Open the jar, take a spoonful and enjoy a little coastal magic right at your table!',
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
