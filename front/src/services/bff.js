// Capa de servicios: una función por endpoint del contrato /bff/*.
// Las páginas solo llaman a estas funciones, nunca a axios directamente.
// Con USE_MOCK=true responden los datos simulados; con false, el backend real.
import { STORAGE_KEYS, USE_MOCK } from '../config.js'
import { storage } from '../utils/storage.js'
import api from './api.js'
import { mockServer } from './mock/mockServer.js'

const data = (promise) => promise.then((res) => res.data)

const getToken = () => storage.get(STORAGE_KEYS.session)?.token

export const authService = {
  login: (credentials) =>
    USE_MOCK ? mockServer.login(credentials) : data(api.post('/auth/login', credentials)),
  register: (payload) =>
    USE_MOCK ? mockServer.register(payload) : data(api.post('/auth/register', payload)),
}

export const catalogService = {
  getAll: () => (USE_MOCK ? mockServer.getCatalog() : data(api.get('/catalog'))),
  getById: (id) => (USE_MOCK ? mockServer.getProduct(id) : data(api.get(`/catalog/${id}`))),
}

// Mientras el backend no tenga GET /bff/categories, se derivan desde el catálogo
const categoriesFromCatalog = async () => {
  const products = await data(api.get('/catalog'))
  const map = new Map(products.filter((p) => p.categoryId).map((p) => [p.categoryId, p.category]))
  return [...map].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
}

export const categoryService = {
  getAll: () =>
    USE_MOCK ? mockServer.getCategories() : data(api.get('/categories')).catch(categoriesFromCatalog),
}

export const orderService = {
  quote: (items) =>
    USE_MOCK ? mockServer.quoteOrder({ items }) : data(api.post('/orders/quote', { items })),
  sendWhatsapp: (payload) =>
    USE_MOCK ? mockServer.createWhatsappOrder(payload) : data(api.post('/orders/whatsapp', payload)),
  getByStatus: (status) =>
    USE_MOCK ? mockServer.getOrders(getToken(), status) : data(api.get('/orders', { params: { status } })),
  confirm: (id) =>
    USE_MOCK ? mockServer.confirmOrder(getToken(), id) : data(api.patch(`/orders/${id}/confirm`)),
  cancel: (id) =>
    USE_MOCK ? mockServer.cancelOrder(getToken(), id) : data(api.patch(`/orders/${id}/cancel`)),
}

export const profileService = {
  get: () => (USE_MOCK ? mockServer.getProfile(getToken()) : data(api.get('/profile'))),
}

export const productService = {
  create: (payload) =>
    USE_MOCK ? mockServer.createProduct(getToken(), payload) : data(api.post('/products', payload)),
}

export const inventoryService = {
  getAll: () => (USE_MOCK ? mockServer.getInventory(getToken()) : data(api.get('/inventory'))),
  createMovement: (payload) =>
    USE_MOCK
      ? mockServer.createMovement(getToken(), payload)
      : data(api.post('/inventory/movements', payload)),
}
