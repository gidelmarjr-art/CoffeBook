import Hero from '../../components/Hero/Hero.jsx'
import Cardapio from '../../components/Cardapio/Cardapio.jsx'
import Agenda from '../../components/Agenda/Agenda.jsx'
import Carta from '../../components/Carta/Carta.jsx'
import Duvidas from '../../components/Duvidas/Duvidas.jsx'
import Pedidos from '../../components/Pedidos/Pedidos.jsx'

export default function Home() {
  return (
    <>
      <Hero />
      <Cardapio />
      <Agenda />
      <Carta />
      <Duvidas />
      <Pedidos />
    </>
  )
}
