import Badge from '../ui/Badge.jsx'

export default function StockBadge({ availableStock, isLowStock }) {
  if (availableStock <= 0) return <Badge tone="danger">Agotado</Badge>
  if (isLowStock) return <Badge tone="warning">Quedan {availableStock}</Badge>
  return <Badge tone="success">{availableStock} disponibles</Badge>
}
