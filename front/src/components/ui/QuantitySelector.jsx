import { Minus, Plus } from 'lucide-react'

// Selector - [n] + reutilizado en tarjetas, detalle y carrito
export default function QuantitySelector({ value, onChange, max = Infinity, min = 0, size = 'md' }) {
  const box = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  return (
    <div className="inline-flex items-center rounded-lg ring-1 ring-inset ring-slate-300 bg-white">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className={`${box} grid place-items-center rounded-l-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40`}
        aria-label="Quitar uno"
      >
        <Minus className="size-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-slate-900" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={`${box} grid place-items-center rounded-r-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40`}
        aria-label="Agregar uno"
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}
