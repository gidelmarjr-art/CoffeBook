import './Favoritos.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowRight } from '../Icons/Icons.jsx'
import { highlights, highlightTabs } from '../../data/home.js'
import { img } from '../../utils/images.js'

// Favoritos: abas com indicador que desliza e grade de cards que entra em cascata a cada troca.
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

        <ul className="favs-grid" key={tab}>
          {items.map((h, i) => (
            <li key={h.name} className="fav" style={{ '--i': i }}>
              <div className="fav-img">
                <img src={img(h.img)} alt={h.name} width="400" height="300" loading="lazy" />
                <span className="fav-cat">{h.cat}</span>
              </div>
              <div className="fav-body">
                <h3>{h.name}</h3>
                <p className="fav-desc">{h.desc}</p>
                <p className="fav-foot">
                  <strong>{h.price}</strong>
                  <Link to="/cardapio" className="fav-go" aria-label={`Ver ${h.name} no cardápio`}><ArrowRight size={18} /></Link>
                </p>
              </div>
            </li>
          ))}
        </ul>

        <Reveal className="favs-more" delay={100}>
          <Link to="/cardapio" className="btn">Ver o cardápio completo <ArrowRight size={18} /></Link>
        </Reveal>
      </div>
    </section>
  )
}
