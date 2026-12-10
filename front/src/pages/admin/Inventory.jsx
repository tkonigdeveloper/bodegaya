import { Search, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import Alert from '../../components/ui/Alert.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import Loader from '../../components/ui/Loader.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import useFetch from '../../hooks/useFetch.js'
import { inventoryService } from '../../services/bff.js'

const emptyMovement = { type: 'IN', productId: '', quantity: '', reason: '' }

function AlertCell({ item }) {
  if (item.availableStock <= 0) return <Badge tone="danger" icon={TriangleAlert}>Agotado</Badge>
  if (item.isLowStock) return <Badge tone="warning" icon={TriangleAlert}>Bajo</Badge>
  return <Badge tone="success">OK</Badge>
}

export default function Inventory() {
  const { data: inventory, loading, error, reload, setData } = useFetch(() => inventoryService.getAll())
  const [search, setSearch] = useState('')
  const [movement, setMovement] = useState(emptyMovement)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null) // { tone, text }

  const rows = useMemo(() => {
    const term = search.toLowerCase()
    return (inventory ?? []).filter((i) => i.name.toLowerCase().includes(term) || i.sku.toLowerCase().includes(term))
  }, [inventory, search])

  const alerts = (inventory ?? []).filter((i) => i.isLowStock).length

  const handleChange = (e) => setMovement({ ...movement, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const quantity = Number(movement.quantity)
    if (!movement.productId || !Number.isInteger(quantity) || quantity === 0 || !movement.reason.trim()) {
      setMessage({ tone: 'error', text: 'Completa producto, cantidad (entera, distinta de 0) y motivo' })
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const updated = await inventoryService.createMovement({ ...movement, quantity, reason: movement.reason.trim() })
      // Actualizamos solo la fila modificada, sin volver a pedir toda la tabla
      setData((current) => current.map((i) => (i.id === updated.id ? updated : i)))
      setMessage({ tone: 'success', text: `Listo: ${updated.name} ahora tiene ${updated.physicalStock} en bodega` })
      setMovement(emptyMovement)
    } catch (err) {
      setMessage({ tone: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Inventario"
        description="Disponible = Físico − Reservado. Los pedidos pendientes mantienen stock reservado."
        actions={alerts > 0 && <Badge tone="warning" icon={TriangleAlert}>{alerts} con stock bajo</Badge>}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar producto o SKU…"
                className="h-10 w-full rounded-lg border-0 pl-9 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
          </div>
          {loading ? (
            <Loader />
          ) : error ? (
            <div className="p-4"><ErrorState error={error} onRetry={reload} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3 text-right">Físico</th>
                    <th className="px-4 py-3 text-right">Reservado</th>
                    <th className="px-4 py-3 text-right">Disponible</th>
                    <th className="px-4 py-3 text-right">Mínimo</th>
                    <th className="px-4 py-3">Alerta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((item) => (
                    <tr key={item.id} className={item.isLowStock ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">{item.sku}</td>
                      <td className="min-w-48 px-4 py-3 font-medium text-slate-900">{item.name}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{item.physicalStock}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-500">{item.reservedStock}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">{item.availableStock}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-500">{item.minStock}</td>
                      <td className="px-4 py-3"><AlertCell item={item} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">Sin resultados para “{search}”.</p>}
            </div>
          )}
        </Card>

        <Card className="h-fit p-5">
          <h2 className="font-semibold text-slate-900">Registrar movimiento</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <fieldset className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {[
                { value: 'IN', label: 'Entrada' },
                { value: 'ADJUST', label: 'Ajuste' },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`cursor-pointer rounded-md py-1.5 text-center text-sm font-medium ${
                    movement.type === opt.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <input type="radio" name="type" value={opt.value} checked={movement.type === opt.value} onChange={handleChange} className="sr-only" />
                  {opt.label}
                </label>
              ))}
            </fieldset>
            <Field as="select" label="Producto" name="productId" value={movement.productId} onChange={handleChange}>
              <option value="">Selecciona…</option>
              {(inventory ?? []).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.sku} · {i.name}
                </option>
              ))}
            </Field>
            <Field
              label="Cantidad"
              name="quantity"
              type="number"
              step="1"
              min={movement.type === 'IN' ? 1 : undefined}
              placeholder={movement.type === 'IN' ? '20' : '-2'}
              value={movement.quantity}
              onChange={handleChange}
              hint={movement.type === 'ADJUST' ? 'Usa negativo para mermas (ej: -2)' : 'Unidades que ingresan a bodega'}
            />
            <Field label="Motivo" name="reason" placeholder={movement.type === 'IN' ? 'Compra mayorista' : 'Producto dañado'} value={movement.reason} onChange={handleChange} />
            <Alert tone={message?.tone}>{message?.text}</Alert>
            <Button type="submit" className="w-full" loading={saving}>
              Registrar
            </Button>
          </form>
        </Card>
      </div>
    </>
  )
}
