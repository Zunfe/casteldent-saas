import { db } from '../config/firebase.js';
import { FirestoreService } from '../services/firestoreService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { movementSchema } from './crudController.js';

const movementService = new FirestoreService('movements');

export const listMovements = asyncHandler(async (_req, res) => {
  const data = await movementService.list('date', 'desc');
  res.json({ success: true, data });
});

export const createMovement = asyncHandler(async (req, res) => {
  const payload = movementSchema.parse(req.body);
  const productRef = db.collection('products').doc(payload.productId);

  const result = await db.runTransaction(async (tx) => {
    const productDoc = await tx.get(productRef);
    if (!productDoc.exists) throw Object.assign(new Error('Producto no encontrado'), { status: 404 });

    const product = productDoc.data();
    const delta = payload.type === 'entrada' ? payload.quantity : -payload.quantity;
    const newStock = Number(product.stock || 0) + delta;
    if (newStock < 0) throw Object.assign(new Error('Stock insuficiente para registrar la salida'), { status: 400 });

    const movementRef = db.collection('movements').doc();
    const now = new Date().toISOString();
    tx.update(productRef, { stock: newStock, updatedAt: now });
    tx.set(movementRef, { ...payload, createdAt: now, updatedAt: now });
    return { movementId: movementRef.id, newStock };
  });

  const movement = await movementService.getById(result.movementId);
  res.status(201).json({ success: true, data: { ...movement, newStock: result.newStock } });
});
