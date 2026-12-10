// Convierte filas de la BD (snake_case) al formato del contrato API (camelCase)
export function toProduct(row) {
  const availableStock = row.physical_stock - row.reserved_stock;
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    priceCents: row.price_cents,
    category: row.category_name ?? null,
    categoryId: row.category_id,
    availableStock,
    isLowStock: availableStock <= row.min_stock,
    isActive: row.is_active,
  };
}

export function toInventoryItem(row) {
  const available = row.physical_stock - row.reserved_stock;
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    physicalStock: row.physical_stock,
    reservedStock: row.reserved_stock,
    availableStock: available,
    minStock: row.min_stock,
    isLowStock: available <= row.min_stock,
  };
}

export function toUser(row) {
  return { id: row.id, name: row.name, email: row.email, phone: row.phone, role: row.role };
}

export function toOrder(row) {
  return {
    id: row.id,
    code: row.code,
    status: row.status,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    notes: row.notes,
    totalCents: row.total_cents,
    createdAt: row.created_at,
    items: row.items ?? [],
  };
}
