// Campos de formulario con etiqueta y mensaje de error.
// `as` permite usar el mismo componente para input, textarea o select.
const base = `block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs
  ring-1 ring-inset ring-slate-300 placeholder:text-slate-400
  focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-600 disabled:bg-slate-50 disabled:text-slate-500`

export default function Field({ label, error, hint, as: Component = 'input', id, className = '', children, ...props }) {
  const fieldId = id ?? props.name
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <Component
        id={fieldId}
        className={`${base} ${Component === 'textarea' ? 'min-h-24' : 'h-10'} ${error ? 'ring-rose-400' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </Component>
      {error ? (
        <p className="mt-1 text-xs text-rose-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}
