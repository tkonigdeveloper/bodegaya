import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import * as auth from '../controllers/auth.controller.js';
import * as categories from '../controllers/categories.controller.js';
import * as catalog from '../controllers/catalog.controller.js';
import * as orders from '../controllers/orders.controller.js';
import * as profile from '../controllers/profile.controller.js';
import * as products from '../controllers/products.controller.js';
import * as inventory from '../controllers/inventory.controller.js';

// Todas las rutas del contrato API (docs/contrato-api.md), montadas bajo /bff
const router = Router();

// ---- Públicas ----
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/categories', categories.listCategories);
router.get('/catalog', catalog.listCatalog);
router.get('/catalog/:id', catalog.getProduct);
router.post('/orders/quote', orders.quote);
router.post('/orders/whatsapp', orders.createWhatsappOrder);

// ---- Privadas (requieren token) ----
router.get('/profile', requireAuth, profile.getProfile);
router.post('/products', requireAuth, products.createProduct);
router.get('/orders', requireAuth, orders.listOrders);
router.patch('/orders/:id/confirm', requireAuth, orders.confirmOrder);
router.patch('/orders/:id/cancel', requireAuth, orders.cancelOrder);
router.get('/inventory', requireAuth, inventory.listInventory);
router.post('/inventory/movements', requireAuth, inventory.createMovement);

export default router;
