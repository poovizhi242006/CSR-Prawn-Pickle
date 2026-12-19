import { MAX_QTY } from './cartStore'

type Props = { value: number; onChange: (n: number) => void; label: string; size?: 'md' | 'sm' }

/** − 2 + quantity control. */
export function QtyStepper({ value, onChange, label, size = 'md' }: Props) {
  const h = size === 'md' ? 'h-14' : 'h-10'
  const w = size === 'md' ? 'w-12' : 'w-9'
  const btn = `${w} ${h} fx fx-icon flex items-center justify-center rounded-full border border-transparent text-lg text-soft disabled:opacity-30 disabled:hover:text-soft`
  return (
    <div role="group" aria-label={label} className={`inline-flex items-center rounded-full border border-line bg-charcoal ${h}`}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        −
      </button>
      <output aria-live="polite" className="min-w-7 text-center font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Increase quantity">
        +
      </button>
    </div>
  )
}
