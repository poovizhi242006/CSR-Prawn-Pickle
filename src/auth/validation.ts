export const MIN_PASSWORD = 6 // Firebase Authentication's minimum

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPassword = (v: string) => v.length >= MIN_PASSWORD
export const isName = (v: string) => v.trim().length >= 2

/** Where to go after signing in: back to the page that asked for it, or home. Only same-site paths are allowed. */
export function returnPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
}
