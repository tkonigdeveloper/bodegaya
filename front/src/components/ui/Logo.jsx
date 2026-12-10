import { Store } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ inverse = false, to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <span className={`grid size-9 place-items-center rounded-lg ${inverse ? 'bg-white/10' : 'bg-brand-800'}`}>
        <Store className="size-5 text-white" aria-hidden />
      </span>
      <span className={`text-lg font-semibold tracking-tight ${inverse ? 'text-white' : 'text-brand-900'}`}>
        Bodega<span className="text-accent-500">Ya</span>
      </span>
    </Link>
  )
}
