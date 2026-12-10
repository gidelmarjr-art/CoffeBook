import './Footer.css'
import { Link } from 'react-router-dom'
import { links, hours, contact, units } from '../../data/site.js'
import photo from '../../assets/photos/latte-1.webp'
import logoIcon from '../../assets/logo-icon.png'

const menu = [['Preparos', '/#preparo'], ['Cardápio', '/cardapio'], ['Agenda', '/#agenda'], ['Dúvidas', '/#duvidas'], ['Como chegar', '/#localizacao']]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-photo">
        <img src={photo} alt="Xícara de café com coração desenhado no leite, sobre mesa de madeira" width="1024" height="683" loading="lazy" />
      </div>
      <div className="footer-side">
        <Link className="brand footer-brand" to="/" aria-label="CoffeBook, início">
          <img className="brand-logo" src={logoIcon} alt="" width="36" height="36" />
          <span className="brand-text">CoffeBook</span>
        </Link>
        <nav aria-label="Rodapé" className="footer-menu">
          {menu.map(([l, to]) => <Link key={to} to={to}>{l}</Link>)}
        </nav>
        <div className="footer-blocks">
          <div>
            <p>{units[0].address}</p>
            {hours.map((h) => <p key={h.label}>{h.label}, {h.time}</p>)}
          </div>
          <div>
            <p><a href={links.whatsapp} target="_blank" rel="noreferrer">{contact.phone}</a></p>
            <p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
            <p><a href={links.instagram} target="_blank" rel="noreferrer">Instagram @coffebook</a></p>
          </div>
        </div>
        <div className="footer-legal">
          <p>© {new Date().getFullYear()} CoffeBook. Cafeteria e livraria fictícia, criada para portfólio.</p>
          <p>
            Fotos: <a href="https://commons.wikimedia.org/w/index.php?curid=70214599">Kim Sanso, CC0</a>;{' '}
            <a href="https://commons.wikimedia.org/w/index.php?curid=87521821">HungryHuy, CC BY 2.0</a>;{' '}
            <a href="https://www.rawpixel.com/image/448096/free-photo-image-reading-tea-book">Jakub Kapusnak, CC0</a>;{' '}
            rawpixel, CC0 (<a href="https://www.rawpixel.com/image/5926395/photo-image-heart-public-domain-art">latte</a>,{' '}
            <a href="https://www.rawpixel.com/image/6039161/photo-image-background-public-domain-coffee">torra</a>).
          </p>
        </div>
      </div>
    </footer>
  )
}
