// "Backend" simulado que corre en el navegador.
// Responde con la MISMA forma que el contrato /bff/* del Hito 1, así las
// páginas no cambian cuando se conecte el backend real (VITE_USE_MOCK=false).
// Los datos se guardan en localStorage para que el flujo completo se pueda probar.
import { STORAGE_KEYS } from '../../config.js'
import { storage } from '../../utils/storage.js'
import { SEED_CATEGORIES, SEED_ORDERS, SEED_PRODUCTS, SEED_USERS, STORE_WHATSAPP } from './data.js'

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))

const fail = (status, message) => {
  throw { status, message }
}

function loadDb() {
  const saved = storage.get(STORAGE_KEYS.mockDb)
  if (saved) return saved
  const db = { users: SEED_USERS, products: SEED_PRODUCTS, orders: SEED_ORDERS, movements: [] }
  saveDb(db)
  return db
}

function saveDb(db) {
  storage.set(STORAGE_KEYS.mockDb, db)
}

const uid = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`

const available = (p) => p.physicalStock - p.reservedStock

// Formas públicas de cada recurso (lo que devolvería el backend)
const toPublicUser = ({ password: _password, ...user }) => user

const toCatalogItem = (p) => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  description: p.description,
  imageUrl: p.imageUrl,
  category: p.category,
  categoryId: p.categoryId,
  priceCents: p.priceCents,
  availableStock: available(p),
  isLowStock: available(p) <= p.minStock,
  isActive: p.isActive,
})

const toInventoryItem = (p) => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  physicalStock: p.physicalStock,
  reservedStock: p.reservedStock,
  availableStock: available(p),
  minStock: p.minStock,
  isLowStock: available(p) <= p.minStock,
})

function currentUser(db, token) {
  if (!token) fail(401, 'Debes iniciar sesión')
  const user = db.users.find((u) => `mock-token-${u.id}` === token)
  if (!user) fail(401, 'Sesión inválida o expirada')
  return user
}

function buildWhatsappUrl(order) {
  const lines = order.items.map((i) => `• ${i.quantity} x ${i.name}`).join('\n')
  const total = (order.totalCents / 100).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })
  const text =
    `Hola, soy ${order.customerName}. Quiero confirmar mi pedido ${order.code}:\n${lines}\n` +
    `Total: ${total}${order.notes ? `\nNota: ${order.notes}` : ''}`
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`
}

// Valida ítems del carrito y calcula el total (lo usan quote y whatsapp)
function priceItems(db, items) {
  if (!Array.isArray(items) || items.length === 0) fail(400, 'El pedido no tiene productos')
  const priced = items.map(({ productId, quantity }) => {
    const product = db.products.find((p) => p.id === productId && p.isActive)
    if (!product) fail(404, 'Uno de los productos ya no existe')
    if (!Number.isInteger(quantity) || quantity <= 0) fail(400, 'Cantidad inválida')
    return { product, quantity }
  })
  const totalCents = priced.reduce((sum, i) => sum + i.quantity * i.product.priceCents, 0)
  return { priced, totalCents }
}

