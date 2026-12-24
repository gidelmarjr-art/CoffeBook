import './Agenda.css'
import { useState } from 'react'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowRight, Instagram } from '../Icons/Icons.jsx'
import { events, links } from '../../data/site.js'
import { objeto } from '../../utils/objetos.js'
import photo from '../../assets/photos/pour-over.jpg'

// um objeto para cada encontro, na ordem de events
const objects = ['livro', 'pacote', 'microfone', 'pilha']

// Agenda: foto com selo flutuante + lista em sanfona (um evento aberto por vez).
export default function Agenda() {
  const [open, setOpen] = useState(0)
  const ev = events[open]
  return (
    <section className="section agenda" id="agenda" aria-labelledby="agenda-title">
      <div className="wrap agenda-grid">
        <Reveal className="agenda-photo" variant="left">
          <img src={photo} alt="Água quente sendo servida sobre o café no filtro" width="1920" height="1278" loading="lazy" />
          <p className="agenda-float" key={ev.name}>
            <span className="agenda-dot" aria-hidden="true" />
            <span><small>Próximo encontro</small>{ev.name} · {ev.when.split(',')[0]}</span>
          </p>
        </Reveal>

        <div className="agenda-col">
          <header className="section-head left">
            <Reveal className="badge">Agenda</Reveal>
            <Reveal as="h2" id="agenda-title" delay={60}>Além do café</Reveal>
            <Reveal as="p" delay={120}>Encontros toda semana para quem gosta de ler, provar e conversar sem pressa.</Reveal>
          </header>

          <ul className="agenda-list">
            {events.map((e, i) => {
              const on = i === open
              return (
                <Reveal as="li" key={e.name} delay={160 + i * 70} className={`agenda-item ${on ? 'on' : ''}`}>
                  <button type="button" aria-expanded={on} aria-controls={`ev-${i}`} onClick={() => setOpen(i)}>
                    <img className="agenda-obj" src={objeto(objects[i])} alt="" width="384" height="384" loading="lazy" decoding="async" />
                    <span className="agenda-name">{e.name}<small>{e.when}</small></span>
                    <span className="agenda-plus" aria-hidden="true" />
                  </button>
                  <div className="agenda-body" id={`ev-${i}`} role="region"><div><p>{e.desc}</p></div></div>
                </Reveal>
              )
            })}
          </ul>

          <Reveal className="agenda-actions" delay={300}>
            <a className="btn" href={links.whatsapp} target="_blank" rel="noreferrer">Quero participar <ArrowRight size={18} /></a>
            <a className="btn btn-ghost" href={links.instagram} target="_blank" rel="noreferrer"><Instagram size={18} /> Agenda no Instagram</a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
