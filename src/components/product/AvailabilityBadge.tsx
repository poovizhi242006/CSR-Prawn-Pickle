import { AVAILABILITY_LABEL, type Availability } from '../../data/products'

const dot: Record<Availability, string> = {
  'in-stock': 'bg-[#6fbf73]',
  limited: 'bg-[#e0a040]',
  'out-of-stock': 'bg-mute',
}

export function AvailabilityBadge({ value, className = '' }: { value: Availability; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-ink/75 px-3 py-1.5 text-[11px] tracking-wider text-soft uppercase ${className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot[value]}`} />
      {AVAILABILITY_LABEL[value]}
    </span>
  )
}
