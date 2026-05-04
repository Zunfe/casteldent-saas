import { FirestoreService } from '../services/firestoreService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const productService = new FirestoreService('products');

export const getAlerts = asyncHandler(async (_req, res) => {
  const products = await productService.list();
  const today = new Date();
  const days = Number(process.env.EXPIRATION_ALERT_DAYS || 30);
  const limitDate = new Date(today);
  limitDate.setDate(today.getDate() + days);

  const lowStock = products.filter((p) => Number(p.stock) <= Number(p.minStock ?? process.env.LOW_STOCK_DEFAULT ?? 5));
  const expiring = products.filter((p) => {
    if (!p.expirationDate) return false;
    const exp = new Date(p.expirationDate);
    return exp >= today && exp <= limitDate;
  });
  const expired = products.filter((p) => p.expirationDate && new Date(p.expirationDate) < today);

  res.json({ success: true, data: { lowStock, expiring, expired } });
});
