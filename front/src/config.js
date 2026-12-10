// Configuración leída desde las variables de entorno de Vite (.env)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Mientras el backend no esté listo, el front funciona con datos simulados.
// Para usar el backend real: VITE_USE_MOCK=false en el archivo .env
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const STORAGE_KEYS = {
  session: 'bodegaya_session',
  cart: 'bodegaya_cart',
  mockDb: 'bodegaya_mock_db',
}

// label: insignia de cada pedido · tab: pestaña del panel de pedidos
export const ORDER_STATUS = {
  PENDING: { label: 'Pendiente', tab: 'Pendientes', tone: 'warning' },
  CONFIRMED: { label: 'Confirmado', tab: 'Confirmados', tone: 'success' },
  CANCELLED: { label: 'Cancelado', tab: 'Cancelados', tone: 'neutral' },
}
