/** Fine coastal line art (waves and a prawn) drawn very faintly behind the profile. Decorative only. */

export function Waves({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 120" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M0 30c33 0 33-14 66-14s33 14 66 14 33-14 66-14 34 14 67 14 33-14 66-14 34 14 69 14" />
      <path d="M0 58c33 0 33-14 66-14s33 14 66 14 33-14 66-14 34 14 67 14 33-14 66-14 34 14 69 14" />
      <path d="M0 86c33 0 33-14 66-14s33 14 66 14 33-14 66-14 34 14 67 14 33-14 66-14 34 14 69 14" />
      <path d="M0 114c33 0 33-14 66-14s33 14 66 14 33-14 66-14 34 14 67 14 33-14 66-14 34 14 69 14" />
    </svg>
  )
}

export function PrawnLine({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 200" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* curled body, segment by segment */}
      <path d="M70 60c30-26 82-24 108 6 22 26 20 64-6 84-20 16-50 16-66 0" />
      <path d="M86 52c-4 14-2 28 6 38M112 46c-2 16 2 30 12 40M138 50c2 16 0 30-8 42M160 62c6 14 8 28 2 42M172 84c10 10 14 24 10 38M168 120c4 10 2 20-4 28" />
      {/* tail fan */}
      <path d="M106 150c-10 4-22 14-26 26 12-2 22-8 28-16M106 150c-2 10 0 24 8 34 6-10 6-22 2-32M106 150c8 4 20 4 30-2" />
      {/* head, eye and antennae */}
      <path d="M70 60c-14 6-24 18-26 32 14 2 30-4 40-16" />
      <circle cx="66" cy="70" r="2.6" />
      <path d="M46 84C24 70 10 46 8 18M50 78C36 54 34 28 44 6M48 92c-20 0-36 8-44 20" />
      {/* legs */}
      <path d="M96 96l-10 22M112 100l-6 24M128 102l-2 24M144 100l2 22" />
    </svg>
  )
}
