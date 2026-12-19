import './profile.css'

export function Toast({ text }: { text: string }) {
  if (!text) return null
  return (
    <div className="pf-toast" role="status">
      <span className="tick">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#feeee1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 12 5 5 9-10" />
        </svg>
      </span>
      <span className="text-sm font-semibold">{text}</span>
    </div>
  )
}
