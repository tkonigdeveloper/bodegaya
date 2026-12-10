import { Clock, StickyNote } from 'lucide-react'
import { ORDER_STATUS } from '../../config.js'
import { formatDate, formatPhone, formatPrice } from '../../utils/format.js'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import Card from '../ui/Card.jsx'

// Tarjeta de un pedido en el panel. Las acciones solo aparecen si está PENDIENTE.
export default function OrderCard({ order, onConfirm, onCancel, busy }) {
  const status = ORDER_STATUS[order.status]
  const isPending = order.status === 'PENDING'

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-semibold text-brand-800">{order.code}</p>
          <p className="mt-1 font-medium text-slate-900">{order.customerName}</p>
          <a href={`https://wa.me/${order.customerPhone}`} target="_blank" rel="noreferrer" className="text-sm text-brand-700 hover:underline">
            {formatPhone(order.customerPhone)}
          </a>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>

      <ul className="mt-4 space-y-1 border-t border-dashed border-slate-200 pt-4 text-sm text-slate-700">
        {order.items.map((item) => (
          <li key={item.productId} className="flex justify-between gap-2">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span className="tabular-nums text-slate-500">{formatPrice(item.unitPriceCents * item.quantity)}</span>
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
          <StickyNote className="size-4" /> {order.notes}
        </p>
      )}
      <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
        <Clock className="size-3.5" /> {formatDate(order.createdAt)}
      </p>

      <div className="min-h-4 flex-1" />
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <span className="text-lg font-semibold tabular-nums text-slate-900">{formatPrice(order.totalCents)}</span>
        {isPending && (
          <div className="flex gap-2">
            <Button size="sm" variant="danger" onClick={() => onCancel(order)} disabled={busy}>
              Cancelar
            </Button>
            <Button size="sm" onClick={() => onConfirm(order)} loading={busy}>
              Confirmar pago
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
