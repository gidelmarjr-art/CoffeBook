import './Novidades.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowRight } from '../Icons/Icons.jsx'
import { novidades } from '../../data/home.js'
import { img } from '../../utils/images.js'

// Novidades. Computador: três cards com foto que segue o mouse de leve (inclinação 3D).
// Telas até 900px: fotos em leque; tocar em uma abre um pop-up pequeno com o produto.
const tilt = (e) => {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`)
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
}
const untilt = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }

// inclinação de cada foto do leque (o pop-up nasce com a mesma)
const fan = ['-14deg', '-3deg', '11deg']

export default function Novidades() {
  const dialog = useRef(null)
  const [open, setOpen] = useState(0)
  const item = novidades[open]

  const show = (i) => {
    setOpen(i)
    dialog.current.showModal()
    document.documentElement.style.overflow = 'hidden' // a página não rola atrás do pop-up
  }
  const hide = () => dialog.current.close()
  // ao sair da página com o pop-up aberto, o onClose não chega a rodar
  useEffect(() => () => { document.documentElement.style.overflow = '' }, [])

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

        <Reveal className="news-fan" delay={120}>
          <div className="news-stack">
            {novidades.map((n, i) => (
              <button key={n.name} type="button" className="news-photo" style={{ '--i': i - 1, '--r': fan[i] }} aria-haspopup="dialog" aria-label={`Ver ${n.name}, ${n.price}`} onClick={() => show(i)}>
                <img src={img(n.img)} alt="" width="300" height="300" loading="lazy" draggable="false" />
              </button>
            ))}
          </div>
          <p className="news-hint">Toque em uma foto para ver o produto</p>
        </Reveal>

        <Reveal className="news-more" delay={100}>
          <Link to="/cardapio" className="btn">Ver o cardápio completo <ArrowRight size={18} /></Link>
        </Reveal>
      </div>

      <dialog
        ref={dialog} className="news-pop" style={{ '--r': fan[open] }} aria-labelledby="news-pop-title"
        onClose={() => { document.documentElement.style.overflow = '' }}
        onClick={(e) => { if (e.target === dialog.current) hide() }}
      >
        <div className="news-pop-in">
          <div className="news-pop-img">
            <img src={img(item.img)} alt={item.name} width="320" height="220" />
            <span className="news-tag">Novo</span>
          </div>
          <button type="button" className="news-pop-x" onClick={hide} aria-label="Fechar"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>
          <div className="news-body">
            <h3 id="news-pop-title">{item.name}<span>{item.price}</span></h3>
            <p>{item.desc}</p>
            <Link to="/cardapio" className="btn btn-sm" onClick={hide}>Ver no cardápio <ArrowRight size={16} /></Link>
          </div>
        </div>
      </dialog>
    </section>
  )
}
