// Datos iniciales del modo simulado. Siguen el init.sql del Hito 1
// (precios en centavos, stock físico y reservado por separado).

export const SEED_CATEGORIES = [
  { id: 'c-bebidas', name: 'Bebidas' },
  { id: 'c-despensa', name: 'Despensa' },
  { id: 'c-limpieza', name: 'Limpieza' },
  { id: 'c-snacks', name: 'Snacks' },
]

export const SEED_USERS = [
  {
    id: 'u-admin',
    name: 'Administrador Bodega',
    email: 'admin@bodegaya.cl',
    password: 'Admin123!',
    phone: '56900000000',
    role: 'ADMIN',
  },
]

const p = (id, sku, name, category, priceCents, physicalStock, reservedStock, minStock, description) => ({
  id,
  sku,
  name,
  category,
  categoryId: `c-${category.toLowerCase()}`,
  description,
  imageUrl: '',
  priceCents,
  physicalStock,
  reservedStock,
  minStock,
  isActive: true,
  userId: 'u-admin',
})

export const SEED_PRODUCTS = [
  p('p-01', 'BEB-001', 'Agua mineral 1,5 L', 'Bebidas', 90000, 48, 6, 12, 'Agua mineral sin gas, botella de 1,5 litros.'),
  p('p-02', 'BEB-002', 'Jugo de naranja 1 L', 'Bebidas', 159000, 20, 2, 6, 'Jugo de naranja natural, sin azúcar añadida.'),
  p('p-03', 'BEB-003', 'Café grano tostado 250 g', 'Bebidas', 699000, 9, 3, 5, 'Café de grano entero, tueste medio. Ideal para prensa francesa o espresso.'),
  p('p-04', 'DES-001', 'Arroz grado 1 1 kg', 'Despensa', 149000, 60, 0, 15, 'Arroz grano largo grado 1.'),
  p('p-05', 'DES-002', 'Aceite de maravilla 1 L', 'Despensa', 299000, 4, 1, 8, 'Aceite vegetal de maravilla, botella de 1 litro.'),
  p('p-06', 'DES-003', 'Fideos spaghetti 400 g', 'Despensa', 89000, 35, 0, 10, 'Pasta de trigo candeal, formato spaghetti n°5.'),
  p('p-07', 'SNK-001', 'Papas fritas 230 g', 'Snacks', 219000, 15, 0, 5, 'Papas fritas corte americano, sabor original.'),
  p('p-08', 'LIM-001', 'Detergente líquido 3 L', 'Limpieza', 899000, 2, 2, 3, 'Detergente líquido concentrado para ropa blanca y de color.'),
]

const daysAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString()

export const SEED_ORDERS = [
  {
    id: 'o-1001',
    code: 'ORD-1001',
    status: 'PENDING',
    customerName: 'Juan Pérez',
    customerPhone: '56912345678',
    notes: 'Retiro hoy 18:00',
    createdAt: daysAgo(2),
    items: [
      { productId: 'p-01', name: 'Agua mineral 1,5 L', quantity: 2, unitPriceCents: 90000 },
      { productId: 'p-03', name: 'Café grano tostado 250 g', quantity: 1, unitPriceCents: 699000 },
    ],
  },
  {
    id: 'o-1002',
    code: 'ORD-1002',
    status: 'PENDING',
    customerName: 'María González',
    customerPhone: '56987654321',
    notes: '',
    createdAt: daysAgo(5),
    items: [
      { productId: 'p-08', name: 'Detergente líquido 3 L', quantity: 2, unitPriceCents: 899000 },
      { productId: 'p-05', name: 'Aceite de maravilla 1 L', quantity: 1, unitPriceCents: 299000 },
    ],
  },
  {
    id: 'o-1003',
    code: 'ORD-1003',
    status: 'PENDING',
    customerName: 'Minimarket Don Lucho',
    customerPhone: '56955554444',
    notes: 'Despacho a domicilio',
    createdAt: daysAgo(8),
    items: [
      { productId: 'p-01', name: 'Agua mineral 1,5 L', quantity: 4, unitPriceCents: 90000 },
      { productId: 'p-02', name: 'Jugo de naranja 1 L', quantity: 2, unitPriceCents: 159000 },
      { productId: 'p-03', name: 'Café grano tostado 250 g', quantity: 2, unitPriceCents: 699000 },
    ],
  },
  {
    id: 'o-0998',
    code: 'ORD-0998',
    status: 'CONFIRMED',
    customerName: 'Carla Rojas',
    customerPhone: '56933332222',
    notes: '',
    createdAt: daysAgo(30),
    items: [{ productId: 'p-04', name: 'Arroz grado 1 1 kg', quantity: 3, unitPriceCents: 149000 }],
  },
  {
    id: 'o-0999',
    code: 'ORD-0999',
    status: 'CANCELLED',
    customerName: 'Pedro Soto',
    customerPhone: '56911112222',
    notes: 'Cliente no respondió',
    createdAt: daysAgo(26),
    items: [{ productId: 'p-07', name: 'Papas fritas 230 g', quantity: 2, unitPriceCents: 219000 }],
  },
].map((o) => ({
  ...o,
  totalCents: o.items.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0),
}))

// Número de WhatsApp de la tienda (en el backend real vendrá de su configuración)
export const STORE_WHATSAPP = '56900000000'
