import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import xicara from '../../assets/abertura/xicara.webp'

// Carrega o three.js só quando o componente monta (o resto da página não espera por ele).
// O pai fala com a cena pelo ref: setProgress, setMethod, setPointer.
// Enquanto a cena não fica pronta (ou se ela falhar), a foto da xícara já aparece no mesmo lugar (.mug3d-poster).
const Mug3D = forwardRef(function Mug3D({ method, label }, ref) {
  const canvasRef = useRef(null)
  const apiRef = useRef(null)
  const queued = useRef({ target: 0, progress: 0, intro: 0, method })
  const [failed, setFailed] = useState(false)

  useImperativeHandle(ref, () => ({
    setTarget: (f) => { queued.current.target = f; apiRef.current?.setTarget(f) },
    setProgress: (p, q) => { queued.current.progress = p; queued.current.intro = q; apiRef.current?.setProgress(p, q) },
    setPointer: (x, y) => apiRef.current?.setPointer(x, y),
  }), [])

  useEffect(() => {
    queued.current.method = method
    apiRef.current?.setMethod(method)
  }, [method])

  useEffect(() => {
    let alive = true, io
    const canvas = canvasRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    import('./scene.js')
      .then(({ createMugScene }) => {
        if (!alive) return
        const api = createMugScene(canvas, { reduced })
        apiRef.current = api
        api.setMethod(queued.current.method)
        api.setTarget(queued.current.target)
        api.setProgress(queued.current.progress, queued.current.intro)
        io = new IntersectionObserver(([e]) => api.setActive(e.isIntersecting && !document.hidden))
        io.observe(canvas)
        const onVis = () => { const b = canvas.getBoundingClientRect(); api.setActive(!document.hidden && b.bottom > 0 && b.top < window.innerHeight) }
        document.addEventListener('visibilitychange', onVis)
        api._off = () => document.removeEventListener('visibilitychange', onVis)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
      io?.disconnect()
      apiRef.current?._off?.()
      apiRef.current?.dispose()
      apiRef.current = null
    }
  }, [])

  return (
    <div className="mug3d">
      {!failed && <canvas ref={canvasRef} role="img" aria-label={label} />}
      <img className="mug3d-poster" src={xicara} width="876" height="764" fetchpriority="high" alt={failed ? 'Xícara de vidro com café sobre uma pilha de livros' : ''} />
    </div>
  )
})

export default Mug3D
