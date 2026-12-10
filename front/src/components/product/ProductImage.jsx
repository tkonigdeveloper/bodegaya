import { Cookie, CupSoda, Package, SprayCan, Wheat } from 'lucide-react'

// Si el producto no tiene imagen, muestra un ícono según su categoría
const byCategory = {
  Bebidas: { icon: CupSoda, bg: 'from-sky-50 to-brand-100', fg: 'text-brand-600' },
  Despensa: { icon: Wheat, bg: 'from-amber-50 to-orange-100', fg: 'text-amber-700' },
  Snacks: { icon: Cookie, bg: 'from-rose-50 to-orange-50', fg: 'text-rose-600' },
  Limpieza: { icon: SprayCan, bg: 'from-teal-50 to-emerald-100', fg: 'text-teal-700' },
}

export default function ProductImage({ src, alt, category, className = '' }) {
  if (src) {
    return <img src={src} alt={alt} className={`aspect-[4/3] w-full object-cover ${className}`} loading="lazy" />
  }
  const style = byCategory[category] ?? { icon: Package, bg: 'from-slate-50 to-slate-100', fg: 'text-slate-500' }
  const Icon = style.icon
  return (
    <div className={`grid aspect-[4/3] w-full place-items-center bg-gradient-to-br ${style.bg} ${className}`} role="img" aria-label={alt}>
      <Icon className={`size-1/4 ${style.fg}`} strokeWidth={1.25} aria-hidden />
    </div>
  )
}
