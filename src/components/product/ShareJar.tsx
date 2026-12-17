import { useState } from 'react'
import type { Product } from '../../data/products'

/** "Share a Jar": native share sheet on phones, WhatsApp + copy link elsewhere. */
export function ShareJar({ product }: { product: Product }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const text = `Take a look at ${product.name} from CSR Prawn Pickle`
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  const share = async () => {
    try {
      await navigator.share({ title: product.name, text, url })
    } catch {
      // The visitor closed the share sheet: nothing to do.
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const pill =
    'inline-flex h-11 items-center gap-2.5 rounded-full border border-line px-5 text-sm font-semibold transition-colors duration-300 hover:border-crimson-hi'

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="mr-1 text-xs font-semibold tracking-[3px] text-soft uppercase">Share a jar</span>
      {canShare && (
        <button type="button" onClick={share} className={pill}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />
          </svg>
          Share
        </button>
      )}
      <a
        className={pill}
        href={`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4V5z" />
        </svg>
        Send on WhatsApp
      </a>
      <button type="button" onClick={copy} className={pill} aria-live="polite">
        {copied ? 'Link copied ✓' : 'Copy link'}
      </button>
    </div>
  )
}
