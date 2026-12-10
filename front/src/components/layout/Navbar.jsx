import { LayoutDashboard, Menu, ShoppingCart, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'
import useCart from '../../hooks/useCart.js'
import Button from '../ui/Button.jsx'
import Logo from '../ui/Logo.jsx'

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo' },
]

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'text-brand-800 bg-brand-50' : 'text-slate-600 hover:text-slate-900'
  }`

export default function Navbar() {
  const { isAuthenticated, user } = useAuth()
  const { count, open } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={open}
            className="relative grid size-10 place-items-center rounded-lg text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
            aria-label={`Ver pedido (${count} productos)`}
          >
            <ShoppingCart className="size-5" />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-brand-800 px-1 text-[11px] font-semibold text-white">
                {count}
              </span>
            )}
          </button>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <Button to="/admin/pedidos" icon={LayoutDashboard}>
                Panel de {user?.name?.split(' ')[0]}
              </Button>
            ) : (
              <>
                <Button to="/login" variant="ghost">
                  Ingresar
                </Button>
                <Button to="/registro">Crear cuenta</Button>
              </>
            )}
          </div>

          <button
            className="grid size-10 place-items-center rounded-lg text-slate-600 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="space-y-1 border-t border-slate-200 px-4 py-3 md:hidden" onClick={() => setMobileOpen(false)}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={(s) => `block ${linkClass(s)}`}>
              {l.label}
            </NavLink>
          ))}
          <div className="flex gap-2 pt-2">
            {isAuthenticated ? (
              <Button to="/admin/pedidos" className="flex-1">
                Ir al panel
              </Button>
            ) : (
              <>
                <Button to="/login" variant="secondary" className="flex-1">
                  Ingresar
                </Button>
                <Button to="/registro" className="flex-1">
                  Crear cuenta
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
