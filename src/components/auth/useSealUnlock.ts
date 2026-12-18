import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { ButtonState } from './AuthButtons'

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/** Runs the success sequence: tick on the button → Seal Unlock → go to the next page. */
export function useSealUnlock() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [button, setButton] = useState<ButtonState>('idle')
  const [unlocking, setUnlocking] = useState(false)
  /** True from the moment a sign-in starts, so pages don't redirect mid-animation. */
  const [busy, setBusy] = useState(false)

  const unlock = useCallback(
    async (to: string) => {
      setButton('success')
      await wait(reduce ? 250 : 650)
      setUnlocking(true)
      await wait(reduce ? 100 : 1150)
      navigate(to, { replace: true })
    },
    [navigate, reduce],
  )

  return { button, setButton, unlocking, unlock, busy, setBusy }
}

/** Gently shakes the card after a failed attempt. */
export function shake(form: HTMLFormElement | null) {
  if (!form || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  form.classList.remove('auth-shake')
  void form.offsetWidth
  form.classList.add('auth-shake')
}
