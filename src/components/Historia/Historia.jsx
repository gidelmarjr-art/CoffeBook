import './Historia.css'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import CountUp from '../CountUp/CountUp.jsx'
import { ArrowRight, Calendar, Cup, Book, Sparkles } from '../Icons/Icons.jsx'
import { letter, numbers } from '../../data/home.js'
import useInView from '../../utils/useInView.js'
import foto from '../../assets/photos/xicara-livro.webp'

const icons = [Calendar, Cup, Book, Sparkles]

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
          {numbers.map((n, i) => {
            const I = icons[i]
            return (
              <li key={n.label}>
                <span className="story-ico"><I size={20} /></span>
                <strong><CountUp value={n.value} suffix={n.suffix} /></strong>
                <span>{n.label}</span>
              </li>
            )
          })}
        </Reveal>
        <Reveal className="story-link" delay={200}><Link to="/cardapio" className="link">Ver todos os itens do cardápio</Link></Reveal>
      </div>
    </section>
  )
}
