import './MenuPreview.css'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal.jsx'
import MenuSheet from '../MenuSheet/MenuSheet.jsx'
import { ArrowRight } from '../Icons/Icons.jsx'
import { menuPages } from '../../data/menu.js'

// Prévia do cardápio: o começo da primeira folha de verdade, que some num desfoque.
// O quanto aparece é a altura de .menu-preview no CSS.
const blocks = menuPages[0].blocks.slice(0, 4)

export default function MenuPreview() {
  return (
    <Reveal>
      <Link to="/cardapio" className="menu-preview" aria-label="Ver o cardápio completo">
        <div className="menu-preview-sheet" aria-hidden="true"><MenuSheet blocks={blocks} /></div>
        <div className="menu-preview-fade" aria-hidden="true" />
        <span className="btn">Ver o cardápio completo <ArrowRight size={18} /></span>
      </Link>
    </Reveal>
  )
}
