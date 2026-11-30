import { useEffect, useState } from 'react'

let ctx: AudioContext | null = null
/** Must run inside a tap once, otherwise mobile browsers keep audio muted. */
export function unlockAudio() {
  try { ctx ??= new AudioContext(); void ctx.resume() } catch { /* no audio */ }
}
export function beep(freq = 880, ms = 150) {
  try {
    if (!ctx) return
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = freq; g.gain.value = 0.2; o.connect(g); g.connect(ctx.destination)
    o.start(); o.stop(ctx.currentTime + ms / 1000)
    navigator.vibrate?.(ms)
  } catch { /* ignore */ }
}

/** Seconds since `from`, computed from timestamps so it stays right after the screen sleeps. */
export function useElapsed(from: number | null) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (from === null) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [from])
  return from === null ? 0 : Math.floor((now - from) / 1000)
}

export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null, dead = false
    const get = async () => {
      try { const l = await navigator.wakeLock?.request('screen'); if (dead) void l?.release(); else lock = l ?? null } catch { /* not supported */ }
    }
    const vis = () => { if (document.visibilityState === 'visible') void get() }
    void get(); document.addEventListener('visibilitychange', vis)
    return () => { dead = true; document.removeEventListener('visibilitychange', vis); void lock?.release() }
  }, [])
}
