import './Historia.css'
import Reveal from '../Reveal/Reveal.jsx'
import { letter } from '../../data/home.js'
import torra from '../../assets/photos/torra.webp'
import xicaraLivro from '../../assets/photos/xicara-livro.webp'

// A história da casa: duas fotos sobrepostas e a carta da fundadora.
export default function Historia() {
  return (
    <section className="story" id="casa" aria-labelledby="story-title">
      <div className="story-photos">
        <Reveal className="story-photo big">
          <img src={xicaraLivro} alt="Xícara de café ao lado de um livro aberto" width="720" height="900" loading="lazy" />
        </Reveal>
        <Reveal className="story-photo small" delay={160}>
          <img src={torra} alt="Grãos de café na torra" width="480" height="480" loading="lazy" />
        </Reveal>
      </div>

      <div className="story-copy">
        <Reveal as="h2" id="story-title">{letter.title}</Reveal>
        {letter.paragraphs.slice(0, 3).map((t, i) => (
          <Reveal as="p" key={i} delay={80 + i * 60}>{t}</Reveal>
        ))}
        <Reveal as="dl" className="story-facts" delay={260}>
          <div><dt>2020</dt><dd>ano em que a porta abriu</dd></div>
          <div><dt>7h20</dt><dd>o moinho liga todo dia</dd></div>
          <div><dt>3</dt><dd>métodos de preparo filtrado</dd></div>
        </Reveal>
        <Reveal as="p" className="story-sign" delay={320}>
          <span>{letter.sign}</span>
          <small>{letter.role}</small>
        </Reveal>
      </div>
    </section>
  )
}
