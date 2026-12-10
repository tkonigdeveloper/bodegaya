import { CheckCircle2, X, XCircle } from 'lucide-react'

export default function Toaster({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {toasts.map((t) => {
        const Icon = t.type === 'error' ? XCircle : CheckCircle2
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-white p-3 shadow-lg ring-1 ring-slate-200"
          >
            <Icon className={`mt-0.5 size-5 shrink-0 ${t.type === 'error' ? 'text-rose-600' : 'text-emerald-600'}`} />
            <p className="flex-1 text-sm text-slate-700">{t.message}</p>
            <button onClick={() => onDismiss(t.id)} className="text-slate-400 hover:text-slate-600" aria-label="Cerrar">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
