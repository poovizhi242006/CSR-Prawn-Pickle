const STEPS = ['Cart', 'Delivery details', 'Review', 'WhatsApp'] as const

/** Cart → Delivery details → Review → WhatsApp. `current` is the 0-based step the customer is on. */
export function CheckoutSteps({ current }: { current: 0 | 1 | 2 | 3 }) {
  return (
    <nav aria-label="Order progress" className="mb-10 sm:mb-12">
      <ol className="grid grid-cols-4">
        {STEPS.map((label, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'next'
          return (
            <li key={label} className="relative flex flex-col items-center gap-2.5 text-center" aria-current={state === 'current' ? 'step' : undefined}>
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-[17px] right-1/2 left-[-50%] h-px transition-colors duration-500 ${i <= current ? 'bg-crimson-hi' : 'bg-line-2'}`}
                />
              )}
              <span
                className={`relative z-10 flex h-[34px] w-[34px] items-center justify-center rounded-full border text-[13px] font-bold transition-colors duration-500 ${
                  state === 'done'
                    ? 'border-crimson-hi bg-crimson-hi text-[#feeee1]'
                    : state === 'current'
                      ? 'border-crimson-hi bg-ink text-blush shadow-[0_0_0_4px_rgba(181,18,27,0.14)]'
                      : 'border-line-2 bg-ink text-mute'
                }`}
              >
                {state === 'done' ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className={`text-[11px] font-semibold tracking-[1px] uppercase sm:text-xs sm:tracking-[1.5px] ${state === 'next' ? 'text-mute' : 'text-white'}`}>
                {label}
                {state === 'done' && <span className="sr-only"> (done)</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
