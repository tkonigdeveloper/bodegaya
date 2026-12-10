import { Trash2 } from 'lucide-react'
import { formatPrice } from '../../utils/format.js'
import ProductImage from '../product/ProductImage.jsx'
import QuantitySelector from '../ui/QuantitySelector.jsx'

export default function CartItem({ item, onChange }) {
  const product = { id: item.productId, ...item }
  return (
    <li className="flex gap-3 py-4">
      <div className="w-16 shrink-0 overflow-hidden rounded-lg">
        <ProductImage alt={item.name} category={item.category} />
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex justify-between gap-2">
          <p className="text-sm font-medium text-slate-900">{item.name}</p>
          <p className="text-sm font-semibold tabular-nums text-slate-900">{formatPrice(item.priceCents * item.quantity)}</p>
        </div>
        <div className="flex items-center justify-between">
          <QuantitySelector size="sm" value={item.quantity} min={1} max={item.availableStock} onChange={(q) => onChange(product, q)} />
          <button onClick={() => onChange(product, 0)} className="text-slate-400 hover:text-rose-600" aria-label={`Quitar ${item.name}`}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </li>
  )
}
