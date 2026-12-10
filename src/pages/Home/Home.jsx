import Hero from '../../components/Hero/Hero.jsx'
import Favoritos from '../../components/Favoritos/Favoritos.jsx'
import Historia from '../../components/Historia/Historia.jsx'
import Agenda from '../../components/Agenda/Agenda.jsx'
import Depoimentos from '../../components/Depoimentos/Depoimentos.jsx'
import Duvidas from '../../components/Duvidas/Duvidas.jsx'
import Pedidos from '../../components/Pedidos/Pedidos.jsx'

export default function Home() {
  return (
    <>
      <Hero />
      <Favoritos />
      <Historia />
      <Agenda />
      <Depoimentos />
      <Duvidas />
      <Pedidos />
    </>
  )
}
