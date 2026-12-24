import './Historia.css'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import CountUp from '../CountUp/CountUp.jsx'
import { ArrowRight } from '../Icons/Icons.jsx'
import { letter, numbers } from '../../data/home.js'
import useInView from '../../utils/useInView.js'
import { objeto } from '../../utils/objetos.js'
import foto from '../../assets/photos/xicara-livro.webp'

// um objeto para cada número, na ordem de numbers
const objects = ['despertador', 'v60', 'cappuccino', 'calendario']

// A casa: título central, foto larga que abre como cortina e cartão de números por cima.
export default function Historia() {
  const [photoRef, open] = useInView(0.25)
  return (
    <section className="tinted story" id="casa" aria-labelledby="story-title">
      <div className="wrap">
        <header className="section-head">
          <Reveal className="badge">Nossa história</Reveal>
          <Reveal as="h2" id="story-title" delay={60}>{letter.title}</Reveal>
          <Reveal as="p" delay={120}>{letter.paragraphs[0]} {letter.paragraphs[2]}</Reveal>
          <Reveal delay={180}><a href="#agenda" className="btn">Conheça a agenda <ArrowRight size={18} /></a></Reveal>
        </header>

        <div className={`story-photo ${open ? 'open' : ''}`} ref={photoRef}>
          <img src={foto} alt="Xícaras de café e chá ao lado de um livro aberto" width="1024" height="683" loading="lazy" />
          <p className="story-quote"><span>“{letter.paragraphs[1].split('.')[0]}.”</span><small>{letter.sign}, {letter.role}</small></p>
        </div>

        <Reveal as="ul" className="story-numbers" delay={150}>
          {numbers.map((n, i) => (
            <li key={n.label}>
              <img className="story-obj" src={objeto(objects[i])} alt="" width="384" height="384" loading="lazy" decoding="async" />
              <strong><CountUp value={n.value} suffix={n.suffix} /></strong>
              <span>{n.label}</span>
            </li>
          ))}
        </Reveal>
        <Reveal className="story-link" delay={200}><Link to="/cardapio" className="link">Ver todos os itens do cardápio</Link></Reveal>
      </div>
    </section>
  )
}
