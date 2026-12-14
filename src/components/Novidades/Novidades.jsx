import './Novidades.css'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowRight } from '../Icons/Icons.jsx'
import { novidades } from '../../data/home.js'
import { img } from '../../utils/images.js'

// Novidades: três cards com foto. A foto segue o mouse de leve (inclinação 3D).
const tilt = (e) => {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`)
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
}
const untilt = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }

export default function Novidades() {
  return (
    <section className="section news" id="novidades" aria-labelledby="news-title">
      <div className="wrap">
        <header className="section-head">
          <Reveal className="badge">Novidades</Reveal>
          <Reveal as="h2" id="news-title" delay={60}>Chegou no cardápio</Reveal>
          <Reveal as="p" delay={120}>As últimas criações da cozinha e do balcão. Peça na mesa ou pelo delivery.</Reveal>
        </header>
        <ul className="news-grid">
          {novidades.map((n, i) => (
            <Reveal as="li" key={n.name} delay={i * 110} variant="zoom">
              <article className="news-card" onPointerMove={tilt} onPointerLeave={untilt}>
                <div className="news-img">
                  <img src={img(n.img)} alt={n.name} width="400" height="300" loading="lazy" />
                  <span className="news-tag">Novo</span>
                </div>
                <div className="news-body">
                  <h3>{n.name}<span>{n.price}</span></h3>
                  <p>{n.desc}</p>
                  <Link to="/cardapio" className="btn btn-soft btn-sm">Ver no cardápio <ArrowRight size={16} /></Link>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
