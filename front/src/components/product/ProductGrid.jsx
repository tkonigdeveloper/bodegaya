import ProductCard from './ProductCard.jsx'

// Grilla responsiva que renderiza dinámicamente una tarjeta por producto
export default function ProductGrid({ products, columns = 4 }) {
  const cols = columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
  return (
    <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${cols}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
