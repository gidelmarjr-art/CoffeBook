import './Pedidos.css'
import Reveal from '../Reveal/Reveal.jsx'
import { links } from '../../data/site.js'
import { img } from '../../utils/images.js'
import latte from '../../assets/photos/latte-1.webp'
import xicara from '../../assets/photos/xicara-livro.webp'
import pour from '../../assets/photos/pour-over.jpg'
import torra from '../../assets/photos/torra.webp'
import equip from '../../assets/photos/equipamento.jpg'

const strip = [
  [latte, 'Café com arte no leite'], [img('croissant'), 'Croissant'], [pour, 'Café passado no filtro'],
  [img('waffle-2'), 'Waffle doce'], [xicara, 'Café, chá e livro'], [img('panquecas'), 'Panquecas'],
  [torra, 'Grãos na torra'], [img('matcha-latte'), 'Matcha latte'], [equip, 'Chaleira e moedor'], [img('iced-coffee'), 'Iced coffee'],
]

export default function Pedidos() {
  return (
    <section className="pedidos" id="contato" aria-labelledby="pedidos-title">
      <div className="pedidos-strip" aria-hidden="true">
        <div className="pedidos-track">
          {[...strip, ...strip].map(([src], i) => <img key={i} src={src} alt="" height="150" />)}
        </div>
      </div>
      <div className="pedidos-body">
        <Reveal as="h2" id="pedidos-title">Peça em casa ou venha ler</Reveal>
        <Reveal as="p" delay={80}>Os mesmos cafés e o brunch chegam pelo delivery. Os bastidores e a agenda da semana saem primeiro no Instagram.</Reveal>
        <Reveal className="pedidos-cells" delay={140}>
          <a href={links.ifood} target="_blank" rel="noreferrer">Pedir no delivery</a>
          <a href={links.instagram} target="_blank" rel="noreferrer">Seguir @coffebook</a>
          <a href={links.whatsapp} target="_blank" rel="noreferrer">Chamar no WhatsApp</a>
        </Reveal>
      </div>
    </section>
  )
}
