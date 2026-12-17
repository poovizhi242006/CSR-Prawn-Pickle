// The five levels of the CSR Heat Scale.

export const HEAT_LEVELS = [
  { level: 1, name: 'Gentle', description: 'A soft warmth. All flavour, very little fire.' },
  { level: 2, name: 'Warm', description: 'A noticeable glow that builds slowly.' },
  { level: 3, name: 'Bold', description: 'Confident heat that stays balanced with the spices.' },
  { level: 4, name: 'Fiery', description: 'Serious heat for people who love spice.' },
  { level: 5, name: 'Blazing', description: 'Our hottest level. Proceed with rice nearby.' },
] as const

export type HeatLevel = (typeof HEAT_LEVELS)[number]['level']

export const heatName = (level: number) => HEAT_LEVELS.find((h) => h.level === level)?.name ?? ''
