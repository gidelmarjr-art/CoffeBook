import './Agenda.css'
import { useState } from 'react'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow } from '../Icons/Icons.jsx'
import { events, links } from '../../data/site.js'
import photo from '../../assets/photos/xicara-livro.webp'

// Prato quadrado + abas: cada aba é um evento da casa.
export default function Agenda() {
  const [i, setI] = useState(0)
  const e = events[i]
  return (
    <section className="agenda" id="agenda" aria-labelledby="agenda-title">
      <Reveal className="agenda-photo">
        <img src={photo} alt="Xícaras de café e chá sobre uma mesa escura ao lado de um livro aberto" width="1024" height="683" loading="lazy" />
      </Reveal>
      <div className="agenda-col">
        <div>
          <Reveal as="h2" id="agenda-title">Além do café</Reveal>
          <Reveal delay={80}>
            <div className="agenda-tabs" role="tablist" aria-label="Eventos">
              {events.map((ev, k) => (
                <button key={ev.name} type="button" role="tab" id={`ev-tab-${k}`} aria-selected={k === i} aria-controls="ev-panel" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{ev.name}</button>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal delay={140}>
          <div className="agenda-panel" id="ev-panel" role="tabpanel" aria-labelledby={`ev-tab-${i}`} key={e.name}>
            <h3>{e.name}</h3>
            <p className="agenda-when">{e.when}</p>
            <p>{e.desc}</p>
          </div>
        </Reveal>
        <Reveal delay={200}>
          <div className="agenda-cells">
            <a href={links.whatsapp} target="_blank" rel="noreferrer">Quero participar <Arrow size={18} /></a>
            <a href={links.instagram} target="_blank" rel="noreferrer">Agenda no Instagram <Arrow size={18} /></a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
