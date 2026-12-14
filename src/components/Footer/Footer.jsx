import "./Footer.css";
import { Link } from "react-router-dom";
import { links, hours, contact, units } from "../../data/site.js";
import { Instagram, Chat, Pin, ArrowRight } from "../Icons/Icons.jsx";
import logoIcon from "../../assets/logo-icon.png";

const menu = [
  ["Preparos", "/#preparo"],
  ["Cardápio", "/cardapio"],
  ["A casa", "/#casa"],
  ["Agenda", "/#agenda"],
  ["Contato", "/#contato"],
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-cta">
          <h2>Um café, um livro, uma pausa.</h2>
          <a
            className="btn"
            href={links.whatsapp}
            target="_blank"
            rel="noreferrer"
          >
            Reservar uma mesa <ArrowRight size={18} />
          </a>
        </div>
        <div className="footer-row">
          <Link className="brand" to="/" aria-label="CoffeBook, início">
            <img
              className="brand-logo"
              src={logoIcon}
              alt=""
              width="36"
              height="36"
            />
            <span className="brand-text">CoffeBook</span>
          </Link>
          <nav aria-label="Rodapé" className="footer-menu">
            {menu.map(([l, to]) => (
              <Link key={to} to={to}>
                {l}
              </Link>
            ))}
          </nav>
          <div className="footer-social">
            <a
              href={links.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={18} />
            </a>
            <a
              href={links.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              <Chat size={18} />
            </a>
            <a
              href={units[0].map}
              target="_blank"
              rel="noreferrer"
              aria-label="Como chegar"
            >
              <Pin size={18} />
            </a>
          </div>
        </div>
        <div className="footer-info">
          <p>{units[0].address}</p>
          <p>{hours.map((h) => `${h.label}, ${h.time}`).join(" · ")}</p>
          <p>
            <a href={`mailto:${contact.email}`}>{contact.email}</a> ·{" "}
            {contact.phone}
          </p>
        </div>
      </div>
      <div className="footer-legal">
        <p>
          © {new Date().getFullYear()} CoffeBook. Cafeteria e livraria fictícia,
          criada para portfólio.
        </p>
      </div>
    </footer>
  );
}
