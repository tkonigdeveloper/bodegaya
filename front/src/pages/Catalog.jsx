import { Search, SearchX } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/product/ProductGrid.jsx'
import ProductGridSkeleton from '../components/product/ProductGridSkeleton.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import useFetch from '../hooks/useFetch.js'
import { catalogService } from '../services/bff.js'

// Galería de publicaciones. La búsqueda y la categoría viven en la URL
// (?q=agua&categoria=Bebidas) para poder compartir o volver al mismo filtro.
export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const category = params.get('categoria') ?? ''

  const { data: products, loading, error, reload } = useFetch(() => catalogService.getAll())

  const categories = useMemo(
    () => [...new Set((products ?? []).map((p) => p.category).filter(Boolean))].sort(),
    [products],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (products ?? []).filter(
      (p) =>
        (!category || p.category === category) &&
        (!term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)),
    )
  }, [products, search, category])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const chip = (active) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      active ? 'bg-brand-800 text-white' : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50'
    }`

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-32 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Catálogo</h1>
        <p className="mt-1 text-slate-500">Arma tu pedido y envíalo por WhatsApp. El stock se reserva al enviarlo.</p>
      </div>

      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Buscar por nombre o SKU…"
            className="h-12 w-full rounded-xl border-0 bg-white pl-11 pr-4 text-sm shadow-xs ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={chip(!category)} onClick={() => updateParam('categoria', '')}>
            Todo
          </button>
          {categories.map((c) => (
            <button key={c} className={chip(category === c)} onClick={() => updateParam('categoria', c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No encontramos productos"
          description="Prueba con otro nombre o quita el filtro de categoría."
          action={<Button variant="secondary" onClick={() => setParams({})}>Limpiar filtros</Button>}
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500">{filtered.length} productos</p>
          <ProductGrid products={filtered} />
        </>
      )}
    </div>
  )
}
