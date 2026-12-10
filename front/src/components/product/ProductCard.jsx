import { Link } from 'react-router-dom'
import useCart from '../../hooks/useCart.js'
import { formatPrice } from '../../utils/format.js'
import QuantitySelector from '../ui/QuantitySelector.jsx'
import ProductImage from './ProductImage.jsx'
import StockBadge from './StockBadge.jsx'

// Tarjeta de producto. Se reutiliza en Home, Catálogo, Detalle (relacionados)
// y como vista previa en "Nueva publicación" (preview = true, sin acciones reales).
export default function ProductCard({ product, preview = false }) {
  const { getQuantity, setQuantity } = useCart()
  const quantity = preview ? 0 : getQuantity(product.id)
  const soldOut = product.availableStock <= 0
  const detailUrl = `/producto/${product.id}`

  const Wrapper = preview ? 'div' : Link

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 shadow-xs transition hover:shadow-md hover:ring-slate-300">
      <Wrapper {...(!preview && { to: detailUrl })} className="relative block overflow-hidden">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          category={product.category}
          className="transition duration-300 group-hover:scale-[1.02]"
        />
        {soldOut && <div className="absolute inset-0 bg-white/50" />}
      </Wrapper>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{product.category}</p>
          <Wrapper {...(!preview && { to: detailUrl })} className="mt-1 block font-medium text-slate-900 hover:text-brand-700">
            {product.name || 'Nombre del producto'}
          </Wrapper>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-semibold tabular-nums text-slate-900">{formatPrice(product.priceCents)}</span>
          <StockBadge availableStock={product.availableStock} isLowStock={product.isLowStock} />
        </div>

        <div className="mt-auto flex items-center justify-between pt-1">
          <QuantitySelector
            size="sm"
            value={quantity}
            max={product.availableStock}
            onChange={(qty) => !preview && setQuantity(product, qty)}
          />
          {!preview && (
            <Link to={detailUrl} className="text-sm font-medium text-brand-700 hover:text-brand-900">
              Ver detalle
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
