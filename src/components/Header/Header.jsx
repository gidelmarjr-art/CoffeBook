import './Header.css'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { links } from '../../data/site.js'
import { isOpenNow } from '../../utils/hours.js'
import logoIcon from '../../assets/logo-icon.png'

const navItems = [
  ['Preparos', '/#preparo'],
  ['Cardápio', '/cardapio'],
  ['Agenda', '/#agenda'],
  ['Como chegar', '/#localizacao'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [aberto, setAberto] = useState(isOpenNow())

  useEffect(() => {
    const id = setInterval(() => setAberto(isOpenNow()), 60000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className="site-header">
      <Link className="brand" to="/" onClick={close} aria-label="CoffeBook, início">
        <img className="brand-logo" src={logoIcon} alt="" width="36" height="36" />
        <span className="brand-text">CoffeBook</span>
      </Link>

      <span className={`status ${aberto ? 'on' : ''}`}><b aria-hidden="true" />{aberto ? 'Aberto agora' : 'Fechado agora'}</span>

      <nav className={open ? 'nav open' : 'nav'} aria-label="Navegação principal">
        {navItems.map(([label, path], i) => (
          <Link key={path} to={path} onClick={close} style={{ '--i': i }}>{label}</Link>
        ))}
        <a className="nav-cta" href={links.whatsapp} target="_blank" rel="noreferrer" style={{ '--i': navItems.length }}>Pedir no WhatsApp</a>
      </nav>

      <button className="menu-button" type="button" aria-expanded={open} aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
    </header>
  )
}
