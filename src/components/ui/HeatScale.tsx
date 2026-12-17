export const HEAT_MAX = 5

/** The five-bar CSR Heat Scale. */
export function HeatScale({ level, className = '' }: { level: number; className?: string }) {
  const value = Math.max(0, Math.min(HEAT_MAX, Math.round(level)))
  return (
    <span role="img" aria-label={`Heat ${value} of ${HEAT_MAX}`} className={`inline-flex gap-1 ${className}`}>
      {Array.from({ length: HEAT_MAX }, (_, i) => (
        <span key={i} className={`h-1.5 w-4 rounded-full ${i < value ? 'bg-crimson-hi' : 'bg-[#3a3a3a]'}`} />
      ))}
    </span>
  )
}
