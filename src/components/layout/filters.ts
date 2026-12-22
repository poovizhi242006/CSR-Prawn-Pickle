import type { MouseEvent } from 'react'

export const FILTERS_EVENT = 'csr:filters'

/** Opens the filter pop-up (FilterPopup, mounted in the layout) from any button; it grows out of that button. */
export function openFilters(e?: MouseEvent<HTMLElement>) {
  const r = e?.currentTarget.getBoundingClientRect()
  const detail = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 }
  window.dispatchEvent(new CustomEvent(FILTERS_EVENT, { detail }))
}
