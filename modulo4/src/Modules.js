import { view } from './view.js'
import { IndicadoresView } from './components/Indicadores/IndicadoresView.js'
import { BasesView } from './components/Bases/BasesView.js'
import { CampoView } from './components/Campo/CampoView.js'
import { ComunitariosView } from './components/Comunitarios/ComunitariosView.js'
import { FontesView } from './components/Fontes/FontesView.js'

export default function Modules({ page, notify, version }) {
  if (page === 'indicadores') return view(IndicadoresView, { notify, version })
  if (page === 'bases') return view(BasesView, { notify, version })
  if (page === 'campo') return view(CampoView, { notify, version })
  if (page === 'comunitarios') return view(ComunitariosView, { notify, version })
  if (page === 'fontes') return view(FontesView, { notify, version })
  return null
}
