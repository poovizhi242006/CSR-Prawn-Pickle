import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { lookupPin, matchState, STATES, type PinPlace } from '../../orders/pincode'
import { Field } from './FormField'
import { inputClass as input } from './inputClass'

export type Place = { city: string; state: string; pincode: string }
type Errors = Partial<Record<keyof Place, string>>
type Status = 'idle' | 'loading' | 'found' | 'missing' | 'offline'

const Chevron = ({ up = false }: { up?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform duration-200 ${up ? 'rotate-180' : ''}`}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

/**
 * PIN code, Area / City and State, like a delivery app: typing a 6-digit PIN looks it up with India Post and fills
 * in the state and district, and the Area / City box then offers the areas under that PIN as a dropdown.
 * Everything can still be typed by hand (and is, if the lookup service cannot be reached).
 */
export function PlaceFields({ value, errors, onChange, className = 'grid gap-6 sm:grid-cols-3' }: { value: Place; errors: Errors; onChange: (patch: Partial<Place>) => void; className?: string }) {
  // The last lookup's answer, for the PIN it was for. Status and areas are worked out from it during render.
  const [result, setResult] = useState<{ pin: string; status: 'found' | 'missing' | 'offline'; place: PinPlace | null } | null>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const latest = useRef(value)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    latest.current = value
    onChangeRef.current = onChange
  })
  const autoCity = useRef('')
  const listId = useId()

  const pin = value.pincode.trim()
  const fullPin = /^\d{6}$/.test(pin)
  const current = fullPin && result?.pin === pin ? result : null
  const status: Status = !fullPin ? 'idle' : current ? current.status : 'loading'
  const place = current?.place ?? null

  // Look the PIN up once it has 6 digits. A saved PIN only loads the area list; it does not overwrite anything.
  const first = useRef(true)
  useEffect(() => {
    const prefilled = first.current
    first.current = false
    if (!/^\d{6}$/.test(pin)) return
    const ctl = new AbortController()
    lookupPin(pin, ctl.signal)
      .then((found) => {
        setResult({ pin, status: found ? 'found' : 'missing', place: found })
        if (!found) return
        const now = latest.current
        const patch: Partial<Place> = {}
        if (!prefilled || !now.state.trim()) patch.state = found.state
        if (!now.city.trim() || now.city === autoCity.current || (!prefilled && !cityFits(now.city, found))) {
          patch.city = found.district
          autoCity.current = found.district
        }
        if (Object.keys(patch).length) onChangeRef.current(patch)
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== 'AbortError') setResult({ pin, status: 'offline', place: null })
      })
    return () => ctl.abort()
  }, [pin])

  const options = place ? [place.district, ...place.areas.map((a) => `${a}, ${place.district}`)] : []
  const q = value.city.trim().toLowerCase()
  const shown = !q || options.some((o) => o.toLowerCase() === q) ? options : options.filter((o) => o.toLowerCase().includes(q))

  const choose = (city: string) => {
    onChange({ city })
    autoCity.current = ''
    setOpen(false)
    setActive(-1)
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!shown.length) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % shown.length : (i <= 0 ? shown.length : i) - 1))
    } else if (e.key === 'Enter' && open && active >= 0) {
      e.preventDefault()
      choose(shown[active])
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
    }
  }

  const pinHint =
    status === 'loading'
      ? 'Finding your area…'
      : status === 'found' && place
        ? `✓ ${place.district}, ${place.state}. Choose your area from the list.`
        : status === 'missing'
          ? 'We couldn’t find this PIN. Please check it, or fill in the area and state.'
          : status === 'offline'
            ? 'Couldn’t look this PIN up right now. Please fill in the area and state.'
            : 'Fills in your area and state.'

  const state = value.state.trim()
  const known = !state || (STATES as readonly string[]).includes(state)

  return (
    <div className={className}>
      <Field label="PIN code" error={errors.pincode} hint={pinHint}>
        {(id, db) => (
          <input
            id={id}
            aria-describedby={db}
            aria-invalid={!!errors.pincode}
            className={input(errors.pincode)}
            inputMode="numeric"
            maxLength={6}
            autoComplete="postal-code"
            placeholder="6 digits"
            value={value.pincode}
            onChange={(e) => onChange({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
          />
        )}
      </Field>

      <Field label="Area / City" error={errors.city}>
        {(id, db) => (
          <div className="relative">
            <input
              id={id}
              aria-describedby={db}
              aria-invalid={!!errors.city}
              className={`${input(errors.city)} ${options.length ? 'pr-12' : ''}`}
              autoComplete="address-level2"
              role="combobox"
              aria-expanded={open && shown.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
              value={value.city}
              onChange={(e) => {
                onChange({ city: e.target.value })
                autoCity.current = ''
                setOpen(true)
                setActive(-1)
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              onKeyDown={onKey}
            />
            {options.length > 0 && (
              <button
                type="button"
                tabIndex={-1}
                aria-label="Show areas"
                onMouseDown={(e) => {
                  e.preventDefault()
                  setOpen((o) => !o)
                  document.getElementById(id)?.focus()
                }}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-soft hover:text-white"
              >
                <Chevron up={open} />
              </button>
            )}
            {open && shown.length > 0 && (
              <ul id={listId} role="listbox" className="place-list absolute top-[calc(100%+8px)] right-0 left-0 z-30 max-h-64 overflow-auto rounded-2xl border border-line bg-charcoal p-1.5">
                {shown.map((o, i) => (
                  <li
                    key={o}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={o === value.city}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      choose(o)
                    }}
                    onMouseEnter={() => setActive(i)}
                    className={`cursor-pointer rounded-xl px-4 py-2.5 text-sm transition-colors ${i === active ? 'bg-deep text-blush' : ''} ${o === value.city ? 'font-semibold' : ''}`}
                  >
                    {o}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Field>

      <Field label="State" error={errors.state}>
        {(id, db) => (
          <div className="relative">
            <select
              id={id}
              aria-describedby={db}
              aria-invalid={!!errors.state}
              className={`${input(errors.state)} cursor-pointer appearance-none pr-12 ${state ? '' : 'text-mute'}`}
              autoComplete="address-level1"
              value={known ? state : matchState(state)}
              onChange={(e) => onChange({ state: e.target.value })}
            >
              <option value="" disabled>
                Select state
              </option>
              {!known && !(STATES as readonly string[]).includes(matchState(state)) && <option value={matchState(state)}>{matchState(state)}</option>}
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-0 flex w-12 items-center justify-center text-soft">
              <Chevron />
            </span>
          </div>
        )}
      </Field>
    </div>
  )
}

/** Is the typed city already one of this PIN's places (district or an area)? Then a new lookup leaves it alone. */
function cityFits(city: string, p: PinPlace) {
  const c = city.trim().toLowerCase()
  return c === p.district.toLowerCase() || p.areas.some((a) => c.startsWith(a.toLowerCase()))
}
