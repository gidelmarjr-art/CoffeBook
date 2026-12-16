import './Header.css'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { links } from '../../data/site.js'
import { isOpenNow } from '../../utils/hours.js'
import logoIcon from '../../assets/logo-mark.svg'

const navItems = [
  ['Preparos', '/#preparo', 'preparo'],
  ['Cardápio', '/cardapio', null],
  ['A casa', '/#casa', 'casa'],
  ['Agenda', '/#agenda', 'agenda'],
  ['Contato', '/#contato', 'contato'],
]

export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [aberto, setAberto] = useState(isOpenNow())
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState(null)

  useEffect(() => {
    const id = setInterval(() => setAberto(isOpenNow()), 60000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => { document.documentElement.style.overflow = open ? 'hidden' : '' }, [open])

  // sombra ao rolar + destaque da seção visível
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      if (pathname !== '/') return setActive(null)
      const mid = window.innerHeight * 0.4
      let cur = null
      for (const [, , id] of navItems) {
        const el = id && document.getElementById(id)
        if (el) { const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = id }
      }
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  const close = () => setOpen(false)
  // no cardápio o cabeçalho é uma barra inteira, porque as abas ficam presas logo abaixo dele
  const floating = pathname !== '/cardapio'
  const isOn = (path, id) => (id ? active === id : pathname === path)

  return (
    <header className={['site-header', scrolled && 'scrolled', floating && 'floating', floating && !scrolled && 'at-top'].filter(Boolean).join(' ')}>
      <div className="header-row">
        <Link className="brand" to="/" onClick={close} aria-label="CoffeBook, início">
          <img className="brand-logo" src={logoIcon} alt="" width="36" height="36" />
          <span className="brand-text">CoffeBook</span>
        </Link>

        <nav className={open ? 'nav open' : 'nav'} aria-label="Navegação principal">
          {navItems.map(([label, path, id], i) => (
            <Link key={path} to={path} onClick={close} className={isOn(path, id) ? 'on' : ''} aria-current={isOn(path, id) ? 'true' : undefined} style={{ '--i': i }}>{label}</Link>
          ))}
          <a className="btn nav-mobile-cta" href={links.whatsapp} target="_blank" rel="noreferrer" style={{ '--i': navItems.length }}>Pedir no WhatsApp</a>
        </nav>

        <div className="header-end">
          <span className={`status ${aberto ? 'on' : ''}`}><b aria-hidden="true" />{aberto ? 'Aberto agora' : 'Fechado agora'}</span>
          <a className="btn btn-sm nav-cta" href={links.whatsapp} target="_blank" rel="noreferrer">Pedir agora</a>
          <button className="menu-button" type="button" aria-expanded={open} aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
