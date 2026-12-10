// Mensaje en línea para confirmar una acción o mostrar un error
const tones = {
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  error: 'bg-rose-50 text-rose-700 ring-rose-200',
}

export default function Alert({ tone = 'error', children }) {
  if (!children) return null
  return <p className={`rounded-lg px-3 py-2 text-sm ring-1 ${tones[tone]}`}>{children}</p>
}
