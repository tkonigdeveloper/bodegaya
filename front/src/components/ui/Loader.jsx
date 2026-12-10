import Spinner from './Spinner.jsx'

export default function Loader({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500" role="status">
      <Spinner className="size-5 text-brand-700" />
      {label}
    </div>
  )
}
