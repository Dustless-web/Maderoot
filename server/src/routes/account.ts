import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth';
import { getDb, nowIso, transaction } from '../db';
import { parseWith } from '../http';
import {
  createOrderFromCart,
  getOrderById,
  HttpError,
  listAddresses,
  listOrdersForUser,
  listWishlist,
  recomputeOrderStatus,
} from '../services';

export const accountRouter = Router();
export const ordersRouter = Router();

// ---------------------------------------------------------------------------
// Orders / checkout
// ---------------------------------------------------------------------------

const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2, 'Please enter the recipient’s name.').max(100),
  shippingPhone: z.string().trim().regex(/^[0-9+\-\s()]{8,18}$/, 'Enter a valid phone number.'),
  shippingLine1: z.string().trim().min(3, 'Please enter the street address.').max(160),
  shippingLine2: z.string().trim().max(160).optional().or(z.literal('')),
  shippingCity: z.string().trim().min(2, 'Please enter the city.').max(80),
  shippingState: z.string().trim().min(2, 'Please enter the state.').max(80),
  shippingPincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, 'Enter a 6-digit Indian PIN code.'),
  deliveryMethod: z.enum(['standard', 'express']),
  paymentMethod: z.enum(['demo_upi', 'demo_card', 'cod']),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  saveAddress: z.boolean().optional(),
  addressLabel: z.string().trim().max(40).optional(),
});

ordersRouter.post('/', requireAuth, (req, res) => {
  const input = parseWith(checkoutSchema, req.body);
  const order = createOrderFromCart(getDb(), req.user!.id, {
    ...input,
    shippingLine2: input.shippingLine2 || undefined,
    notes: input.notes || undefined,
  });
  res.status(201).json({ order });
});

ordersRouter.get('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const order = getOrderById(getDb(), id, req.user!);
  if (!order) throw new HttpError(404, 'Order not found.');
  res.json({ order });
});

ordersRouter.post('/:id/cancel', requireAuth, (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const order = getOrderById(db, id, req.user!);
  if (!order) throw new HttpError(404, 'Order not found.');
  if (order.userId !== req.user!.id) throw new HttpError(403, 'You can only cancel your own orders.');
  const active = order.items.filter((i) => i.itemStatus !== 'cancelled');
  if (active.length === 0) throw new HttpError(409, 'This order is already cancelled.');
  if (active.some((i) => !['placed', 'confirmed'].includes(i.itemStatus))) {
    throw new HttpError(409, 'This order has already been accepted or is on its way. Please contact us for help with a return.');
  }
  transaction((tx) => {
    const now = nowIso();
    for (const item of active) {
      tx.prepare("UPDATE order_items SET item_status = 'cancelled', tracking_note = ?, updated_at = ? WHERE id = ?").run(
        'Cancelled at the customer’s request before dispatch.',
        now,
        item.id,
      );
      tx.prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?').run(item.quantity, now, item.productId);
    }
    recomputeOrderStatus(tx, id);
  });
  res.json({ order: getOrderById(db, id, req.user!) });
});

// ---------------------------------------------------------------------------
// Customer account
// ---------------------------------------------------------------------------

accountRouter.use(requireAuth);

accountRouter.get('/orders', (req, res) => {
  res.json({ orders: listOrdersForUser(getDb(), req.user!.id) });
});

// Addresses -----------------------------------------------------------------

const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default('Home'),
  fullName: z.string().trim().min(2, 'Please enter the full name.').max(100),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{8,18}$/, 'Enter a valid phone number.'),
  line1: z.string().trim().min(3, 'Please enter the street address.').max(160),
  line2: z.string().trim().max(160).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Please enter the city.').max(80),
  state: z.string().trim().min(2, 'Please enter the state.').max(80),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, 'Enter a 6-digit Indian PIN code.'),
  isDefault: z.boolean().optional(),
});

accountRouter.get('/addresses', (req, res) => {
  res.json({ addresses: listAddresses(getDb(), req.user!.id) });
});

