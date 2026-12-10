// Lectura y escritura segura en localStorage (guarda y lee JSON).
// Si el navegador bloquea el almacenamiento, la app sigue funcionando en memoria.
const memory = new Map()

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : fallback
    } catch {
      return memory.has(key) ? memory.get(key) : fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      memory.set(key, value)
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      memory.delete(key)
    }
  },
}
