import Button from '../components/ui/Button.jsx'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <p className="font-mono text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Página no encontrada</h1>
      <p className="mt-3 text-slate-500">La dirección que buscas no existe o fue movida.</p>
      <div className="mt-8 flex gap-3">
        <Button to="/">Ir al inicio</Button>
        <Button to="/catalogo" variant="secondary">
          Ver catálogo
        </Button>
      </div>
    </div>
  )
}