accountRouter.post('/addresses', (req, res) => {
  const input = parseWith(addressSchema, req.body);
  const db = getDb();
  const count = Number((db.prepare('SELECT COUNT(*) as c FROM addresses WHERE user_id = ?').get(req.user!.id) as any).c);
  const makeDefault = input.isDefault || count === 0;
  if (makeDefault) db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  db.prepare(
    `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    req.user!.id,
    input.label || 'Home',
    input.fullName,
    input.phone,
    input.line1,
    input.line2 || null,
    input.city,
    input.state,
    input.pincode,
    makeDefault ? 1 : 0,
    nowIso(),
  );
  res.status(201).json({ addresses: listAddresses(db, req.user!.id) });
});

accountRouter.put('/addresses/:id', (req, res) => {
  const input = parseWith(addressSchema, req.body);
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?').get(id, req.user!.id);
  if (!existing) throw new HttpError(404, 'Address not found.');
  if (input.isDefault) db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  db.prepare(
    `UPDATE addresses SET label = ?, full_name = ?, phone = ?, line1 = ?, line2 = ?, city = ?, state = ?, pincode = ?, is_default = COALESCE(?, is_default) WHERE id = ?`,
  ).run(
    input.label || 'Home',
    input.fullName,
    input.phone,
    input.line1,
    input.line2 || null,
    input.city,
    input.state,
    input.pincode,
    input.isDefault === undefined ? null : input.isDefault ? 1 : 0,
    id,
  );
  res.json({ addresses: listAddresses(db, req.user!.id) });
});

accountRouter.delete('/addresses/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const row = db.prepare('SELECT id, is_default FROM addresses WHERE id = ? AND user_id = ?').get(id, req.user!.id) as any;
  if (!row) throw new HttpError(404, 'Address not found.');
  db.prepare('DELETE FROM addresses WHERE id = ?').run(id);
  if (row.is_default) {
    const next = db.prepare('SELECT id FROM addresses WHERE user_id = ? ORDER BY id DESC LIMIT 1').get(req.user!.id) as any;
    if (next) db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ?').run(next.id);
  }
  res.json({ addresses: listAddresses(db, req.user!.id) });
});

accountRouter.post('/addresses/:id/default', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?').get(id, req.user!.id);
  if (!existing) throw new HttpError(404, 'Address not found.');
  db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ?').run(id);
  res.json({ addresses: listAddresses(db, req.user!.id) });
});

// Wishlist ------------------------------------------------------------------

accountRouter.get('/wishlist', (req, res) => {
  res.json({ items: listWishlist(getDb(), req.user!.id) });
});

accountRouter.get('/wishlist/ids', (req, res) => {
  const rows = getDb().prepare('SELECT product_id as productId FROM wishlists WHERE user_id = ?').all(req.user!.id) as any[];
  res.json({ ids: rows.map((r) => Number(r.productId)) });
});

accountRouter.post('/wishlist/:productId', (req, res) => {
  const db = getDb();
  const productId = Number(req.params.productId);
  const product = db.prepare("SELECT id, title FROM products WHERE id = ? AND status = 'approved'").get(productId) as any;
  if (!product) throw new HttpError(404, 'That piece is not available.');
  const existing = db.prepare('SELECT 1 FROM wishlists WHERE user_id = ? AND product_id = ?').get(req.user!.id, productId);
  if (existing) {
    db.prepare('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?').run(req.user!.id, productId);
    res.json({ wishlisted: false, productId, message: `Removed “${product.title}” from your saved pieces.` });
    return;
  }
  db.prepare('INSERT INTO wishlists (user_id, product_id, created_at) VALUES (?, ?, ?)').run(req.user!.id, productId, nowIso());
  res.status(201).json({ wishlisted: true, productId, message: `Saved “${product.title}” to your pieces.` });
});

// Reviews -------------------------------------------------------------------

const reviewSchema = z.object({
  orderItemId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, 'Choose a star rating.').max(5, 'Choose a star rating.'),
  title: z.string().trim().min(3, 'Give your review a short title.').max(90),
  body: z.string().trim().min(10, 'Tell us a little more — at least 10 characters.').max(1500),
});

accountRouter.post('/reviews/:productId', (req, res) => {
  const db = getDb();
  const productId = Number(req.params.productId);
  const input = parseWith(reviewSchema, req.body);
  const item = db
    .prepare(
      `SELECT oi.id, oi.product_id as productId, oi.item_status as itemStatus, o.user_id as userId
       FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.id = ?`,
    )
    .get(input.orderItemId) as any;
  if (!item || Number(item.userId) !== req.user!.id) throw new HttpError(403, 'You can only review pieces you have ordered.');
  if (Number(item.productId) !== productId) throw new HttpError(400, 'This order item does not match the product.');
  if (item.itemStatus !== 'delivered') throw new HttpError(409, 'You can review this piece once it has been delivered.');
  const already = db.prepare('SELECT 1 FROM reviews WHERE order_item_id = ? AND user_id = ?').get(input.orderItemId, req.user!.id);
  if (already) throw new HttpError(409, 'You have already reviewed this piece.');
  const res1 = db
    .prepare(
      `INSERT INTO reviews (product_id, user_id, order_item_id, customer_name, rating, title, body, verified, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    )
    .run(productId, req.user!.id, input.orderItemId, req.user!.name, input.rating, input.title, input.body, nowIso());
  res.status(201).json({
    review: {
      id: Number(res1.lastInsertRowid),
      productId,
      rating: input.rating,
      title: input.title,
      body: input.body,
      customerName: req.user!.name,
      verified: true,
      createdAt: nowIso(),
      userId: req.user!.id,
    },
  });
});

// Enquiries & custom requests sent by the customer --------------------------

accountRouter.get('/enquiries', (req, res) => {
  const rows = getDb()
    .prepare(
      `SELECT e.id, e.user_id as userId, e.product_id as productId, p.slug as productSlug, p.title as productTitle,
              e.artisan_id as artisanId, a.slug as makerSlug, a.display_name as makerName,
              e.sender_name as senderName, e.sender_email as senderEmail, e.kind, e.subject, e.message,
              e.custom_details as customDetails, e.budget, e.status, e.maker_reply as makerReply,
              e.replied_at as repliedAt, e.created_at as createdAt
       FROM enquiries e
       LEFT JOIN products p ON p.id = e.product_id
       LEFT JOIN artisan_profiles a ON a.id = e.artisan_id
       WHERE e.user_id = ? OR lower(e.sender_email) = lower(?)
       ORDER BY e.created_at DESC LIMIT 100`,
    )
    .all(req.user!.id, req.user!.email) as any[];
  res.json({ enquiries: rows });
});
