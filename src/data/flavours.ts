// Flavour directions used by the Flavour Compass and the collection filters.

export const FLAVOURS = [
  { id: 'spicy', label: 'Extra spicy', description: 'For those who want serious heat in every bite.' },
  { id: 'coastal', label: 'Traditional coastal', description: 'For a classic, home-style coastal taste.' },
  { id: 'aromatic', label: 'Rich & aromatic', description: 'For deep, layered spice and a fragrant finish.' },
  { id: 'mild', label: 'Mild', description: 'For gentle flavour that lets the prawn lead.' },
  { id: 'garlic', label: 'Garlic-rich', description: 'For anyone who believes there is no such thing as too much garlic.' },
] as const

export type FlavourId = (typeof FLAVOURS)[number]['id']

export const flavourLabel = (id: FlavourId) => FLAVOURS.find((f) => f.id === id)?.label ?? id
