import './Hero.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Mug3D from '../Mug3D/Mug3D.jsx'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow } from '../Icons/Icons.jsx'
import { links, units } from '../../data/site.js'
import { brews, letter } from '../../data/home.js'
import logoIcon from '../../assets/logo-icon.png'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/*
  Palco dividido: a coluna da esquerda rola (abertura, escolha do preparo, carta da casa);
  o painel da direita fica fixo com a caneca 3D. A caneca enche conforme a leitura avança:
  cheia (até o volume do preparo escolhido) quando a carta começa.
*/
export default function Hero() {
  const sectionRef = useRef(null)
  const mugRef = useRef(null)
  const [brewId, setBrewId] = useState(brews[0].id)
  const brew = brews.find((b) => b.id === brewId)
  const brewRef = useRef(brew)
  brewRef.current = brew

  useEffect(() => {
    const section = sectionRef.current
    let raf = 0, intro = 0

    const update = () => {
      raf = 0
      const r = section.getBoundingClientRect()
      const vh = window.innerHeight
      const top0 = window.innerWidth > 900 ? 84 : 64
      const run = Math.max(1, r.height - (vh - top0))
      const p = clamp((top0 - r.top) / run)
      const fill = Math.max(intro, clamp(p / 0.55)) * brewRef.current.fill
      mugRef.current?.setTarget(fill)
      mugRef.current?.setView(p)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(update) }

    // um primeiro gole sozinho ao abrir, para a caneca não começar parada
    const t = setTimeout(() => { intro = 0.12; queue() }, 700)
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  // trocar o preparo recalcula o alvo na hora
  useEffect(() => { window.dispatchEvent(new Event('scroll')) }, [brewId])

  const onPointer = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mugRef.current?.setPointer(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2)
  }

  return (
    <section className="stage" id="inicio" ref={sectionRef} aria-labelledby="stage-title">
      <div className="stage-panel" onPointerMove={onPointer} onPointerLeave={() => mugRef.current?.setPointer(0, 0)}>
        <Mug3D ref={mugRef} method={brew} label={`Caneca de vidro sendo servida com ${brew.name}, ${brew.volume}`} />
        <p className="stage-caption" aria-live="polite">{brew.name}, {brew.volume}</p>
        <div className="stage-bar">
          <span>Seg a sex 7h30–20h · Sáb e dom 9h–18h</span>
          <span>{units[0].address.split(' · ')[0]}</span>
        </div>
      </div>

      <div className="stage-read">
        <div className="stage-intro">
          <h1 id="stage-title">
            <span className="mask"><span style={{ '--d': '80ms' }}>Todo capítulo</span></span>
            <span className="mask"><span style={{ '--d': '160ms' }}>começa com café</span></span>
          </h1>
          <p className="stage-lead fade" style={{ '--d': '320ms' }}>
            Cafeteria e livraria no Centro de Cidade Exemplo: cafés especiais preparados na hora,
            brunch caseiro e uma estante de troca de livros.
          </p>
          <div className="stage-actions fade" style={{ '--d': '420ms' }}>
            <Link to="/cardapio" className="btn">Ver o cardápio <Arrow size={18} /></Link>
            <a href={links.whatsapp} target="_blank" rel="noreferrer" className="link">Pedir pelo WhatsApp</a>
          </div>
        </div>

        <div className="stage-brew" id="preparo">
          <Reveal as="h2">Escolha o seu preparo</Reveal>
          <Reveal as="p" delay={80} className="stage-note">A caneca é servida no método que você escolher, na medida em que ele chega à mesa.</Reveal>
          <Reveal delay={160}>
            <div className="brews" role="radiogroup" aria-label="Método de preparo">
              {brews.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={b.id === brewId}
                  className={`brew ${b.id === brewId ? 'on' : ''}`}
                  onClick={() => setBrewId(b.id)}
                >
                  <span className="brew-name">{b.name}</span>
                  <span className="brew-meta">{b.volume} · {b.price}</span>
                  <span className="brew-desc">{b.desc}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <article className="stage-letter" id="casa">
          <Reveal as="h2">{letter.title}</Reveal>
          <Reveal delay={80}><img className="letter-avatar" src={logoIcon} alt="" width="44" height="44" /></Reveal>
          {letter.paragraphs.map((t, i) => <Reveal as="p" key={i} delay={120 + i * 60}>{t}</Reveal>)}
          <Reveal className="letter-sign" delay={360}>
            <span>{letter.sign}</span>
            <small>{letter.role}</small>
          </Reveal>
        </article>
      </div>
    </section>
  )
}
