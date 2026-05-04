import { db } from '../config/firebase.js';
import { FirestoreService } from '../services/firestoreService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { saleSchema } from './crudController.js';

const saleService = new FirestoreService('sales');

export const listSales = asyncHandler(async (_req, res) => {
  const data = await saleService.list('date', 'desc');
  res.json({ success: true, data });
});

export const createSale = asyncHandler(async (req, res) => {
  const payload = saleSchema.parse(req.body);
  const now = new Date().toISOString();
  const total = payload.quantity * payload.unitPrice;
  const saleRef = db.collection('sales').doc();
  let newStock = undefined;

  if (payload.productId) {
    const productRef = db.collection('products').doc(payload.productId);
    await db.runTransaction(async (tx) => {
      const productDoc = await tx.get(productRef);
      if (!productDoc.exists) throw Object.assign(new Error('Producto no encontrado'), { status: 404 });
      const product = productDoc.data();
      newStock = Number(product.stock || 0) - payload.quantity;
      if (newStock < 0) throw Object.assign(new Error('Stock insuficiente para la venta'), { status: 400 });

      const movementRef = db.collection('movements').doc();
      tx.update(productRef, { stock: newStock, updatedAt: now });
      tx.set(saleRef, { ...payload, total, createdAt: now, updatedAt: now });
      tx.set(movementRef, {
        productId: payload.productId,
        productName: payload.productName,
        type: 'salida',
        quantity: payload.quantity,
        reason: `Venta a ${payload.customer}`,
        date: payload.date,
        createdAt: now,
        updatedAt: now
      });
    });
  } else {
    await saleRef.set({ ...payload, total, createdAt: now, updatedAt: now });
  }

  const sale = await saleService.getById(saleRef.id);
  res.status(201).json({ success: true, data: { ...sale, newStock } });
});