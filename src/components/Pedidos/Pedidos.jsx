import './Pedidos.css'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import { ArrowRight, Bag } from '../Icons/Icons.jsx'
import { links } from '../../data/site.js'
import { img } from '../../utils/images.js'
import livro from '../../assets/photos/xicara-livro.webp'

// Ofertas em mosaico: um card alto e dois menores, foto com zoom lento e texto sobre gradiente.
export default function Pedidos() {
  return (
    <section className="section offers" id="pedidos" aria-labelledby="offers-title">
      <div className="wrap">
        <header className="section-head">
          <Reveal className="badge">Do seu jeito</Reveal>
          <Reveal as="h2" id="offers-title" delay={60}>Na mesa ou em casa</Reveal>
          <Reveal as="p" delay={120}>Brunch de fim de semana, café para levar e o clube do livro com a primeira xícara por nossa conta.</Reveal>
        </header>
        <div className="offers-grid">
          <Reveal className="offer big" variant="zoom">
            <img src={img('brunch-2')} alt="Brunch com mini waffles, sanduíches e frutas" width="600" height="600" loading="lazy" />
            <div className="offer-copy">
              <span className="offer-kicker">Sábado e domingo</span>
              <h3>Brunch para dois a partir de R$52</h3>
              <Link to="/cardapio" className="btn">Ver os brunches <ArrowRight size={18} /></Link>
            </div>
          </Reveal>
          <Reveal className="offer" variant="zoom" delay={120}>
            <img src={img('iced-coffee')} alt="Copo de café gelado com leite" width="600" height="400" loading="lazy" />
            <div className="offer-copy">
              <span className="offer-kicker">Delivery</span>
              <h3>O mesmo café, na sua porta</h3>
              <a href={links.ifood} target="_blank" rel="noreferrer" className="btn"><Bag size={18} /> Pedir no delivery</a>
            </div>
          </Reveal>
          <Reveal className="offer" variant="zoom" delay={220}>
            <img src={livro} alt="Xícara ao lado de um livro aberto" width="1024" height="683" loading="lazy" />
            <div className="offer-copy">
              <span className="offer-kicker">Clube do livro</span>
              <h3>Trouxe o livro do mês? A primeira xícara é nossa</h3>
              <a href="#agenda" className="btn">Ver a agenda <ArrowRight size={18} /></a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
