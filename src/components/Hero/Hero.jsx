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

/*
  Abertura em duas cenas com uma caneca 3D só, presa à tela (sticky) enquanto as duas passam:
    1. título gigante atrás da caneca, que entra girando com grãos de café em volta;
    2. ao rolar, a caneca vai para o lado da seção escura, fica de pé e é servida
       no preparo escolhido, até o volume real dele.
  progress: 0 no topo da abertura, 1 no fim da seção do preparo.
*/
export default function Hero() {
  const wrapRef = useRef(null)
  const mugRef = useRef(null)
  const [brewId, setBrewId] = useState(brews[0].id)
  const brew = brews.find((b) => b.id === brewId)
  const brewRef = useRef(brew)
  brewRef.current = brew

  useEffect(() => {
    const wrap = wrapRef.current
    let raf = 0

    const update = () => {
      raf = 0
      const r = wrap.getBoundingClientRect()
      const run = Math.max(1, r.height - window.innerHeight)
      const p = clamp(-r.top / run)
      mugRef.current?.setProgress(p)
      mugRef.current?.setTarget(clamp((p - 0.52) / 0.36) * brewRef.current.fill)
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

  // trocar o preparo recalcula o alvo na hora
  useEffect(() => { window.dispatchEvent(new Event('scroll')) }, [brewId])

  return (
    <div className="cinema" ref={wrapRef}>
      <div className="cinema-layer">
        <div className="cinema-canvas">
          <Mug3D ref={mugRef} method={brew} label={`Caneca de cerâmica em 3D sendo servida com ${brew.name}, ${brew.volume}`} />
        </div>
      </div>

      <section className="opening" id="inicio" aria-labelledby="opening-title">
        <h1 className="opening-title" id="opening-title">
          <span className="line"><span style={{ '--d': '60ms' }}>Todo capítulo</span></span>
          <span className="line"><span style={{ '--d': '180ms' }}>começa com café</span></span>
        </h1>
        <div className="opening-foot">
          <div className="opening-pitch fade" style={{ '--d': '900ms' }}>
            <p>Cafeteria e livraria no Centro de Cidade Exemplo. Cafés especiais preparados na hora, brunch caseiro e uma estante de troca de livros.</p>
            <div className="opening-actions">
              <Link to="/cardapio" className="btn">Ver o cardápio <Arrow size={18} /></Link>
              <a href={links.whatsapp} target="_blank" rel="noreferrer" className="link">Pedir pelo WhatsApp</a>
            </div>
          </div>
          <p className="opening-meta fade" style={{ '--d': '1050ms' }}>
            <span>Seg a sex, 7h30–20h</span>
            <span>Sáb e dom, 9h–18h</span>
            <span>{units[0].address.split(' · ')[0]}</span>
          </p>
        </div>
      </section>

      <section className="brewing" id="preparo" aria-labelledby="brewing-title">
        <div className="brewing-copy">
          <Reveal as="h2" id="brewing-title">Escolha o seu preparo</Reveal>
          <Reveal as="p" delay={80} className="brewing-note">A caneca é servida no método que você escolher, na medida exata em que ele chega à mesa.</Reveal>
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
