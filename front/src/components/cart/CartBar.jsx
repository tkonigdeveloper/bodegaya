import { ShoppingCart } from 'lucide-react'
import useCart from '../../hooks/useCart.js'
import { formatPrice } from '../../utils/format.js'
import Button from '../ui/Button.jsx'

// Barra fija inferior que resume el pedido mientras el cliente navega
export default function CartBar() {
  const { count, quote, quoting, isOpen, open } = useCart()
  if (count === 0 || isOpen) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-xl bg-brand-900 px-5 py-3 text-white shadow-2xl ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <ShoppingCart className="size-5 text-accent-400" aria-hidden />
          <div className="text-sm">
            <p className="font-medium">
              Tu pedido: {count} {count === 1 ? 'producto' : 'productos'}
            </p>
            <p className="text-brand-300">
              Total: <span className="font-semibold text-white tabular-nums">{quoting || !quote ? '…' : formatPrice(quote.totalCents)}</span>
            </p>
          </div>
        </div>
        <Button variant="inverse" onClick={open}>
          Revisar y enviar
        </Button>
      </div>
    </div>
  )
}
