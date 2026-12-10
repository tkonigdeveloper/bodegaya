import { Link } from 'react-router-dom'
import Spinner from './Spinner.jsx'

const variants = {
  primary: 'bg-brand-800 text-white hover:bg-brand-900 focus-visible:outline-brand-800',
  secondary: 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus-visible:outline-brand-600',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-brand-600',
  danger: 'bg-white text-rose-700 ring-1 ring-inset ring-rose-200 hover:bg-rose-50 focus-visible:outline-rose-600',
  whatsapp: 'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:outline-emerald-600',
  inverse: 'bg-white text-brand-900 hover:bg-brand-50 focus-visible:outline-white',
}

const sizes = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
}

// Botón reutilizable. Con `to` se renderiza como Link de React Router.
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  loading = false,
  icon: Icon,
  className = '',
  children,
  ...props
}) {
  const classes = `inline-flex items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors
    focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50
    ${variants[variant]} ${sizes[size]} ${className}`

  const content = (
    <>
      {loading ? <Spinner className="size-4" /> : Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }
  return (
    <button className={classes} disabled={loading || props.disabled} {...props}>
      {content}
    </button>
  )
}
