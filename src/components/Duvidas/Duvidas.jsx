import './Duvidas.css'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow, Chevron } from '../Icons/Icons.jsx'
import { faqs } from '../../data/faq.js'
import { units, hours, links, contact } from '../../data/site.js'
import tall from '../../assets/photos/pour-over.jpg'
import square from '../../assets/photos/torra.webp'

export default function Duvidas() {
  const u = units[0]
  return (
    <section className="duvidas" id="localizacao" aria-labelledby="duvidas-title">
      <div className="duvidas-col">
        <Reveal as="h2" id="duvidas-title">Antes de vir</Reveal>
        <Reveal as="ul" className="duvidas-facts" delay={80}>
          <li>{u.address}</li>
          {hours.map((h) => <li key={h.label}>{h.label}, {h.time.replace(' – ', ' às ')}</li>)}
          <li>Entrega pelo delivery e pelo WhatsApp {contact.phone}</li>
        </Reveal>
        <div className="duvidas-list" id="duvidas">
          {faqs.map((f, i) => (
            <Reveal as="details" key={f.q} delay={120 + i * 50} open={i === 0 || undefined}>
              <summary>{f.q}<Chevron size={22} /></summary>
              <p>{f.a}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="duvidas-actions" delay={160}>
          <a className="btn" href={u.map} target="_blank" rel="noreferrer">Como chegar <Arrow size={18} /></a>
          <a className="link" href={links.whatsapp} target="_blank" rel="noreferrer">Perguntar no WhatsApp</a>
        </Reveal>
      </div>
      <div className="duvidas-photos">
        <Reveal className="duvidas-tall"><img src={tall} alt="Água quente sendo servida sobre o café no filtro, vista de cima" width="1920" height="1278" loading="lazy" /></Reveal>
        <Reveal className="duvidas-square" delay={120}><img src={square} alt="Grãos de café girando no torrador" width="1024" height="683" loading="lazy" /></Reveal>
      </div>
    </section>
  )
}
