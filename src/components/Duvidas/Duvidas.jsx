import './Duvidas.css'
import { useState } from 'react'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowRight } from '../Icons/Icons.jsx'
import { faqs } from '../../data/faq.js'
import { units, hours, links, contact } from '../../data/site.js'
import { objeto } from '../../utils/objetos.js'
import foto from '../../assets/photos/torra.webp'

// Contato: foto + quatro cartões de informação; abaixo, perguntas frequentes em sanfona.
export default function Duvidas() {
  const [open, setOpen] = useState(0)
  const u = units[0]
  const cards = [
    { obj: 'cavalete', t: 'Horário', lines: hours.map((h) => `${h.label}: ${h.time.replace(' – ', ' às ')}`) },
    { obj: 'mapa', t: 'Endereço', lines: u.address.split(' · '), href: u.map },
    { obj: 'celular', t: 'WhatsApp', lines: [contact.phone, 'Pedidos e reservas'], href: links.whatsapp },
    { obj: 'carta', t: 'E-mail', lines: [contact.email], href: `mailto:${contact.email}` },
  ]
  return (
    <section className="tinted contact" id="contato" aria-labelledby="contact-title">
      <div className="wrap">
        <header className="section-head">
          <Reveal className="badge">Contato</Reveal>
          <Reveal as="h2" id="contact-title" delay={60}>Venha nos visitar</Reveal>
          <Reveal as="p" delay={120}>Uma casa antiga no Centro, com mesas na janela, tomada perto de todas e uma estante sempre mudando.</Reveal>
        </header>

        <div className="contact-grid">
          <Reveal className="contact-photo" variant="left">
            <img src={foto} alt="Grãos de café girando no torrador" width="1024" height="683" loading="lazy" />
          </Reveal>
          <div className="contact-side">
            <Reveal as="h3" delay={80}>Estamos te esperando</Reveal>
            <Reveal as="p" delay={130}>Chegue sem reserva para um café rápido ou chame no WhatsApp para guardar a mesa grande do clube do livro.</Reveal>
            <ul className="contact-cards">
              {cards.map(({ obj, t, lines, href }, i) => {
                const inner = <><img className="contact-obj" src={objeto(obj)} alt="" width="384" height="384" loading="lazy" decoding="async" /><strong>{t}</strong>{lines.map((l) => <span key={l}>{l}</span>)}</>
                return (
                  <Reveal as="li" key={t} delay={180 + i * 80} variant="zoom">
                    {href ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{inner}</a> : <div>{inner}</div>}
                  </Reveal>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="faq" id="duvidas">
          <header className="section-head left">
            <Reveal className="badge">Dúvidas</Reveal>
            <Reveal as="h2" delay={60}>Perguntas frequentes</Reveal>
            <Reveal as="p" delay={120}>Não achou o que procura? Mande uma mensagem.</Reveal>
            <Reveal delay={180}><a className="btn" href={links.whatsapp} target="_blank" rel="noreferrer">Perguntar no WhatsApp <ArrowRight size={18} /></a></Reveal>
          </header>
          <ul className="faq-list">
            {faqs.map((f, i) => (
              <Reveal as="li" key={f.q} delay={80 + i * 50} className={`faq-item ${open === i ? 'on' : ''}`}>
                <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  {f.q}<span className="faq-plus" aria-hidden="true" />
                </button>
                <div className="faq-body" id={`faq-${i}`} role="region"><div><p>{f.a}</p></div></div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
