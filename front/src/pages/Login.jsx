import { Info } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthCard from '../components/layout/AuthCard.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import Field from '../components/ui/Field.jsx'
import { USE_MOCK } from '../config.js'
import useAuth from '../hooks/useAuth.js'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/admin/pedidos'

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to={redirectTo} replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Completa tu correo y contraseña')
    setLoading(true)
    setError('')
    try {
      await login(form)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Inicia sesión"
      subtitle="Accede a tu panel de vendedor"
      footer={
        <>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-medium text-brand-700 hover:underline">
            Crea una aquí
          </Link>
        </>
      }
    >
      {USE_MOCK && (
        <div className="mb-6 flex gap-2 rounded-lg bg-brand-50 p-3 text-xs text-brand-800 ring-1 ring-brand-100">
          <Info className="size-4 shrink-0" />
          <span>
            Modo demo: <strong>admin@bodegaya.cl</strong> / <strong>Admin123!</strong>
          </span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Field label="Correo electrónico" name="email" type="email" autoComplete="email" placeholder="tu@correo.cl" value={form.email} onChange={handleChange} />
        <Field label="Contraseña" name="password" type="password" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={handleChange} />
        <Alert>{error}</Alert>
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Ingresar
        </Button>
      </form>
    </AuthCard>
  )
}
