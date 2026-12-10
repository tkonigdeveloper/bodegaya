import { Boxes, ClipboardList, ExternalLink, LogOut, PlusCircle, UserRound } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'
import { initials } from '../../utils/format.js'
import Logo from '../ui/Logo.jsx'

const items = [
  { to: '/admin/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/admin/inventario', label: 'Inventario', icon: Boxes },
  { to: '/publicaciones/nueva', label: 'Nueva publicación', icon: PlusCircle },
  { to: '/perfil', label: 'Mi perfil', icon: UserRound },
]

const itemClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-white/10 text-white' : 'text-brand-200 hover:bg-white/5 hover:text-white'
  }`

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="flex h-full flex-col bg-brand-900 px-4 py-6">
      <div className="px-2">
        <Logo inverse to="/admin/pedidos" />
      </div>
      <p className="mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-brand-400">Panel vendedor</p>
      <nav className="mt-2 flex-1 space-y-1" onClick={onNavigate}>
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={itemClass}>
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        ))}
        <NavLink to="/catalogo" className={itemClass}>
          <ExternalLink className="size-5" aria-hidden />
          Ver tienda
        </NavLink>
      </nav>

      <div className="border-t border-white/10 pt-4">
        <div className="flex items-center gap-3 px-2">
          <span className="grid size-9 place-items-center rounded-full bg-accent-500 text-sm font-semibold text-brand-950">
            {initials(user?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs text-brand-300">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className={`${itemClass({ isActive: false })} mt-3 w-full`}>
          <LogOut className="size-5" aria-hidden />
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
