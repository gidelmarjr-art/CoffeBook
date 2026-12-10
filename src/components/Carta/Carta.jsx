import './Carta.css'
import Reveal from '../Reveal/Reveal.jsx'
import { review } from '../../data/home.js'

// Um depoimento lido como carta. Conteúdo fictício (projeto de portfólio).
export default function Carta() {
  return (
    <section className="carta" id="avaliacoes" aria-labelledby="carta-title">
      <Reveal as="h2" id="carta-title">Quem passa por aqui</Reveal>
      <blockquote className="carta-body">
        <Reveal as="p" className="carta-open" delay={80}>{review.opening}</Reveal>
        {review.paragraphs.map((t, i) => <Reveal as="p" key={i} delay={140 + i * 60}>{t}</Reveal>)}
        <Reveal as="footer" delay={280}>
          <cite>{review.name}</cite>
          <span>{review.role}</span>
        </Reveal>
      </blockquote>
    </section>
  )
}
