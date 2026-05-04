import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';

export function createCrudController(service, schema) {
  return {
    list: asyncHandler(async (_req, res) => {
      const data = await service.list();
      res.json({ success: true, data });
    }),

    get: asyncHandler(async (req, res) => {
      const data = await service.getById(req.params.id);
      if (!data) return res.status(404).json({ success: false, message: 'Registro no encontrado' });
      res.json({ success: true, data });
    }),

    create: asyncHandler(async (req, res) => {
      const payload = schema.parse(req.body);
      const data = await service.create(payload);
      res.status(201).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const payload = schema.partial().parse(req.body);
      const data = await service.update(req.params.id, payload);
      if (!data) return res.status(404).json({ success: false, message: 'Registro no encontrado' });
      res.json({ success: true, data });
    }),

    remove: asyncHandler(async (req, res) => {
      const data = await service.remove(req.params.id);
      if (!data) return res.status(404).json({ success: false, message: 'Registro no encontrado' });
      res.json({ success: true, data });
    })
  };
}

export const productSchema = z.object({
  name: z.string().min(2),
  stock: z.coerce.number().int().min(0),
  minStock: z.coerce.number().int().min(0).default(Number(process.env.LOW_STOCK_DEFAULT || 5)),
  supplierId: z.string().optional().nullable(),
  supplierName: z.string().optional().nullable(),
  batch: z.string().optional().default(''),
  expirationDate: z.string().optional().default(''),
  category: z.string().optional().default('Insumo odontológico')
});

export const supplierSchema = z.object({
  name: z.string().min(2),
  contactName: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  email: z.string().email().optional().or(z.literal('')).default(''),
  address: z.string().optional().default('')
});

export const saleSchema = z.object({
  service: z.string().min(1),
  productId: z.string().optional().default(''),
  productName: z.string().optional().default(''),
  quantity: z.coerce.number().int().min(1).default(1),
  unitPrice: z.coerce.number().min(0),
  customer: z.string().optional().default('Paciente general'),
  date: z.string().optional().default(() => new Date().toISOString()),
  status: z.enum(['Completado', 'Pendiente']).optional().default('Completado'),
  insumos: z.array(z.object({
    nombre: z.string(),
    cantidad: z.coerce.number().min(0),
    unidad: z.string().optional().default('unidades')
  })).optional().default([])
});

export const movementSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().min(1),
  type: z.enum(['entrada', 'salida']),
  quantity: z.coerce.number().int().min(1),
  reason: z.string().optional().default('Ajuste manual'),
  date: z.string().optional().default(() => new Date().toISOString())
});
