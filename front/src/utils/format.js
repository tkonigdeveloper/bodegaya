// Los precios viajan en centavos (contrato API). Se muestran en pesos chilenos.
const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

export const formatPrice = (cents) => clp.format((cents ?? 0) / 100)

export const toCents = (pesos) => Math.round(Number(pesos) * 100)

export const formatPhone = (phone = '') => {
  const d = phone.replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('56')) return `+56 ${d[2]} ${d.slice(3, 7)} ${d.slice(7)}`
  return phone
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export const initials = (text = '') =>
  text
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
