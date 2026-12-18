import { html } from '../../view.js'

export function SymbolIcon({ name, size = 20, className = '' }) {
  return html`<span class="${'material-symbols-rounded ' + className}"
    style="${{ '--icon-size': size + 'px' }}" aria-hidden="true">${name}</span>`
}

export const TrashIcon = props => SymbolIcon({ ...props, name: 'delete' })
export const DownloadIcon = props => SymbolIcon({ ...props, name: 'download' })
export const RefreshIcon = props => SymbolIcon({ ...props, name: 'refresh' })
export const PlusIcon = props => SymbolIcon({ ...props, name: 'add' })
export const EditIcon = props => SymbolIcon({ ...props, name: 'edit' })
export const ArrowLeftIcon = props => SymbolIcon({ ...props, name: 'arrow_back' })
export const ArrowUpIcon = props => SymbolIcon({ ...props, name: 'arrow_upward' })
export const ArrowDownIcon = props => SymbolIcon({ ...props, name: 'arrow_downward' })
export const CheckIcon = props => SymbolIcon({ ...props, name: 'check' })
export const CloseIcon = props => SymbolIcon({ ...props, name: 'close' })
export const SearchIcon = props => SymbolIcon({ ...props, name: 'search' })
export const HomeIcon = props => SymbolIcon({ ...props, name: 'dashboard' })
export const ClipboardListIcon = props => SymbolIcon({ ...props, name: 'assignment' })
export const MapPinIcon = props => SymbolIcon({ ...props, name: 'location_on' })
export const BarChartIcon = props => SymbolIcon({ ...props, name: 'bar_chart' })
export const DatabaseIcon = props => SymbolIcon({ ...props, name: 'database' })
export const UsersIcon = props => SymbolIcon({ ...props, name: 'groups' })
export const LandmarkIcon = props => SymbolIcon({ ...props, name: 'account_balance' })
