import { Eye, EyeOff, Info } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthCard from '../components/layout/AuthCard.jsx'
import Button from '../components/ui/Button.jsx'
import Field from '../components/ui/Field.jsx'
import { USE_MOCK } from '../config.js'
import useAuth from '../hooks/useAuth.js'
import useToast from '../hooks/useToast.js'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/admin/pedidos'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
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
      const user = await login(form)
      notify(`Hola, ${user.name.split(' ')[0]}`)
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
        <div className="relative">
          <Field
            label="Contraseña"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Ingresar
        </Button>
      </form>
    </AuthCard>
  )
}
