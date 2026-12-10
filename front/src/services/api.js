import axios from 'axios'
import { API_URL, STORAGE_KEYS } from '../config.js'

// Cliente HTTP único para todo el proyecto
const api = axios.create({
  baseURL: `${API_URL}/bff`,
  headers: { 'Content-Type': 'application/json' },
})

// Agrega el token de la sesión a cada request (rutas privadas)
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem(STORAGE_KEYS.session)
  if (raw) {
    const { token } = JSON.parse(raw)
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Normaliza los errores a { status, message } según el contrato (400, 401, 404, 409)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0
    // El backend responde los errores como { error: "mensaje" }
    const message =
      error.response?.data?.error ??
      error.response?.data?.message ??
      (status === 0 ? 'No se pudo conectar con el servidor' : 'Ocurrió un error inesperado')
    // Token vencido o inválido: avisamos a AuthContext para cerrar la sesión
    if (status === 401 && error.config?.headers?.Authorization) {
      window.dispatchEvent(new Event('auth:expired'))
    }
    return Promise.reject({ status, message })
  },
)

export default api