export const mockServer = {
  // ---------- Auth ----------
  async login({ email, password }) {
    await delay()
    const db = loadDb()
    const user = db.users.find((u) => u.email.toLowerCase() === email?.toLowerCase())
    if (!user || user.password !== password) fail(401, 'Correo o contraseña incorrectos')
    return { token: `mock-token-${user.id}`, user: toPublicUser(user) }
  },

  async register({ name, email, password, phone }) {
    await delay()
    const db = loadDb()
    if (!name || !email || !password) fail(400, 'name, email y password son obligatorios')
    if (password.length < 8) fail(400, 'La contraseña debe tener al menos 8 caracteres')
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase()))
      fail(409, 'Ya existe una cuenta con ese correo')
    const user = { id: uid('u'), name, email, password, phone, role: 'SELLER' }
    db.users.push(user)
    saveDb(db)
    return { token: `mock-token-${user.id}`, user: toPublicUser(user) }
  },

  // ---------- Catálogo (público) ----------
  async getCatalog() {
    await delay()
    return loadDb().products.filter((p) => p.isActive).map(toCatalogItem)
  },

  async getProduct(id) {
    await delay()
    const product = loadDb().products.find((p) => p.id === id && p.isActive)
    if (!product) fail(404, 'Producto no encontrado')
    return toCatalogItem(product)
  },

  async getCategories() {
    await delay(100)
    return SEED_CATEGORIES
  },

  // ---------- Pedidos (público) ----------
  async quoteOrder({ items }) {
    await delay(150)
    const { priced, totalCents } = priceItems(loadDb(), items)
    const missing = priced.find(({ product, quantity }) => available(product) < quantity)
    if (missing) fail(409, `Stock insuficiente para "${missing.product.name}" (disponible: ${available(missing.product)})`)
    return {
      items: priced.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        quantity,
        unitPriceCents: product.priceCents,
        subtotalCents: product.priceCents * quantity,
      })),
      totalCents,
    }
  },

  async createWhatsappOrder({ customerName, customerPhone, notes, items }) {
    await delay()
    const db = loadDb()
    if (!customerName || !customerPhone) fail(400, 'Nombre y teléfono son obligatorios')
    const { priced, totalCents } = priceItems(db, items)
    // Igual que la transacción del backend: si un producto no alcanza, no se reserva nada
    const missing = priced.find(({ product, quantity }) => available(product) < quantity)
    if (missing) fail(409, `Stock insuficiente para "${missing.product.name}" (disponible: ${available(missing.product)})`)
    priced.forEach(({ product, quantity }) => {
      product.reservedStock += quantity
    })
    const nextNumber = 1001 + db.orders.filter((o) => o.code >= 'ORD-1001').length
    const order = {
      id: uid('o'),
      code: `ORD-${nextNumber}`,
      status: 'PENDING',
      customerName,
      customerPhone,
      notes: notes ?? '',
      createdAt: new Date().toISOString(),
      totalCents,
      items: priced.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        quantity,
        unitPriceCents: product.priceCents,
      })),
    }
    db.orders.unshift(order)
    saveDb(db)
    return { orderId: order.id, code: order.code, totalCents, whatsappUrl: buildWhatsappUrl(order) }
  },

  // ---------- Privadas ----------
  async getProfile(token) {
    await delay()
    const db = loadDb()
    const user = currentUser(db, token)
    const products = db.products.filter((p) => p.userId === user.id).reverse().map(toCatalogItem)
    return { user: toPublicUser(user), products }
  },

  async createProduct(token, data) {
    await delay()
    const db = loadDb()
    const user = currentUser(db, token)
    if (!data.name || !data.sku || !Number.isInteger(data.priceCents) || data.priceCents < 0)
      fail(400, 'sku, name y priceCents (entero >= 0) son obligatorios')
    if (db.products.some((p) => p.sku.toLowerCase() === data.sku.toLowerCase()))
      fail(409, 'Ya existe un producto con ese SKU')
    const product = {
      id: uid('p'),
      sku: data.sku.toUpperCase(),
      name: data.name,
      description: data.description ?? '',
      imageUrl: data.imageUrl ?? '',
      categoryId: data.categoryId ?? null,
      category: SEED_CATEGORIES.find((c) => c.id === data.categoryId)?.name ?? null,
      priceCents: data.priceCents,
      physicalStock: data.physicalStock ?? 0,
      reservedStock: 0,
      minStock: data.minStock ?? 0,
      isActive: true,
      userId: user.id,
    }
    db.products.push(product)
    if (product.physicalStock > 0) {
      db.movements.push({
        id: uid('m'),
        productId: product.id,
        userId: user.id,
        type: 'IN',
        quantity: product.physicalStock,
        reason: 'Stock inicial',
        createdAt: new Date().toISOString(),
      })
    }
    saveDb(db)
    return toCatalogItem(product)
  },

  async getOrders(token, status) {
    await delay()
    const db = loadDb()
    currentUser(db, token)
    return status ? db.orders.filter((o) => o.status === status) : db.orders
  },

  async confirmOrder(token, id) {
    await delay()
    const db = loadDb()
    currentUser(db, token)
    const order = db.orders.find((o) => o.id === id)
    if (!order) fail(404, 'Pedido no encontrado')
    if (order.status !== 'PENDING') fail(409, 'Solo se pueden confirmar pedidos pendientes')
    order.items.forEach((item) => {
      const product = db.products.find((p) => p.id === item.productId)
      product.physicalStock -= item.quantity
      product.reservedStock -= item.quantity
      db.movements.push({
        id: uid('m'),
        productId: product.id,
        type: 'OUT',
        quantity: item.quantity,
        reason: `Venta ${order.code}`,
        createdAt: new Date().toISOString(),
      })
    })
    order.status = 'CONFIRMED'
    saveDb(db)
    return order
  },

  async cancelOrder(token, id) {
    await delay()
    const db = loadDb()
    currentUser(db, token)
    const order = db.orders.find((o) => o.id === id)
    if (!order) fail(404, 'Pedido no encontrado')
    if (order.status !== 'PENDING') fail(409, 'Solo se pueden cancelar pedidos pendientes')
    order.items.forEach((item) => {
      const product = db.products.find((p) => p.id === item.productId)
      product.reservedStock -= item.quantity
    })
    order.status = 'CANCELLED'
    saveDb(db)
    return order
  },

  async getInventory(token) {
    await delay()
    const db = loadDb()
    currentUser(db, token)
    return db.products.map(toInventoryItem)
  },

  async createMovement(token, { productId, type, quantity, reason }) {
    await delay()
    const db = loadDb()
    const user = currentUser(db, token)
    const product = db.products.find((p) => p.id === productId)
    if (!product) fail(404, 'Producto no encontrado')
    if (!['IN', 'ADJUST'].includes(type)) fail(400, 'Tipo de movimiento inválido')
    if (!Number.isInteger(quantity) || quantity === 0) fail(400, 'Cantidad inválida')
    if (type === 'IN' && quantity < 0) fail(400, 'Una entrada debe ser positiva')
    if (!reason) fail(400, 'El motivo es obligatorio')
    const next = product.physicalStock + quantity
    if (next < product.reservedStock) fail(409, 'El stock físico no puede quedar bajo lo reservado')
    product.physicalStock = next
    db.movements.push({
      id: uid('m'),
      productId,
      userId: user.id,
      type,
      quantity,
      reason,
      createdAt: new Date().toISOString(),
    })
    saveDb(db)
    return toInventoryItem(product)
  },
}
