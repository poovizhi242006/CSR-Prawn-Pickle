// Helpers for live order alerts: browser notification permission, system notifications and a short chime.

/** Asks once whether the browser may show order alerts. Called from a click, as browsers require. */
export function askToNotify() {
  try {
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission()
  } catch {
    // Not supported: the in-page alert still appears.
  }
}

/** A system notification, used when the site is open in a background tab. */
export function systemNotify(title: string, body: string, tag: string, onClick: () => void) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const n = new Notification(title, { body, tag, icon: '/favicon.svg' })
    n.onclick = () => {
      window.focus()
      onClick()
      n.close()
    }
  } catch {
    // Some browsers only allow notifications from a service worker: the in-page alert is enough.
  }
}

let ctx: AudioContext | null = null

/** Two soft notes, like a food app's order chime. Silent if the browser blocks audio. */
export function chime() {
  try {
    ctx ??= new AudioContext()
    const now = ctx.currentTime
    for (const [i, freq] of [880, 1318.5].entries()) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = now + i * 0.14
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.55)
    }
  } catch {
    // No audio: fine.
  }
}
