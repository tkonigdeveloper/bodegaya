import { Info } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductCard from '../../components/product/ProductCard.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Field from '../../components/ui/Field.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import useFetch from '../../hooks/useFetch.js'
import { categoryService, productService } from '../../services/bff.js'
import { toCents } from '../../utils/format.js'

const initialForm = { name: '', sku: '', categoryId: '', price: '', physicalStock: '', minStock: '', description: '', imageUrl: '' }

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 3) errors.name = 'Ingresa un nombre'
  if (!/^[A-Za-z]{3}-\d{3}$/.test(form.sku)) errors.sku = 'Formato: ABC-123'
  if (!form.categoryId) errors.categoryId = 'Selecciona una categoría'
  if (!(Number(form.price) > 0)) errors.price = 'Precio mayor a 0'
  if (!Number.isInteger(Number(form.physicalStock)) || Number(form.physicalStock) < 0) errors.physicalStock = 'Entero ≥ 0'
  if (!Number.isInteger(Number(form.minStock)) || Number(form.minStock) < 0) errors.minStock = 'Entero ≥ 0'
  if (form.imageUrl && !/^https?:\/\//.test(form.imageUrl)) errors.imageUrl = 'Debe comenzar con http:// o https://'
  return errors
}

export default function NewProduct() {
  const navigate = useNavigate()
  const { data: categories } = useFetch(() => categoryService.getAll())
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Vista previa en vivo: reutiliza la misma ProductCard del catálogo
  const stock = Number(form.physicalStock) || 0
  const preview = {
    id: 'preview',
    name: form.name,
    category: categories?.find((c) => c.id === form.categoryId)?.name ?? 'Categoría',
    priceCents: toCents(form.price || 0),
    imageUrl: form.imageUrl,
    availableStock: stock,
    isLowStock: stock <= (Number(form.minStock) || 0),
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    setServerError('')
    try {
      await productService.create({
        name: form.name.trim(),
        sku: form.sku.toUpperCase(),
        categoryId: form.categoryId,
        priceCents: toCents(form.price),
        physicalStock: Number(form.physicalStock),
        minStock: Number(form.minStock),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim() || undefined,
      })
      navigate('/perfil')
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Nueva publicación" description="Agrega un producto a tu catálogo." />
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Field label="Nombre del producto" name="name" placeholder="Ej: Café molido 500 g" value={form.name} onChange={handleChange} error={errors.name} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="SKU" name="sku" placeholder="BEB-004" value={form.sku} onChange={handleChange} error={errors.sku} />
              <Field as="select" label="Categoría" name="categoryId" value={form.categoryId} onChange={handleChange} error={errors.categoryId}>
                <option value="">Selecciona…</option>
                {(categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Precio (CLP)" name="price" type="number" min="0" placeholder="8990" value={form.price} onChange={handleChange} error={errors.price} />
              <Field label="Stock inicial" name="physicalStock" type="number" min="0" placeholder="24" value={form.physicalStock} onChange={handleChange} error={errors.physicalStock} />
              <Field label="Stock mínimo" name="minStock" type="number" min="0" placeholder="6" value={form.minStock} onChange={handleChange} error={errors.minStock} />
            </div>
            <Field as="textarea" label="Descripción" name="description" placeholder="Detalles del producto…" value={form.description} onChange={handleChange} />
            <Field label="URL de imagen (opcional)" name="imageUrl" placeholder="https://…" value={form.imageUrl} onChange={handleChange} error={errors.imageUrl} />
            <Alert>{serverError}</Alert>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                Cancelar
              </Button>
              <Button type="submit" loading={saving}>
                Publicar
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-700">Vista previa</p>
          <div className="pointer-events-none">
            <ProductCard product={preview} preview />
          </div>
          <p className="flex gap-2 rounded-lg bg-brand-50 p-3 text-xs text-brand-800 ring-1 ring-brand-100">
            <Info className="size-4 shrink-0" /> El stock inicial queda registrado como stock físico del producto.
          </p>
        </div>
      </div>
    </>
  )
}
