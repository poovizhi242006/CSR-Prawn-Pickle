// Site-wide content. Values in [BRACKETS] are placeholders until CSR supplies real details.

export const BRAND = {
  name: 'CSR Prawn Pickle',
  shortName: 'CSR',
  tagline: 'From coastal flavours to your dining table.',
  /** Homepage intro under the headline. A suggested line: CSR to approve or replace. */
  intro: 'Fiery, golden and impossible to forget: every spoonful brings the taste of the coast to your plate.',
} as const

export type NavLink = { label: string; to: string }

/**
 * Customer accounts (Sign in, Register, Profile, account menu). Off: with WhatsApp-only ordering nobody needs
 * to sign in. Checkout details and the orders sent are kept on the customer's own device (DEVICE_ID), and the
 * theme choice sits in the navbar. The account code is kept: set this to true to bring it back.
 */
export const ACCOUNTS = false

/** Key for details and orders saved on this device while ACCOUNTS is off. */
export const DEVICE_ID = 'this-device'

export const NAV_LINKS: NavLink[] = [
  { label: 'Collection', to: '/#collection' },
  { label: 'Flavour Compass', to: '/flavour-compass' },
  { label: 'Pairings', to: '/pairings' },
  { label: 'Behind the Flavour', to: '/ingredients' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'Contact', to: '/contact' },
]

export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Collection', to: '/#collection' },
      { label: 'Flavour Compass', to: '/flavour-compass' },
      { label: 'Food Pairings', to: '/pairings' },
      { label: 'Behind the Flavour', to: '/ingredients' },
      { label: 'Our Story', to: '/our-story' },
    ],
  },
  {
    title: ACCOUNTS ? 'Account' : 'Orders',
    links: [
      ...(ACCOUNTS
        ? [
            { label: 'Sign in', to: '/sign-in' },
            { label: 'Create account', to: '/register' },
            { label: 'My profile', to: '/profile' },
          ]
        : [
            { label: 'My orders', to: '/orders' },
            { label: 'Delivery & settings', to: '/settings' },
          ]),
      { label: 'Cart', to: '/cart' },
      { label: 'Contact us', to: '/contact' },
    ],
  },
]

/**
 * WhatsApp number that receives orders: digits only, with country code and no "+" or spaces,
 * e.g. '919876543210'. Empty until CSR supplies it.
 */
export const WHATSAPP_NUMBER = '918125236120'

/**
 * Ordering on the website itself (Place Order, Cash on Delivery / online payment, live order tracking and
 * notifications). CSR takes orders through WhatsApp only, so this is off: checkout sends the order on WhatsApp.
 * The direct-order code is kept: set this to true to bring it back.
 */
export const DIRECT_ORDERS = false

/**
 * Delivery charge in rupees added to direct orders, e.g. 60. null until CSR decides it:
 * orders then show "Delivery: confirmed by CSR" and the total is an estimate.
 */
export const DELIVERY_CHARGE: number | null = null

export const CONTACT = {
  whatsapp: '+91 81252 36120',
  phone: '[PHONE NUMBER]',
  email: '[EMAIL ADDRESS]',
  address: '[ADDRESS]',
  hours: '[BUSINESS HOURS]',
} as const

/** True while a site value is still a [BRACKETED] placeholder. */
export const isPlaceholder = (value: string) => /^\[.*\]$/.test(value.trim())

export const SOCIALS: { label: string; short: string; href: string }[] = [
  { label: 'Instagram (placeholder)', short: 'IG', href: '#' },
  { label: 'Facebook (placeholder)', short: 'FB', href: '#' },
  { label: 'YouTube (placeholder)', short: 'YT', href: '#' },
]
