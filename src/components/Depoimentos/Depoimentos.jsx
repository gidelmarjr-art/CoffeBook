import './Depoimentos.css'
import { useEffect, useRef, useState } from 'react'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowLeft, ArrowRight, Star } from '../Icons/Icons.jsx'
import { reviews } from '../../data/home.js'

function Stars({ value }) {
  return (
    <span className="stars" aria-label={`Nota ${String(value).replace('.', ',')} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={18} fill={Math.max(0, Math.min(1, value - i))} />)}
    </span>
  )
}

// Carrossel: troca sozinho a cada 6 s (pausa com o mouse em cima ou com foco), setas e arrastar no celular.
export default function Depoimentos() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [perView, setPerView] = useState(2)
  const startX = useRef(null)
  const max = Math.max(0, reviews.length - perView)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)')
    const set = () => setPerView(mq.matches ? 1 : 2)
    set(); mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])

  useEffect(() => { setI((v) => Math.min(v, max)) }, [max])

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => setI((v) => (v >= max ? 0 : v + 1)), 6000)
    return () => clearTimeout(id)
  }, [i, paused, max])

  const go = (d) => setI((v) => Math.min(max, Math.max(0, v + d)))

  return (
    <section className="section reviews" id="avaliacoes" aria-labelledby="reviews-title">
      <div className="wrap reviews-grid">
        <div className="reviews-head">
          <Reveal className="badge">Depoimentos</Reveal>
          <Reveal as="h2" id="reviews-title" delay={60}>Quem passa por aqui</Reveal>
          <Reveal as="p" delay={120}>O que dizem os clientes que já fazem parte da casa.</Reveal>
          <Reveal className="reviews-nav" delay={180}>
            <button type="button" className="round" onClick={() => go(-1)} disabled={i === 0} aria-label="Depoimento anterior"><ArrowLeft size={18} /></button>
            <button type="button" className="round" onClick={() => go(1)} disabled={i === max} aria-label="Próximo depoimento"><ArrowRight size={18} /></button>
            <span className="reviews-count" aria-hidden="true">{String(i + 1).padStart(2, '0')} / {String(max + 1).padStart(2, '0')}</span>
          </Reveal>
          <div className="reviews-bar" aria-hidden="true"><span key={`${i}-${paused}`} className={paused ? '' : 'run'} /></div>
        </div>

        <Reveal variant="right" delay={120}>
          <div
            className="reviews-viewport"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
            onPointerDown={(e) => { startX.current = e.clientX }}
            onPointerUp={(e) => { if (startX.current == null) return; const dx = e.clientX - startX.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); startX.current = null }}
          >
            <ul className="reviews-track" style={{ '--per': perView, transform: `translateX(calc(${-i} * (100% + 20px) / var(--per)))` }} aria-live="polite">
              {reviews.map((r, k) => (
                <li key={r.name} className={`review ${k >= i && k < i + perView ? 'on' : ''}`} aria-hidden={!(k >= i && k < i + perView) || undefined}>
                  <header>
                    <span className="review-avatar" aria-hidden="true">{r.name.split(' ').map((w) => w[0]).join('')}</span>
                    <span><cite>{r.name}</cite><small>{r.role}</small></span>
                  </header>
                  <Stars value={r.stars} />
                  <blockquote><p>{r.text}</p></blockquote>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
