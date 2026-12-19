import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { clearSession, createSession, hashPassword, publicUser, requireAuth, verifyPassword } from '../auth';
import { getDb, nowIso } from '../db';
import { parseWith } from '../http';
import { HttpError, mergeUserCart, type RawCartLine } from '../services';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { message: 'Too many attempts. Please wait a few minutes and try again.' } },
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please tell us your name.').max(80, 'Name is too long.'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(160),
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .max(200, 'Password is too long.')
    .regex(/[A-Za-z]/, 'Include at least one letter.')
    .regex(/[0-9]/, 'Include at least one number.'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
  cart: z.array(z.any()).optional(),
});

authRouter.post('/register', authLimiter, (req, res) => {
  const input = parseWith(registerSchema, req.body);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(input.email);
  if (existing) {
    throw new HttpError(409, 'An account with this email already exists. Try signing in instead.', { email: 'Already registered' });
  }
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(input.name, input.email, hashPassword(input.password), 'customer', nowIso());
  const userId = Number(result.lastInsertRowid);
  createSession(userId, res);
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.created_at as createdAt, ap.id as artisanProfileId, ap.slug as artisanSlug
       FROM users u LEFT JOIN artisan_profiles ap ON ap.user_id = u.id WHERE u.id = ?`,
    )
    .get(userId) as any;
  const user = { ...row, artisanProfileId: row.artisanProfileId ?? undefined, artisanSlug: row.artisanSlug ?? undefined };
  let cart = null;
  if (Array.isArray(req.body?.cart) && req.body.cart.length) {
    cart = mergeUserCart(db, userId, req.body.cart as RawCartLine[]);
  }
  res.status(201).json({ user: publicUser(user), cart });
});

authRouter.post('/login', authLimiter, (req, res) => {
  const input = parseWith(loginSchema, req.body);
  const db = getDb();
  const row = db.prepare('SELECT id, name, email, role, password_hash FROM users WHERE email = ?').get(input.email) as any;
  if (!row || !verifyPassword(input.password, row.password_hash)) {
    throw new HttpError(401, 'That email and password do not match our records.', { password: 'Incorrect email or password' });
  }
  createSession(Number(row.id), res);
  const full = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.created_at as createdAt, ap.id as artisanProfileId, ap.slug as artisanSlug
       FROM users u LEFT JOIN artisan_profiles ap ON ap.user_id = u.id WHERE u.id = ?`,
    )
    .get(Number(row.id)) as any;
  const user = { ...full, artisanProfileId: full.artisanProfileId ?? undefined, artisanSlug: full.artisanSlug ?? undefined };
  let cart = null;
  if (Array.isArray(input.cart) && input.cart.length) {
    cart = mergeUserCart(db, Number(row.id), input.cart as RawCartLine[]);
  }
  res.json({ user: publicUser(user), cart });
});

authRouter.post('/logout', (req, res) => {
  clearSession(req, res);
  res.json({ ok: true });
});

authRouter.get('/me', (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

authRouter.get('/demo-accounts', (_req, res) => {
  const enabled = process.env.SHOW_DEMO_ACCOUNTS !== 'false';
  if (!enabled) {
    res.json({ enabled: false, accounts: [] });
    return;
  }
  const password = process.env.DEMO_PASSWORD || 'MadeRoot123!';
  res.json({
    enabled: true,
    password,
    accounts: [
      { role: 'customer', label: 'Customer', email: 'customer@maderoot.test', name: 'Meera Kapoor', description: 'Orders, wishlist, reviews and checkout.' },
      { role: 'artisan', label: 'Artisan', email: 'artisan@maderoot.test', name: 'Ananya Deshpande', description: 'Maker studio with products, orders and payouts.' },
      { role: 'admin', label: 'Admin', email: process.env.ADMIN_EMAIL || 'admin@maderoot.test', name: 'Root Admin', description: 'Moderation, orders, stories and insights.' },
    ],
  });
});

authRouter.patch('/me', requireAuth, (req, res) => {
  const schema = z.object({ name: z.string().trim().min(2, 'Please tell us your name.').max(80) });
  const input = parseWith(schema, req.body);
  const db = getDb();
  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(input.name, req.user!.id);
  res.json({ user: { ...publicUser(req.user!), name: input.name } });
});
