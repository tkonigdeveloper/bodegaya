import axios from 'axios'
import { API_URL, STORAGE_KEYS } from '../config.js'
import { storage } from '../utils/storage.js'

// Cliente HTTP único para todo el proyecto
const api = axios.create({
  baseURL: `${API_URL}/bff`,
  headers: { 'Content-Type': 'application/json' },
})

// Agrega el token de la sesión a cada request (rutas privadas)
api.interceptors.request.use((config) => {
  const token = storage.get(STORAGE_KEYS.session)?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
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
    return Promise.reject({ status, message })
  },
)

export default api
