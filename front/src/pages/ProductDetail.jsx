import { ArrowLeft, PackageX, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductGrid from '../components/product/ProductGrid.jsx'
import ProductImage from '../components/product/ProductImage.jsx'
import StockBadge from '../components/product/StockBadge.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Loader from '../components/ui/Loader.jsx'
import QuantitySelector from '../components/ui/QuantitySelector.jsx'
import useCart from '../hooks/useCart.js'
import useFetch from '../hooks/useFetch.js'
import useToast from '../hooks/useToast.js'
import { catalogService } from '../services/bff.js'
import { formatPrice } from '../utils/format.js'

// La `key` hace que al navegar a otro producto el estado (cantidad) parta de cero
export default function ProductDetailPage() {
  const { id } = useParams()
  return <ProductDetail key={id} id={id} />
}

function ProductDetail({ id }) {
  const { getQuantity, setQuantity, open } = useCart()
  const { notify } = useToast()
  const [qty, setQty] = useState(1)

  const { data: product, loading, error } = useFetch(() => catalogService.getById(id), [id])
  const { data: catalog } = useFetch(() => catalogService.getAll())

  if (loading) return <Loader />
  if (error)
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <EmptyState
          icon={PackageX}
          title="Producto no encontrado"
          description={error.message}
          action={<Button to="/catalogo">Volver al catálogo</Button>}
        />
      </div>
    )

  const inCart = getQuantity(product.id)
  const maxToAdd = product.availableStock - inCart
  const related = (catalog ?? []).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)

  const handleAdd = () => {
    setQuantity(product, inCart + qty)
    notify(`Agregaste ${qty} × ${product.name}`)
    setQty(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-32 sm:px-6 lg:px-8">
      <Link to="/catalogo" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
        <ArrowLeft className="size-4" /> Volver al catálogo
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
          <ProductImage src={product.imageUrl} alt={product.name} category={product.category} />
        </div>

        <div className="flex flex-col">
          <p className="text-sm font-medium uppercase tracking-wide text-brand-600">{product.category}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{product.name}</h1>
          <p className="mt-2 font-mono text-sm text-slate-500">SKU: {product.sku}</p>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-3xl font-semibold tabular-nums text-slate-900">{formatPrice(product.priceCents)}</span>
            <StockBadge availableStock={product.availableStock} isLowStock={product.isLowStock} />
          </div>

          {product.description && <p className="mt-6 leading-relaxed text-slate-600">{product.description}</p>}

          <div className="mt-8 rounded-xl bg-slate-50 p-5 ring-1 ring-slate-200">
            {maxToAdd > 0 ? (
              <div className="flex flex-wrap items-center gap-3">
                <QuantitySelector value={qty} min={1} max={maxToAdd} onChange={setQty} />
                <Button size="lg" icon={ShoppingCart} onClick={handleAdd}>
                  Agregar al pedido
                </Button>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                {product.availableStock <= 0 ? 'Este producto está agotado por ahora.' : 'Ya tienes en tu pedido todo el stock disponible.'}
              </p>
            )}
            {inCart > 0 && (
              <p className="mt-3 text-sm text-slate-500">
                Tienes {inCart} en tu pedido ·{' '}
                <button onClick={open} className="font-medium text-brand-700 hover:underline">
                  ver pedido
                </button>
              </p>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-semibold tracking-tight text-slate-900">Productos relacionados</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
