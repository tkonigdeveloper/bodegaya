import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../config.js'
import { orderService } from '../services/bff.js'
import { storage } from '../utils/storage.js'

// Estado global del pedido (carrito). El cliente no necesita cuenta.
// El total oficial lo calcula el backend con POST /bff/orders/quote.
export const CartContext = createContext(null)

const readCart = () => storage.get(STORAGE_KEYS.cart, [])

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  const [isOpen, setIsOpen] = useState(false)
  const [quoteResult, setQuoteResult] = useState({ key: null, quote: null, error: null })

  // Persistir el carrito en cada cambio
  useEffect(() => {
    storage.set(STORAGE_KEYS.cart, items)
  }, [items])

  // Cada vez que cambia el carrito, el backend calcula el total (POST /bff/orders/quote)
  const itemsKey = JSON.stringify(items.map(({ productId, quantity }) => ({ productId, quantity })))

  useEffect(() => {
    const payload = JSON.parse(itemsKey)
    if (payload.length === 0) return
    let ignore = false
    orderService
      .quote(payload)
      .then((quote) => !ignore && setQuoteResult({ key: itemsKey, quote, error: null }))
      .catch((err) => !ignore && setQuoteResult({ key: itemsKey, quote: null, error: err.message }))
    return () => {
      ignore = true
    }
  }, [itemsKey])

  const isEmpty = items.length === 0
  const quoteIsCurrent = quoteResult.key === itemsKey
  const quote = !isEmpty && quoteIsCurrent ? quoteResult.quote : null
  const quoteError = !isEmpty && quoteIsCurrent ? quoteResult.error : null
  const quoting = !isEmpty && !quoteIsCurrent

  // Fija la cantidad de un producto (0 lo quita). Nunca supera el stock disponible.
  const setQuantity = useCallback((product, quantity) => {
    const qty = Math.max(0, Math.min(quantity, product.availableStock))
    setItems((current) => {
      const exists = current.some((i) => i.productId === product.id)
      if (qty === 0) return current.filter((i) => i.productId !== product.id)
      if (exists) return current.map((i) => (i.productId === product.id ? { ...i, quantity: qty } : i))
      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          priceCents: product.priceCents,
          availableStock: product.availableStock,
          quantity: qty,
        },
      ]
    })
  }, [])

  const getQuantity = useCallback(
    (productId) => items.find((i) => i.productId === productId)?.quantity ?? 0,
    [items],
  )

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      quote,
      quoting,
      quoteError,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      setQuantity,
      getQuantity,
      clear,
    }),
    [items, quote, quoting, quoteError, isOpen, setQuantity, getQuantity, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
