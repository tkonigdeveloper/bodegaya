import { ArrowRight, MessageCircle, PackageCheck, ShieldCheck, ShoppingBasket } from 'lucide-react'
import ProductGrid from '../components/product/ProductGrid.jsx'
import Button from '../components/ui/Button.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import Loader from '../components/ui/Loader.jsx'
import useAuth from '../hooks/useAuth.js'
import useFetch from '../hooks/useFetch.js'
import { catalogService } from '../services/bff.js'

const steps = [
  { icon: ShoppingBasket, title: 'Elige tus productos', text: 'Revisa el catálogo con el stock disponible en tiempo real.' },
  { icon: ShieldCheck, title: 'Reservamos tu stock', text: 'Al enviar el pedido, los productos quedan apartados para ti.' },
  { icon: MessageCircle, title: 'Confirma por WhatsApp', text: 'Se abre WhatsApp con tu pedido listo para enviar a la tienda.' },
]

// Componente pequeño reutilizado con .map() para cada paso
function StepCard({ icon: Icon, title, text, index }) {
  return (
    <div className="rounded-xl bg-white p-6 ring-1 ring-slate-200">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-700">
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Paso {index + 1}</span>
      </div>
      <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  )
}

export default function Home() {
  const { isAuthenticated } = useAuth()
  const { data: products, loading, error, reload } = useFetch(() => catalogService.getAll())

  // Destacados: los primeros 4 productos con stock
  const featured = (products ?? []).filter((p) => p.availableStock > 0).slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-900">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-100 ring-1 ring-white/15">
              <PackageCheck className="size-3.5 text-accent-400" /> Stock real, sin sobreventa
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Tu almacén, con stock real y pedidos por WhatsApp
            </h1>
            <p className="mt-5 max-w-lg text-lg text-brand-200">
              Publica tus productos, recibe pedidos con el stock ya reservado y confírmalos desde un solo panel.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/catalogo" variant="inverse" size="lg">
                Ver catálogo <ArrowRight className="size-4" />
              </Button>
              <Button
                to={isAuthenticated ? '/admin/pedidos' : '/login'}
                size="lg"
                className="bg-white/10 ring-1 ring-inset ring-white/20 hover:bg-white/15"
              >
                Soy vendedor
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">¿Cómo funciona?</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <StepCard key={step.title} {...step} index={index} />
          ))}
        </div>
      </section>

      {/* Destacados */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Productos destacados</h2>
          <Button to="/catalogo" variant="ghost">
            Ver todo <ArrowRight className="size-4" />
          </Button>
        </div>
        {loading ? <Loader /> : error ? <ErrorState error={error} onRetry={reload} /> : <ProductGrid products={featured} />}
      </section>
    </>
  )
}
