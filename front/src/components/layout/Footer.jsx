import { Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../ui/Logo.jsx'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-950 text-brand-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Logo inverse />
          <p className="mt-4 max-w-xs text-sm text-brand-300">
            Catálogo con stock real y pedidos confirmados por WhatsApp, para almacenes y pequeños comercios.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Navegación</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white">Inicio</Link></li>
            <li><Link to="/catalogo" className="hover:text-white">Catálogo</Link></li>
            <li><Link to="/login" className="hover:text-white">Acceso vendedores</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Contacto</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center gap-2"><MessageCircle className="size-4" /> +56 9 0000 0000</li>
            <li className="flex items-center gap-2"><Mail className="size-4" /> contacto@bodegaya.cl</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-brand-400">
        © {YEAR} BodegaYa · Proyecto final Bootcamp
      </div>
    </footer>
  )
}
