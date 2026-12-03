import React, { useEffect, useRef, useState } from 'react'

// Counts from 0 to `to` the first time it scrolls into view. Shows the final value straight away
// for visitors who prefer reduced motion, or if the browser can't observe visibility.
export default function CountUp({ to, suffix = '', duration = 1600 }) {
  const ref = useRef(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setValue(to)
      return
    }

    let frame
    let fallback
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      obs.disconnect()
      // Background tabs pause animation frames; never leave the stat stuck partway or at 0.
      fallback = setTimeout(() => setValue(to), duration + 200)
      const start = performance.now()
      const tick = now => {
        const t = Math.min(1, (now - start) / duration)
        setValue(Math.round(to * (1 - Math.pow(1 - t, 3))))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    if (ref.current) obs.observe(ref.current)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(fallback)
    }
  }, [to, duration])

  return (
    <span ref={ref} aria-label={`${to}${suffix}`}>
      <span aria-hidden="true">{value}{suffix}</span>
    </span>
  )
}
