import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import posterWide from '../../assets/abertura/xicara-larga.webp'
import posterTall from '../../assets/abertura/xicara-alta.webp'

// Carrega o three.js só quando o componente monta (o resto da página não espera por ele).
// O pai fala com a cena pelo ref: setProgress, setMethod, setPointer.
// Enquanto a cena 3D não fica pronta (ou se ela falhar), aparece uma imagem do primeiro quadro no mesmo lugar.
// Se o enquadramento inicial mudar em pour.js (CAM_WIDE e CAM_TALL), as duas imagens precisam ser refeitas.
const Mug3D = forwardRef(function Mug3D({ method, label }, ref) {
  const canvasRef = useRef(null)
  const apiRef = useRef(null)
  const queued = useRef({ target: 0, progress: 0, intro: 0, method })
  const [failed, setFailed] = useState(false)
  const [poster] = useState(() => {
    const aspect = window.innerWidth / window.innerHeight
    // mesmo enquadramento da câmera em pour.js (deslocamento lateral e introZoom)
    return aspect < 1
      ? { src: posterTall, style: { left: '50%', height: '100%' } }
      : { src: posterWide, style: { left: '24%', height: `${Math.min(1, Math.max(0.55, aspect / 1.7)) * 100}%` } }
  })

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
      <img className="mug3d-poster" src={poster.src} alt={failed ? 'Xícara de vidro com café sobre uma pilha de livros' : ''} style={poster.style} />
    </div>
  )
})

export default Mug3D
