import './Faixa.css'
import { img } from '../../utils/images.js'

// Duas faixas de pílulas com foto que correm em sentidos opostos (pausa ao passar o mouse).
const rowA = [['espresso', 'Espresso'], ['cappuccino', 'Cappuccino'], ['v60', 'Hario V60'], ['matcha-latte', 'Matcha latte'], ['iced-coffee', 'Iced coffee'], ['chocolate-quente', 'Chocolate quente'], ['frappe', 'Frappuccino'], ['shake-2', 'Milkshake de morango']]
const rowB = [['brunch-1', 'Brunch'], ['waffle-2', 'Waffles'], ['croissant', 'Croissants'], ['cuscuz-2', 'Cuscuz'], ['tapioca', 'Tapiocas'], ['panquecas', 'Panquecas'], ['torta', 'Tortas'], ['paes', 'Pão de queijo']]

function Row({ items, reverse }) {
  return (
    <div className={`faixa-row ${reverse ? 'rev' : ''}`}>
      <div className="faixa-track">
        {[...items, ...items].map(([k, label], i) => (
          <span className="faixa-chip" key={i} aria-hidden={i >= items.length || undefined}>
            <img src={img(k)} alt="" width="40" height="40" loading="lazy" />{label}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Faixa() {
  return (
    <section className="faixa" aria-label="Um pouco do cardápio">
      <Row items={rowA} />
      <Row items={rowB} reverse />
    </section>
  )
}
