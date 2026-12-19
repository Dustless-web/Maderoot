import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth';
import { getDb } from '../db';
import { parseWith } from '../http';
import {
  addToUserCart,
  getUserCart,
  HttpError,
  mergeUserCart,
  removeCartItem,
  resolveRawCart,
  updateCartItem,
  type RawCartLine,
} from '../services';

export const cartRouter = Router();

const rawLineSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(10),
  selections: z.record(z.union([z.string(), z.boolean()])).optional(),
});

const resolveSchema = z.object({ items: z.array(z.any()).max(60) });

cartRouter.post('/resolve', (req, res) => {
  const input = parseWith(resolveSchema, req.body);
  res.json(resolveRawCart(getDb(), input.items as RawCartLine[]));
});

cartRouter.get('/', requireAuth, (req, res) => {
  res.json(getUserCart(getDb(), req.user!.id));
});

cartRouter.post('/items', requireAuth, (req, res) => {
  const input = parseWith(rawLineSchema, req.body);
  res.status(201).json(addToUserCart(getDb(), req.user!.id, input as RawCartLine));
});

const mergeSchema = z.object({ items: z.array(z.any()).max(60) });
cartRouter.post('/merge', requireAuth, (req, res) => {
  const input = parseWith(mergeSchema, req.body);
  res.json(mergeUserCart(getDb(), req.user!.id, input.items as RawCartLine[]));
});

const qtySchema = z.object({ quantity: z.coerce.number().int().min(0).max(10) });

cartRouter.patch('/items/:id', requireAuth, (req, res) => {
  const itemId = Number(req.params.id);
  if (!Number.isFinite(itemId)) throw new HttpError(400, 'Invalid bag item.');
  const input = parseWith(qtySchema, req.body);
  res.json(updateCartItem(getDb(), req.user!.id, itemId, input.quantity));
});

cartRouter.delete('/items/:id', requireAuth, (req, res) => {
  const itemId = Number(req.params.id);
  if (!Number.isFinite(itemId)) throw new HttpError(400, 'Invalid bag item.');
  res.json(removeCartItem(getDb(), req.user!.id, itemId));
});
