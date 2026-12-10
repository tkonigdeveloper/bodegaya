-- BodegaYa · esquema y datos de ejemplo
-- Uso: psql -U postgres -d bodegaya -f db/init.sql
-- Es re-ejecutable: borra y vuelve a crear todo (¡solo en desarrollo!).

DROP TABLE IF EXISTS stock_movements, order_items, orders, products, categories, users CASCADE;
DROP SEQUENCE IF EXISTS order_code_seq;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Correlativo para los códigos de pedido: ORD-1001, ORD-1002, ...
CREATE SEQUENCE order_code_seq START 1001;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  role VARCHAR(20) NOT NULL DEFAULT 'SELLER' CHECK (role IN ('ADMIN', 'SELLER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) UNIQUE NOT NULL
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  image_url TEXT,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  physical_stock INTEGER NOT NULL DEFAULT 0 CHECK (physical_stock >= 0),
  reserved_stock INTEGER NOT NULL DEFAULT 0 CHECK (reserved_stock >= 0),
  min_stock INTEGER NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  category_id UUID REFERENCES categories(id),
  user_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (reserved_stock <= physical_stock)
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) UNIQUE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED')),
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  notes TEXT,
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0)
);

CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  user_id UUID REFERENCES users(id),
  type VARCHAR(20) NOT NULL CHECK (type IN ('IN', 'OUT', 'ADJUST')),
  quantity INTEGER NOT NULL,
  reason VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ===== Datos de ejemplo =====
-- Usuario admin: admin@bodegaya.cl / Admin123!
INSERT INTO users (name, email, password, phone, role)
VALUES ('Administrador', 'admin@bodegaya.cl', crypt('Admin123!', gen_salt('bf')), '56900000000', 'ADMIN');

INSERT INTO categories (name) VALUES ('Bebidas'), ('Despensa'), ('Snacks'), ('Limpieza');

INSERT INTO products (sku, name, price_cents, physical_stock, min_stock, category_id, user_id)
SELECT v.sku, v.name, v.price, v.stock, v.min, c.id, u.id
FROM (VALUES
  ('BEB-001', 'Agua mineral 1,5 L', 90000, 48, 12, 'Bebidas'),
  ('BEB-002', 'Jugo de naranja 1 L', 159000, 20, 6, 'Bebidas'),
  ('DES-001', 'Arroz grado 1 1 kg', 149000, 60, 15, 'Despensa'),
  ('DES-002', 'Aceite de maravilla 1 L', 299000, 4, 8, 'Despensa'),
  ('SNK-001', 'Papas fritas 230 g', 219000, 15, 5, 'Snacks')
) AS v(sku, name, price, stock, min, category)
JOIN categories c ON c.name = v.category
CROSS JOIN (SELECT id FROM users WHERE email = 'admin@bodegaya.cl') u;
