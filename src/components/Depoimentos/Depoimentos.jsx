import './Depoimentos.css'
import Reveal from '../Reveal/Reveal.jsx'
import { reviews } from '../../data/home.js'

// Depoimentos em cards (conteúdo fictício, projeto de portfólio).
export default function Depoimentos() {
  return (
    <section className="reviews" id="avaliacoes" aria-labelledby="reviews-title">
      <header className="section-head">
        <Reveal as="h2" id="reviews-title">Quem passa por aqui</Reveal>
        <Reveal as="p" delay={80}>O que dizem os clientes que já fazem parte da casa.</Reveal>
      </header>
      <ul className="reviews-grid">
        {reviews.map((r, i) => (
          <Reveal as="li" key={r.name} delay={i * 100} className="review">
            <blockquote>
              <p>{r.text}</p>
              <footer>
                <span className="review-avatar" aria-hidden="true">{r.name.split(' ').map((w) => w[0]).join('')}</span>
                <span><cite>{r.name}</cite><small>{r.role}</small></span>
              </footer>
            </blockquote>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
