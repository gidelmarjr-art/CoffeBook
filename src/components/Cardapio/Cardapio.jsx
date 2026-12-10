import './Cardapio.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow } from '../Icons/Icons.jsx'
import { highlights } from '../../data/home.js'
import { img } from '../../utils/images.js'

// Foto fixa + lista ativa: o item mais perto do meio da tela (ou sob o mouse/foco) troca a foto.
export default function Cardapio() {
  const [active, setActive] = useState(0)
  const listRef = useRef(null)
  const hovering = useRef(false)

  useEffect(() => {
    let raf = 0
    const pick = () => {
      raf = 0
      if (hovering.current || !listRef.current) return
      const rows = [...listRef.current.querySelectorAll('.dish')]
      const mid = window.innerHeight * 0.5
      let best = 0, dist = Infinity
      rows.forEach((r, i) => {
        const b = r.getBoundingClientRect()
        const d = Math.abs(b.top + Math.min(b.height, 64) / 2 - mid)
        if (d < dist) { dist = d; best = i }
      })
      setActive(best)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(pick) }
    window.addEventListener('scroll', queue, { passive: true })
    return () => { window.removeEventListener('scroll', queue); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section className="menu-list" id="cardapio" aria-labelledby="menu-title">
      <div className="menu-photo" aria-hidden="true">
        {highlights.map((h, i) => (
          <img key={h.name} src={img(h.img)} alt="" width="640" height="800" loading="lazy" className={i === active ? 'on' : ''} />
        ))}
      </div>

      <div className="menu-col">
        <Reveal as="h2" id="menu-title">Do balcão para a mesa</Reveal>
        <Reveal as="p" delay={80} className="menu-note">Alguns favoritos. O cardápio inteiro tem cafés, brunch, waffles, cuscuz, tapiocas e doces.</Reveal>
        <ul
          ref={listRef}
          className="dishes"
          onMouseEnter={() => { hovering.current = true }}
          onMouseLeave={() => { hovering.current = false }}
        >
          {highlights.map((h, i) => (
            <Reveal as="li" key={h.name} delay={Math.min(i, 5) * 60} className={`dish ${i === active ? 'on' : ''}`}>
              <button type="button" aria-expanded={i === active} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
                <span className="dish-name">{h.name}</span>
                <span className="dish-price">{h.price}</span>
              </button>
              <p className="dish-desc">{h.desc}</p>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={120}>
          <Link to="/cardapio" className="btn menu-btn">Ver o cardápio completo <Arrow size={18} /></Link>
        </Reveal>
      </div>
    </section>
  )
}
