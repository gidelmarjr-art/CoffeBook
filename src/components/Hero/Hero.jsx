import './Hero.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Chat } from '../Icons/Icons.jsx'
import { links, hours } from '../../data/site.js'

/*
  Abertura ligada à rolagem: a seção é alta e o palco fica fixo (sticky).
  O JS só calcula o progresso (0 → 1), suaviza com uma mola e escreve no DOM.
  Fases do progresso:
    0.00–0.06  chaleira inclina
    0.04–0.08  o fio de café cai até o fundo
    0.04–0.80  caneca enche
    0.78–0.84  o fio termina e cai
    0.80–0.90  chaleira volta e sai
    > 0.82     textos e botões entram, vapor sobe
*/

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a))
const ease = (t) => 1 - Math.pow(1 - t, 3)

// geometria do SVG (viewBox 0 0 420 470)
const TIP = { x: 200, y: 26 }     // bico da chaleira
const BOTTOM = 392                // nível com a caneca vazia
const TOP = 176                   // nível com a caneca cheia

export default function Hero() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const kettleRef = useRef(null)
  const streamRef = useRef(null)
  const liquidRef = useRef(null)
  const cremaRef = useRef(null)
  const meterRef = useRef(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let x = 0, v = 0, last = 0, raf = 0, ultimo = -1

    const alvo = () => {
      const r = section.getBoundingClientRect()
      const curso = r.height - window.innerHeight
      return curso > 0 ? clamp(-r.top / curso) : 1
    }

    const desenhar = (p) => {
      const fill = ease(seg(p, 0.04, 0.8))
      const level = BOTTOM - fill * (BOTTOM - TOP)

      // chaleira: entra inclinando e sai voltando
      const tiltIn = ease(seg(p, 0, 0.06))
      const out = ease(seg(p, 0.8, 0.9))
      const ang = 34 * tiltIn - 34 * out
      kettleRef.current.setAttribute(
        'transform',
        `translate(${TIP.x - out * 60} ${TIP.y - out * 90}) rotate(${ang})`,
      )
      kettleRef.current.style.opacity = 1 - out

      // fio de café: cai, segue o nível, depois se solta do bico
      const queda = seg(p, 0.04, 0.08)
      const solta = ease(seg(p, 0.78, 0.84))
      const y1 = TIP.y + 4 + solta * (level - TIP.y)
      const y2 = TIP.y + 4 + queda * (level - TIP.y)
      const largura = 7 * (1 - solta * 0.6)
      const s = streamRef.current
      s.setAttribute('y', y1.toFixed(1))
      s.setAttribute('height', Math.max(0, y2 - y1).toFixed(1))
      s.setAttribute('x', (TIP.x - largura / 2).toFixed(2))
      s.setAttribute('width', largura.toFixed(2))
      s.style.opacity = p > 0.035 && solta < 1 ? 1 : 0

      // líquido e crema
      liquidRef.current.setAttribute('transform', `translate(0 ${level.toFixed(1)})`)
      cremaRef.current.style.opacity = seg(fill, 0.55, 0.9)

      // CSS lê --fill (título e medidor)
      stageRef.current.style.setProperty('--fill', fill.toFixed(4))
      const pct = Math.round(fill * 100)
      if (pct !== ultimo) {
        ultimo = pct
        meterRef.current.textContent = pct >= 100 ? 'Pronto. Bom café.' : pct === 0 ? 'Role para servir' : `Servindo · ${pct}%`
      }
      stageRef.current.classList.toggle('is-started', p > 0.01)
      setDone(p > 0.82)
    }

    if (reduz) {
      desenhar(1)
      return
    }

    const passo = (t) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016)
      last = t
      const a0 = alvo()
      // mola 100 / 15 / 0,1 (mesma do manual), em 8 subpassos para ficar estável
      for (let k = 0; k < 8; k++) {
        const h = dt / 8
        const a = (-100 * (x - a0) - 15 * v) / 0.1
        v += a * h
        x += v * h
      }
      desenhar(clamp(x))
      if (Math.abs(x - a0) < 0.0004 && Math.abs(v) < 0.001) {
        x = a0; desenhar(x); raf = 0; last = 0
        return
      }
      raf = requestAnimationFrame(passo)
    }
    const acordar = () => { if (!raf) raf = requestAnimationFrame(passo) }

    x = alvo()
    desenhar(x)
    window.addEventListener('scroll', acordar, { passive: true })
    window.addEventListener('resize', acordar)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', acordar)
      window.removeEventListener('resize', acordar)
    }
  }, [])

  return (
    <section className={`hero ${done ? 'is-done' : ''}`} id="inicio" ref={sectionRef}>
      <div className="hero-stage" ref={stageRef}>
        <div className="hero-copy">
          <p className="eyebrow fade" style={{ '--d': '0ms' }}>CAFETERIA & LIVRARIA · CIDADE EXEMPLO</p>
          <h1>
            <span className="mask"><span style={{ '--d': '100ms' }}>Todo capítulo</span></span>
            <span className="mask">
              <span style={{ '--d': '200ms' }}>começa com <em className="fill-word" data-text="café.">café.</em></span>
            </span>
          </h1>

          <div className="hero-after">
            <p className="hero-description" style={{ '--d': '0ms' }}>
              Cafés especiais, receitas caseiras e uma estante cheia de histórias esperando por você.
              Cardápio, horários e pedidos num só lugar.
            </p>
            <div className="hero-actions" style={{ '--d': '100ms' }}>
              <Link to="/cardapio" className="btn btn-red">Ver cardápio <Arrow size={18} /></Link>
              <a href={links.whatsapp} target="_blank" rel="noreferrer" className="btn btn-line"><Chat size={18} /> Pedir pelo WhatsApp</a>
            </div>
            <div className="hero-hours-card" style={{ '--d': '200ms' }}>
              <span className="hero-hours-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
              </span>
              <div className="hero-hours-content">
                <span className="hero-hours-title">Horário de funcionamento</span>
                <span className="hero-hours-text">
                  {hours[0]?.label}: {hours[0]?.time}<br />{hours[1]?.label}: {hours[1]?.time}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="sun" aria-hidden="true" />
          <svg className="badge" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="ring" d="M100 100m-91 0a91 91 0 1 1 182 0a91 91 0 1 1-182 0" /></defs>
            <text><textPath href="#ring" textLength="562" lengthAdjust="spacing">COFFEBOOK · CAFÉ &amp; LIVROS · UMA PAUSA · </textPath></text>
          </svg>

          <svg className="mug" viewBox="0 0 420 470" role="img" aria-label="Caneca de vidro sendo preenchida de café">
            <defs>
              <clipPath id="mug-in">
                <path d="M121 158 L135 368 Q137 390 159 390 L241 390 Q263 390 265 368 L279 158 Z" />
              </clipPath>
              <linearGradient id="coffee" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6b3d22" />
                <stop offset="1" stopColor="#2a160c" />
              </linearGradient>
              <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity=".55" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".12" />
                <stop offset="1" stopColor="#fff" stopOpacity=".4" />
              </linearGradient>
              <linearGradient id="stream" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#3a1f10" />
                <stop offset=".45" stopColor="#7a4728" />
                <stop offset="1" stopColor="#3a1f10" />
              </linearGradient>
            </defs>

            {/* vapor */}
            <g className="steam" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
              <path d="M172 140 C160 118 186 104 172 80 C162 62 178 50 172 34" />
              <path d="M202 138 C190 112 218 98 202 70 C192 52 210 40 202 22" />
              <path d="M232 140 C220 118 246 104 232 80 C222 62 238 50 232 34" />
            </g>

            {/* pires */}
            <ellipse cx="200" cy="414" rx="152" ry="17" fill="#2a160c" opacity=".12" />
            <ellipse cx="200" cy="404" rx="150" ry="16" fill="#fff" stroke="#e3d3c5" strokeWidth="2" />
            <ellipse cx="200" cy="401" rx="96" ry="8" fill="#f3e8de" />

            {/* alça */}
            <path d="M286 196 C350 196 356 312 276 332" fill="none" stroke="#d9c6b6" strokeWidth="20" strokeLinecap="round" />
            <path d="M286 196 C350 196 356 312 276 332" fill="none" stroke="#fffaf6" strokeWidth="11" strokeLinecap="round" />

            {/* corpo de vidro (fundo) */}
            <path d="M110 152 L125 374 Q127 400 153 400 L247 400 Q273 400 275 374 L290 152 Z" fill="#fffaf6" fillOpacity=".7" />

            {/* café */}
            <g clipPath="url(#mug-in)">
              <g ref={liquidRef} transform={`translate(0 ${BOTTOM})`}>
                <g className="wave wave-back">
                  <path d="M0 6 Q25 0 50 6 T100 6 T150 6 T200 6 T250 6 T300 6 T350 6 T400 6 T450 6 T500 6 T550 6 T600 6 V260 H0 Z" fill="#4a2814" />
                </g>
                <g className="wave wave-front">
                  <path d="M0 8 Q25 2 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8 T450 8 T500 8 T550 8 T600 8 V260 H0 Z" fill="url(#coffee)" />
                  <path ref={cremaRef} d="M0 8 Q25 2 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8 T450 8 T500 8 T550 8 T600 8" fill="none" stroke="#c48b5c" strokeWidth="9" opacity="0" />
                </g>
              </g>
            </g>

            {/* fio de café */}
            <rect ref={streamRef} x="196.5" y="30" width="7" height="0" rx="3.5" fill="url(#stream)" opacity="0" />

            {/* vidro por cima: reflexos e contorno */}
            <path d="M110 152 L125 374 Q127 400 153 400 L247 400 Q273 400 275 374 L290 152 Z" fill="url(#glass)" stroke="#d9c6b6" strokeWidth="3" />
            <path d="M132 176 L143 352" stroke="#fff" strokeOpacity=".75" strokeWidth="7" strokeLinecap="round" />
            <path d="M150 186 L156 280" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="200" cy="152" rx="90" ry="9" fill="none" stroke="#d9c6b6" strokeWidth="3" />

            {/* chaleira (o bico fica na origem e gira em torno dele) */}
            <g ref={kettleRef} transform={`translate(${TIP.x} ${TIP.y})`}>
              <g className="kettle">
                <path d="M-74 44 C-40 44 -36 6 -4 -1" fill="none" stroke="#20150f" strokeWidth="9" strokeLinecap="round" />
                <path d="M-182 -6 Q-182 -32 -156 -32 L-98 -32 Q-72 -32 -72 -6 L-66 58 Q-64 80 -88 80 L-168 80 Q-192 80 -190 58 Z" fill="#9c6238" />
                <path d="M-174 2 L-170 60" stroke="#fff" strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" />
                <rect x="-162" y="-44" width="70" height="14" rx="7" fill="#20150f" />
                <circle cx="-127" cy="-50" r="8" fill="#20150f" />
                <path d="M-188 4 C-226 6 -226 66 -186 66" fill="none" stroke="#20150f" strokeWidth="10" strokeLinecap="round" />
              </g>
            </g>
          </svg>

          <div className="meter" aria-live="off">
            <span ref={meterRef}>Role para servir</span>
            <i aria-hidden="true"><b /></i>
          </div>
        </div>

        <span className="scroll-hint" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
        </span>
      </div>
    </section>
  )
}
