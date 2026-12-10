import './Favoritos.css'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { Arrow } from '../Icons/Icons.jsx'
import { highlights } from '../../data/home.js'
import { img } from '../../utils/images.js'

// Grade de cards com foto. No celular vira uma faixa que desliza para o lado.
export default function Favoritos() {
  return (
    <section className="favs" id="cardapio" aria-labelledby="favs-title">
      <header className="section-head">
        <Reveal as="h2" id="favs-title">Favoritos da casa</Reveal>
        <Reveal as="p" delay={80}>Os pedidos que mais saem do balcão. O cardápio inteiro tem cafés, brunch, waffles, cuscuz, tapiocas e doces.</Reveal>
      </header>

      <ul className="favs-grid">
        {highlights.map((h, i) => (
          <Reveal as="li" key={h.name} delay={(i % 4) * 90} className="fav">
            <div className="fav-img">
              <img src={img(h.img)} alt={h.name} width="480" height="480" loading="lazy" />
            </div>
            <div className="fav-body">
              <p className="fav-top"><span>{h.cat}</span><strong>{h.price}</strong></p>
              <h3>{h.name}</h3>
              <p className="fav-desc">{h.desc}</p>
            </div>
          </Reveal>
        ))}
      </ul>

      <Reveal className="favs-more" delay={100}>
        <Link to="/cardapio" className="btn">Ver o cardápio completo <Arrow size={18} /></Link>
      </Reveal>
    </section>
  )
}
