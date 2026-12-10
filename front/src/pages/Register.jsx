import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthCard from '../components/layout/AuthCard.jsx'
import Button from '../components/ui/Button.jsx'
import Field from '../components/ui/Field.jsx'
import useAuth from '../hooks/useAuth.js'
import useToast from '../hooks/useToast.js'

const initialForm = { name: '', email: '', phone: '', password: '', confirm: '' }

// Reglas de validación del formulario (mismas que exige el backend)
function validate(form) {
  const errors = {}
  if (form.name.trim().length < 3) errors.name = 'Ingresa tu nombre o el de tu negocio'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Correo inválido'
  if (form.phone && !/^56\d{9}$/.test(form.phone.replace(/\D/g, ''))) errors.phone = 'Formato: 56912345678'
  if (form.password.length < 8) errors.password = 'Mínimo 8 caracteres'
  if (form.confirm !== form.password) errors.confirm = 'Las contraseñas no coinciden'
  return errors
}

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/perfil" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    setServerError('')
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.replace(/\D/g, '') || undefined,
        password: form.password,
      })
      notify('Cuenta creada. ¡Bienvenido a BodegaYa!')
      navigate('/perfil', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Crea tu cuenta"
      subtitle="Publica tus productos y gestiona tus pedidos"
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-brand-700 hover:underline">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Field label="Nombre" name="name" placeholder="Almacén Don Lucho" value={form.name} onChange={handleChange} error={errors.name} />
        <Field label="Correo electrónico" name="email" type="email" placeholder="tu@correo.cl" value={form.email} onChange={handleChange} error={errors.email} />
        <Field label="Teléfono (opcional)" name="phone" type="tel" placeholder="56912345678" value={form.phone} onChange={handleChange} error={errors.phone} hint="Lo usamos para contactarte por WhatsApp" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Contraseña" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
          <Field label="Repetir contraseña" name="confirm" type="password" value={form.confirm} onChange={handleChange} error={errors.confirm} />
        </div>
        {serverError && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">{serverError}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Crear cuenta
        </Button>
      </form>
    </AuthCard>
  )
}
