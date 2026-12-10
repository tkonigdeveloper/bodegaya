import { ClipboardList, Mail, Package, Phone, Plus, TriangleAlert } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import useFetch from '../../hooks/useFetch.js'
import { orderService, profileService } from '../../services/bff.js'
import { formatPhone, formatPrice, initials } from '../../utils/format.js'

export default function Profile() {
  const { data, loading, error, reload } = useFetch(() => profileService.get())
  const { data: pending } = useFetch(() => orderService.getByStatus('PENDING'))

  if (loading) return <Loader />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { user, products } = data
  const lowStock = products.filter((p) => p.isLowStock).length

  return (
    <>
      <PageHeader title="Mi perfil" />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="h-fit p-6 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-brand-800 text-2xl font-semibold text-white">
            {initials(user.name)}
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">{user.name}</h2>
          <Badge tone="brand" className="mt-2">{user.role === 'ADMIN' ? 'Administrador' : 'Vendedor'}</Badge>
          <ul className="mt-6 space-y-2 border-t border-slate-100 pt-6 text-left text-sm text-slate-600">
            <li className="flex items-center gap-2"><Mail className="size-4 text-slate-400" /> {user.email}</li>
            {user.phone && <li className="flex items-center gap-2"><Phone className="size-4 text-slate-400" /> {formatPhone(user.phone)}</li>}
          </ul>
        </Card>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Publicaciones" value={products.length} icon={Package} />
            <StatCard label="Pedidos pendientes" value={pending?.length ?? '–'} icon={ClipboardList} tone="success" />
            <StatCard label="Con stock bajo" value={lowStock} icon={TriangleAlert} tone="warning" />
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h2 className="font-semibold text-slate-900">Mis publicaciones</h2>
              <Button to="/publicaciones/nueva" size="sm" icon={Plus}>
                Nueva publicación
              </Button>
            </div>
            {products.length === 0 ? (
              <div className="p-4">
                <EmptyState icon={Package} title="Aún no tienes publicaciones" description="Crea tu primer producto para que aparezca en el catálogo." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Producto</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3 text-right">Precio</th>
                      <th className="px-4 py-3 text-right">Disponible</th>
                      <th className="px-4 py-3">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.sku}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatPrice(p.priceCents)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{p.availableStock}</td>
                        <td className="px-4 py-3">
                          <Badge tone={p.isActive ? 'success' : 'neutral'}>{p.isActive ? 'Visible' : 'Oculto'}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
