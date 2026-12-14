import { useEffect, useState } from 'react'
import useInView from '../../utils/useInView.js'

// Número que conta de 0 até value quando aparece (respeita "reduzir movimento").
export default function CountUp({ value, suffix = '', duration = 1400 }) {
  const [ref, inView] = useInView(0.6)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(value)
    let raf, t0
    const tick = (t) => {
      t0 ??= t
      const k = Math.min(1, (t - t0) / duration)
      setN(Math.round(value * (1 - Math.pow(1 - k, 4))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])
  return <span ref={ref}>{n}{suffix}</span>
}
