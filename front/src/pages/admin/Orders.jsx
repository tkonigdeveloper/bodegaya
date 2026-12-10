import { ClipboardList, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import OrderCard from '../../components/orders/OrderCard.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Loader from '../../components/ui/Loader.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { ORDER_STATUS } from '../../config.js'
import useFetch from '../../hooks/useFetch.js'
import { orderService } from '../../services/bff.js'

const tabs = Object.entries(ORDER_STATUS).map(([value, { tab }]) => ({ value, label: tab }))

export default function Orders() {
  const [status, setStatus] = useState('PENDING')
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState(null) // { tone, text }
  const { data: orders, loading, error, reload } = useFetch(() => orderService.getByStatus(status), [status])

  // Confirmar o cancelar y luego recargar la lista
  const runAction = async (order, action, successMessage) => {
    setBusyId(order.id)
    setMessage(null)
    try {
      await action(order.id)
      setMessage({ tone: 'success', text: successMessage })
      reload()
    } catch (err) {
      setMessage({ tone: 'error', text: err.message })
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirm = (order) => runAction(order, orderService.confirm, `${order.code} confirmado: se descontó el stock`)

  const handleCancel = (order) => runAction(order, orderService.cancel, `${order.code} cancelado: stock liberado`)

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Confirma el pago para descontar stock, o cancela para liberar la reserva."
        actions={
          <Button variant="secondary" icon={RefreshCw} onClick={reload}>
            Actualizar
          </Button>
        }
      />

      <div className="mb-6 flex gap-1 rounded-lg bg-slate-100 p-1 sm:inline-flex">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatus(tab.value)}
            className={`flex-1 rounded-md px-4 py-1.5 text-sm font-medium transition ${
              status === tab.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
            {status === tab.value && orders && !loading && <span className="ml-1.5 text-slate-400">({orders.length})</span>}
          </button>
        ))}
      </div>

      {message && (
        <div className="mb-6">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {loading ? (
        <Loader label="Cargando pedidos…" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Sin pedidos en este estado" description="Cuando un cliente envíe un pedido por WhatsApp aparecerá aquí." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onConfirm={handleConfirm} onCancel={handleCancel} busy={busyId === order.id} />
          ))}
        </div>
      )}
    </>
  )
}
