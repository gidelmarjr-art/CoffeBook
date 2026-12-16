import './Favoritos.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow, ArrowLeft, ArrowRight } from '../Icons/Icons.jsx'
import { highlights, highlightTabs } from '../../data/home.js'
import { img } from '../../utils/images.js'

const mod = (n, m) => ((n % m) + m) % m

// Posição de um card a d passos do centro (d pode ser quebrado durante o arraste).
// Os vizinhos viram de frente para o centro e recuam; a partir do 3º somem, e é ali que a volta infinita acontece.
function pose(d) {
  const a = Math.abs(d), s = Math.sign(d)
  const rot = -s * (Math.min(a, 1) * 28 + Math.max(0, a - 1) * 8)
  const x = s * (Math.min(a, 1) * 1.08 + Math.max(0, a - 1) * 1.16)
  return {
    transform: `translate3d(calc(var(--w) * ${x.toFixed(4)}), 0, calc(var(--w) * ${(a * -0.33).toFixed(4)})) rotateY(${rot.toFixed(2)}deg)`,
    opacity: a <= 2 ? 1 : Math.max(0, 1 - (a - 2) * 2),
    zIndex: 10 - Math.round(a * 2),
    visibility: a >= 2.6 ? 'hidden' : 'visible',
    '--dim': Math.min(0.55, a * 0.3).toFixed(3),
  }
}

// Carrossel 3D infinito: setas, arraste, teclado (← →) ou clique num card do lado.
function Carousel({ items }) {
  const n = items.length
  // com poucos itens, repete a lista para sempre haver cards dos dois lados
  const cards = Array.from({ length: n * Math.ceil(6 / n) }, (_, k) => items[k % n])
  const total = cards.length
  const [pos, setPos] = useState(0)
  const [drag, setDrag] = useState(0) // em cards
  const [dragging, setDragging] = useState(false)
  const start = useRef(null)
  const moved = useRef(false)
  const stage = useRef(null)
  const go = (d) => setPos((v) => v + d)

  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    moved.current = false
    start.current = { x: e.clientX, w: stage.current.querySelector('.fav').offsetWidth }
  }
  const onMove = (e) => {
    if (!start.current) return
    const dx = e.clientX - start.current.x
    if (!moved.current) {
      if (Math.abs(dx) < 8) return
      moved.current = true
      setDragging(true)
      stage.current.setPointerCapture(e.pointerId)
    }
    setDrag(Math.max(-2, Math.min(2, dx / start.current.w)))
  }
  const onEnd = (e) => {
    if (!start.current) return
    const d = (e.clientX - start.current.x) / start.current.w
    start.current = null
    if (!moved.current) return
    if (e.type === 'pointerup') {
      const steps = Math.round(d) || (Math.abs(d) > 0.12 ? Math.sign(d) : 0)
      go(-Math.max(-2, Math.min(2, steps)))
    }
    setDrag(0)
    setDragging(false)
    setTimeout(() => { moved.current = false }, 0) // só o clique gerado pelo próprio arraste é ignorado
  }
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') go(-1)
    else if (e.key === 'ArrowRight') go(1)
    else return
    e.preventDefault()
  }

  const current = mod(pos, n)

  return (
    <div className="favs-carousel" role="group" aria-roledescription="carrossel" aria-label="Favoritos da casa" onKeyDown={onKey}>
      <ul
        ref={stage}
        className={dragging ? 'favs-stage dragging' : 'favs-stage'}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onEnd} onPointerCancel={onEnd}
        onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false } }}
        onDragStart={(e) => e.preventDefault()}
      >
        {cards.map((h, k) => {
          const base = mod(k - pos + Math.floor(total / 2), total) - Math.floor(total / 2)
          const on = base === 0
          return (
            <li key={k} className={on ? 'fav on' : 'fav'} style={pose(base + drag)} aria-hidden={!on || undefined} onClick={on ? undefined : () => go(base)}>
              <img src={img(h.img)} alt={h.name} width="460" height="345" loading="lazy" draggable="false" />
              <span className="fav-cat">{h.cat}</span>
              <div className="fav-body">
                <div>
                  <h3>{h.name}</h3>
                  <p className="fav-desc">{h.desc}</p>
                </div>
                <strong>{h.price}</strong>
                <Link to="/cardapio" className="fav-go" tabIndex={on ? 0 : -1} aria-label={`Ver ${h.name} no cardápio`}><Arrow size={18} /></Link>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="favs-nav">
        <button type="button" onClick={() => go(-1)} aria-label="Favorito anterior"><ArrowLeft size={18} /></button>
        <span aria-hidden="true">{current + 1} / {n}</span>
        <button type="button" onClick={() => go(1)} aria-label="Próximo favorito"><ArrowRight size={18} /></button>
        <span className="sr-only" aria-live="polite">{items[current].name}, {current + 1} de {n}</span>
      </div>
    </div>
  )
}

// Favoritos: abas com indicador que desliza e carrossel 3D dos itens.
export default function Favoritos() {
  const [tab, setTab] = useState(0)
  const tabsRef = useRef(null)
  const [pill, setPill] = useState({ x: 0, w: 0 })
  const cats = highlightTabs[tab].cats
  const items = cats ? highlights.filter((h) => cats.includes(h.cat)) : highlights

  useEffect(() => {
    const place = () => {
      const b = tabsRef.current?.querySelectorAll('button')[tab]
      if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [tab])

  return (
    <section className="section favs" id="favoritos" aria-labelledby="favs-title">
      <div className="wrap">
        <header className="section-head">
          <Reveal className="badge">Mais pedidos</Reveal>
          <Reveal as="h2" id="favs-title" delay={60}>Favoritos da casa</Reveal>
          <Reveal as="p" delay={120}>Os pedidos que mais saem do balcão, preparados na hora com grãos especiais e ingredientes frescos.</Reveal>
          <Reveal delay={180}>
            <div className="favs-tabs" role="tablist" aria-label="Filtrar favoritos" ref={tabsRef}>
              <span className="favs-pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} aria-hidden="true" />
              {highlightTabs.map((t, i) => (
                <button key={t.label} type="button" role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{t.label}</button>
              ))}
            </div>
          </Reveal>
        </header>

      </div>

      <Carousel key={tab} items={items} />

      <div className="wrap">
        <Reveal className="favs-more" delay={100}>
          <Link to="/cardapio" className="btn">Ver o cardápio completo <ArrowRight size={18} /></Link>
        </Reveal>
      </div>
    </section>
  )
}
