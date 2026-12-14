import Hero from '../../components/Hero/Hero.jsx'
import Faixa from '../../components/Faixa/Faixa.jsx'
import Favoritos from '../../components/Favoritos/Favoritos.jsx'
import Historia from '../../components/Historia/Historia.jsx'
import Novidades from '../../components/Novidades/Novidades.jsx'
import Depoimentos from '../../components/Depoimentos/Depoimentos.jsx'
import Agenda from '../../components/Agenda/Agenda.jsx'
import Duvidas from '../../components/Duvidas/Duvidas.jsx'
import Pedidos from '../../components/Pedidos/Pedidos.jsx'

export default function Home() {
  return (
    <>
      <Hero />
      <Faixa />
      <Favoritos />
      <Historia />
      <Novidades />
      <Depoimentos />
      <Agenda />
      <Duvidas />
      <Pedidos />
    </>
  )
}
