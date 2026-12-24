import './Hero.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Mug3D from '../Mug3D/Mug3D.jsx'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow } from '../Icons/Icons.jsx'
import { links, units } from '../../data/site.js'
import { brews } from '../../data/home.js'
import { img } from '../../utils/images.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

const seg = (v, a, b) => clamp((v - a) / (b - a))

// marcadores de página que passam sobre o redemoinho
const bookmarks = ['Pequenos produtores', 'Torra média e clara', 'Moído na hora', 'Desde 2020']

/*
  Abertura com uma cena só, presa à tela (sticky) enquanto a página rola:
    1. (q) foto da xícara de vidro ao lado do título; o café cai, a câmera mergulha na crema, o respingo
       sobe em coroa e a superfície vira um redemoinho de onde saem gotas e grãos;
    2. (p) os grãos se encaixam um a um no formato de uma xícara, ao lado do texto do preparo, com o café
       na cor de cada método; no fim da seção a xícara se desfaz em grãos que voam para fora da tela.
  q: 0 no topo da página, 1 quando a seção do preparo aponta embaixo. p: 0 daí até 1 no fim dela.
*/
export default function Hero() {
  const wrapRef = useRef(null)
  const mugRef = useRef(null)
  const openingRef = useRef(null)
  const stageRef = useRef(null)
  const [brewId, setBrewId] = useState(brews[0].id)
  const brew = brews.find((b) => b.id === brewId)

  useEffect(() => {
    const wrap = wrapRef.current
    const opening = openingRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0

    const update = () => {
      raf = 0
      const y = -wrap.getBoundingClientRect().top
      const intro = opening.offsetHeight - window.innerHeight // rolagem só da primeira cena
      const q = intro > 0 ? clamp(y / intro) : 0
      const p = clamp((y - intro) / Math.max(1, wrap.offsetHeight - window.innerHeight - intro))
      mugRef.current?.setProgress(p, q)
      // o texto sai quando a xícara cresce; a palavra gigante e os marcadores seguem a mesma rolagem
      const text = reduced ? 1 : 1 - seg(q, 0.03, 0.11)
      opening.style.setProperty('--text', text.toFixed(3))
      wrap.style.setProperty('--cup', reduced ? Number(p < 0.1) : text.toFixed(3))
      wrap.style.setProperty('--word', reduced ? 0 : (seg(q, 0.44, 0.51) * (1 - seg(q, 0.6, 0.66))).toFixed(3))
      wrap.style.setProperty('--word-x', seg(q, 0.44, 0.66).toFixed(3))
      opening.style.setProperty('--marks', seg(q, 0.74, 1).toFixed(4))
      opening.classList.toggle('past-text', text < 0.02)
      opening.classList.toggle('show-marks', !reduced && q > 0.74 && y < intro + window.innerHeight)
      // sem animação: troca direta da xícara da entrada para a do preparo, com a tela apagada no meio
      if (reduced && stageRef.current) stageRef.current.style.opacity = clamp(Math.abs(p - 0.12) / 0.06).toFixed(2)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(update) }
    const onPointer = (e) => mugRef.current?.setPointer((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2)

    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <div className="cinema" ref={wrapRef}>
      <div className="cinema-layer">
        <div className="cinema-canvas" ref={stageRef}>
          <p className="opening-word" aria-hidden="true">sem pressa</p>
          <Mug3D ref={mugRef} method={brew} label={`Café caindo numa xícara de vidro sobre livros, que vira uma xícara com o café do preparo ${brew.name}`} />
        </div>
      </div>

      <section className="opening" id="inicio" aria-labelledby="opening-title" ref={openingRef}>
        <div className="opening-stage">
          <div className="opening-copy">
            <h1 className="opening-title" id="opening-title">
              <span className="line"><span style={{ '--d': '60ms' }}>Todo capítulo</span></span>
              <span className="line"><span style={{ '--d': '180ms' }}>começa com café</span></span>
            </h1>
            <div className="opening-pitch fade" style={{ '--d': '500ms' }}>
              <p>Cafeteria e livraria no Centro de Cidade Exemplo. Cafés especiais preparados na hora, brunch caseiro e uma estante de troca de livros.</p>
              <div className="opening-actions">
                <Link to="/cardapio" className="btn">Ver o cardápio <Arrow size={18} /></Link>
                <a href={links.whatsapp} target="_blank" rel="noreferrer" className="link">Pedir pelo WhatsApp</a>
              </div>
            </div>
            <p className="opening-meta fade" style={{ '--d': '650ms' }}>
              <span>Seg a sex, 7h30–20h</span>
              <span>Sáb e dom, 9h–18h</span>
              <span>{units[0].address.split(' · ')[0]}</span>
            </p>
          </div>
          <a className="scroll-cue fade" href="#preparo" style={{ '--d': '900ms' }}>
            <span>Role para explorar</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
          <ul className="bookmarks" aria-label="Nosso café">
            {bookmarks.map((b, i) => <li key={b} style={{ '--i': i }}><span>{b}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="brewing" id="preparo" aria-labelledby="brewing-title">
        <div className="brewing-ghost-track" aria-hidden="true"><p className="brewing-ghost">grão<br />a grão</p></div>
        <div className="brewing-copy">
          <Reveal className="badge">Preparos</Reveal>
          <Reveal as="h2" id="brewing-title">Escolha o seu preparo</Reveal>
          <Reveal as="p" delay={80} className="brewing-note">Cada xícara começa com grãos especiais de pequenos produtores, moídos na hora para o método que você escolher.</Reveal>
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
                  <img src={img(b.img)} alt="" width="72" height="72" />
                  <span>{b.name}</span>
                </button>
              ))}
            </div>
          </Reveal>
          <Reveal delay={220}>
            <div className="brew-detail" key={brew.id} aria-live="polite">
              <p className="brew-price"><strong>{brew.price}</strong><span className="sep" aria-hidden="true">·</span>{brew.volume}</p>
              <p>{brew.desc}</p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
