import { AlertTriangle } from 'lucide-react'
import Button from './Button.jsx'

export default function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-rose-50 px-6 py-10 text-center ring-1 ring-rose-200">
      <AlertTriangle className="size-6 text-rose-600" aria-hidden />
      <p className="mt-3 text-sm font-medium text-rose-800">{error?.message ?? 'No se pudieron cargar los datos'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
