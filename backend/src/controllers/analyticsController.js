import { FirestoreService } from '../services/firestoreService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const productService = new FirestoreService('products');
const salesService = new FirestoreService('sales');
const movementService = new FirestoreService('movements');

export const getAnalytics = asyncHandler(async (_req, res) => {
  const [products, sales, movements] = await Promise.all([
    productService.list(),
    salesService.list('date', 'desc'),
    movementService.list('date', 'desc')
  ]);

  const totalInventory = products.reduce((acc, p) => acc + Number(p.stock || 0), 0);
  const totalRevenue = sales.reduce((acc, s) => acc + Number(s.total || 0), 0);
  const totalSales = sales.length;
  const criticalProducts = products.filter((p) => Number(p.stock) <= Number(p.minStock || 5)).length;

  const topProductsMap = sales.reduce((acc, sale) => {
    acc[sale.productName] = (acc[sale.productName] || 0) + Number(sale.quantity || 0);
    return acc;
  }, {});

  const topProducts = Object.entries(topProductsMap)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  res.json({
    success: true,
    data: { totalInventory, totalRevenue, totalSales, criticalProducts, topProducts, recentMovements: movements.slice(0, 6) }
  });
});
