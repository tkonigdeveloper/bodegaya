import { CheckCircle2, MessageCircle, ShoppingCart, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import useCart from '../../hooks/useCart.js'
import { orderService } from '../../services/bff.js'
import { formatPrice } from '../../utils/format.js'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Field from '../ui/Field.jsx'
import CartItem from './CartItem.jsx'

const emptyForm = { customerName: '', customerPhone: '', notes: '' }

// Panel lateral del pedido: revisar productos, datos del cliente y enviar por WhatsApp.
// Al enviar, el backend reserva el stock y devuelve el link de WhatsApp con el mensaje listo.
export default function CartDrawer() {
  const { items, quote, quoting, quoteError, isOpen, close, setQuantity, clear } = useCart()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [sentOrder, setSentOrder] = useState(null)

  // Cerrar con la tecla Escape
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, close])

  if (!isOpen) return null

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const next = {}
    if (form.customerName.trim().length < 3) next.customerName = 'Ingresa tu nombre'
    if (!/^56\d{9}$/.test(form.customerPhone.replace(/\D/g, '')))
      next.customerPhone = 'Formato: 56 9 1234 5678'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSending(true)
    setSubmitError('')
    try {
      const order = await orderService.sendWhatsapp({
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.replace(/\D/g, ''),
        notes: form.notes.trim(),
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      })
      setSentOrder(order)
      clear()
      setForm(emptyForm)
      window.open(order.whatsappUrl, '_blank', 'noopener')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleClose = () => {
    setSentOrder(null)
    close()
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Tu pedido">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={handleClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Tu pedido</h2>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600" aria-label="Cerrar">
            <X className="size-5" />
          </button>
        </header>

        {sentOrder ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <CheckCircle2 className="size-12 text-emerald-600" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Pedido {sentOrder.code} reservado</h3>
            <p className="mt-2 text-sm text-slate-500">
              Guardamos tu stock por {formatPrice(sentOrder.totalCents)}. Envía el mensaje por WhatsApp para que la tienda lo confirme.
            </p>
            <a
              href={sentOrder.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <MessageCircle className="size-4" /> Abrir WhatsApp
            </a>
            <Button variant="ghost" className="mt-2" onClick={handleClose}>
              Seguir comprando
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 p-5">
            <EmptyState
              icon={ShoppingCart}
              title="Tu pedido está vacío"
              description="Agrega productos desde el catálogo para armar tu pedido."
              action={<Button to="/catalogo" onClick={close}>Ir al catálogo</Button>}
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden" noValidate>
            <div className="flex-1 overflow-y-auto px-5">
              <ul className="divide-y divide-slate-100">
                {items.map((item) => (
                  <CartItem key={item.productId} item={item} onChange={setQuantity} />
                ))}
              </ul>

              <div className="space-y-4 border-t border-slate-200 py-5">
                <h3 className="text-sm font-semibold text-slate-900">Tus datos</h3>
                <Field label="Nombre" name="customerName" placeholder="Juan Pérez" value={form.customerName} onChange={handleChange} error={errors.customerName} />
                <Field label="Teléfono" name="customerPhone" type="tel" placeholder="56912345678" value={form.customerPhone} onChange={handleChange} error={errors.customerPhone} />
                <Field label="Nota (opcional)" name="notes" as="textarea" placeholder="Retiro hoy 18:00" value={form.notes} onChange={handleChange} />
              </div>
            </div>

            <footer className="space-y-3 border-t border-slate-200 bg-slate-50 px-5 py-4">
              {(quoteError || submitError) && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">{submitError || quoteError}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Total</span>
                <span className="text-xl font-semibold tabular-nums text-slate-900">
                  {quoting || !quote ? '…' : formatPrice(quote.totalCents)}
                </span>
              </div>
              <Button type="submit" variant="whatsapp" size="lg" className="w-full" icon={MessageCircle} loading={sending} disabled={Boolean(quoteError)}>
                Enviar pedido por WhatsApp
              </Button>
              <p className="text-center text-xs text-slate-500">El stock queda reservado hasta que la tienda confirme el pago.</p>
            </footer>
          </form>
        )}
      </aside>
    </div>
  )
}
