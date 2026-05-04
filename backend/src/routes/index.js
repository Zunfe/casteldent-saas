import { Router } from 'express';
import { FirestoreService } from '../services/firestoreService.js';
import { createCrudController, productSchema, supplierSchema } from '../controllers/crudController.js';
import { createMovement, listMovements } from '../controllers/stockController.js';
import { createSale, listSales } from '../controllers/salesController.js';
import { getAlerts } from '../controllers/alertsController.js';
import { getAnalytics } from '../controllers/analyticsController.js';

const router = Router();

const productController = createCrudController(new FirestoreService('products'), productSchema);
const supplierController = createCrudController(new FirestoreService('suppliers'), supplierSchema);

router.get('/health', (_req, res) => res.json({ success: true, message: 'Casteldent API OK' }));

router.route('/products').get(productController.list).post(productController.create);
router.route('/products/:id').get(productController.get).put(productController.update).delete(productController.remove);

router.route('/suppliers').get(supplierController.list).post(supplierController.create);
router.route('/suppliers/:id').get(supplierController.get).put(supplierController.update).delete(supplierController.remove);

router.route('/movements').get(listMovements).post(createMovement);
router.route('/sales').get(listSales).post(createSale);
router.get('/alerts', getAlerts);
router.get('/analytics', getAnalytics);

export default router;
