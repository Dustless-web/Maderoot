import { Router } from 'express';
import { z } from 'zod';
import { requireRole } from '../auth';
import { getDb, nowIso, parseJson, transaction } from '../db';
import { parseWith, strParam } from '../http';
import { getOrderById, HttpError, listStories, recomputeOrderStatus } from '../services';
import { slugify, uniqueSlug } from '../../../shared/slug';
import type { OrderItemStatus, StoryBlock } from '../../../shared/types';

export const adminRouter = Router();
adminRouter.use(requireRole('admin'));

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

adminRouter.get('/dashboard', (_req, res) => {
  const db = getDb();
  const revenueRow = db.prepare("SELECT COALESCE(SUM(total), 0) as revenue, COUNT(*) as count FROM orders WHERE status != 'cancelled'").get() as any;
  const monthRow = db.prepare("SELECT COALESCE(SUM(total), 0) as revenue, COUNT(*) as count FROM orders WHERE status != 'cancelled' AND created_at >= datetime('now', 'start of month')").get() as any;
  const orderStatusRows = db.prepare('SELECT status, COUNT(*) as c FROM orders GROUP BY status').all() as any[];
  const ordersByStatus: Record<string, number> = { placed: 0, confirmed: 0, in_production: 0, shipped: 0, delivered: 0, cancelled: 0 };
  for (const r of orderStatusRows) ordersByStatus[r.status] = Number(r.c);

  const productStatusRows = db.prepare('SELECT status, COUNT(*) as c FROM products GROUP BY status').all() as any[];
  const productsByStatus: Record<string, number> = { approved: 0, pending: 0, draft: 0, rejected: 0, archived: 0 };
  for (const r of productStatusRows) productsByStatus[r.status] = Number(r.c);

  const customers = Number((db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get() as any).c);
  const artisans = Number((db.prepare('SELECT COUNT(*) as c FROM artisan_profiles').get() as any).c);
  const pendingApplications = Number((db.prepare("SELECT COUNT(*) as c FROM artisan_applications WHERE status = 'pending'").get() as any).c);
  const subscribers = Number((db.prepare('SELECT COUNT(*) as c FROM newsletter_subscribers').get() as any).c);
  const stories = Number((db.prepare('SELECT COUNT(*) as c FROM stories').get() as any).c);
  const avgOrder = revenueRow.count ? Math.round(Number(revenueRow.revenue) / Number(revenueRow.count)) : 0;

  const recentOrders = (
    db
      .prepare(
        `SELECT o.id, o.order_number as orderNumber, o.total, o.status, o.created_at as createdAt, o.shipping_city as city, o.shipping_state as state,
                u.name as customerName, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) as itemCount
         FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC LIMIT 8`,
      )
      .all() as any[]
  ).map((r) => ({ ...r, id: Number(r.id), total: Number(r.total), itemCount: Number(r.itemCount) }));

  const topCategories = (
    db
      .prepare(
        `SELECT c.name, c.slug, COALESCE(SUM(oi.line_total), 0) as revenue, COALESCE(SUM(oi.quantity), 0) as units
         FROM order_items oi JOIN products p ON p.id = oi.product_id JOIN categories c ON c.id = p.category_id
         WHERE oi.item_status != 'cancelled' GROUP BY c.id ORDER BY revenue DESC LIMIT 6`,
      )
      .all() as any[]
  ).map((r) => ({ ...r, revenue: Number(r.revenue), units: Number(r.units) }));

  const topMakers = (
    db
      .prepare(
        `SELECT a.slug, a.display_name as displayName, a.location, c.name as craftName, COALESCE(SUM(oi.line_total), 0) as revenue, COALESCE(SUM(oi.quantity), 0) as units
         FROM artisan_profiles a JOIN categories c ON c.id = a.craft_category_id
         LEFT JOIN order_items oi ON oi.artisan_id = a.id AND oi.item_status != 'cancelled'
         GROUP BY a.id ORDER BY revenue DESC LIMIT 5`,
      )
      .all() as any[]
  ).map((r) => ({ ...r, revenue: Number(r.revenue), units: Number(r.units) }));

  const monthlyRows = db
    .prepare(
      `SELECT strftime('%Y-%m', created_at) as month, COALESCE(SUM(total), 0) as revenue, COUNT(*) as orders
       FROM orders WHERE status != 'cancelled' AND created_at >= datetime('now', '-5 months', 'start of month')
       GROUP BY strftime('%Y-%m', created_at)`,
    )
    .all() as any[];
  const monthly: Array<{ month: string; revenue: number; orders: number }> = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const hit = monthlyRows.find((r) => r.month === key);
    monthly.push({ month: key, revenue: hit ? Number(hit.revenue) : 0, orders: hit ? Number(hit.orders) : 0 });
  }

  const recentReviews = (
    db
      .prepare(
        `SELECT r.id, r.rating, r.title, r.customer_name as customerName, r.created_at as createdAt, p.title as productTitle, p.slug as productSlug
         FROM reviews r JOIN products p ON p.id = r.product_id WHERE r.order_item_id IS NOT NULL ORDER BY r.created_at DESC LIMIT 5`,
      )
      .all() as any[]
  );

  res.json({
    kpis: {
      revenue: Number(revenueRow.revenue),
      orderCount: Number(revenueRow.count),
      monthRevenue: Number(monthRow.revenue),
      monthOrders: Number(monthRow.count),
      avgOrderValue: avgOrder,
      customers,
      artisans,
      pendingApplications,
      pendingProducts: productsByStatus.pending ?? 0,
      approvedProducts: productsByStatus.approved ?? 0,
      subscribers,
      stories,
    },
    ordersByStatus,
    productsByStatus,
    recentOrders,
    topCategories,
    topMakers,
    monthly,
    recentReviews,
  });
});

// ---------------------------------------------------------------------------
// Maker applications
// ---------------------------------------------------------------------------

adminRouter.get('/applications', (req, res) => {
  const db = getDb();
  const status = strParam(req.query.status);
  const rows = db
    .prepare(
      `SELECT aa.*, u.name as applicantName, u.email as applicantEmail, c.name as craftName
       FROM artisan_applications aa JOIN users u ON u.id = aa.user_id JOIN categories c ON c.id = aa.craft_category_id
       ${status && status !== 'all' ? 'WHERE aa.status = ?' : ''} ORDER BY CASE aa.status WHEN 'pending' THEN 0 ELSE 1 END, aa.created_at DESC`,
    )
    .all(...(status && status !== 'all' ? [status] : [])) as any[];
  res.json({
    applications: rows.map((r) => ({
      id: Number(r.id),
      userId: Number(r.user_id),
      applicantName: r.applicantName,
      applicantEmail: r.applicantEmail,
      craftCategoryId: Number(r.craft_category_id),
      craftName: r.craftName,
      displayName: r.display_name,
      location: r.location,
      yearsExperience: Number(r.years_experience),
      story: r.story,
      whyMaderoot: r.why_maderoot,
      portfolioUrl: r.portfolio_url ?? null,
      status: r.status,
      adminNote: r.admin_note ?? null,
      createdAt: r.created_at,
      reviewedAt: r.reviewed_at ?? null,
    })),
  });
});

const appDecisionSchema = z.object({
  action: z.enum(['approve', 'reject']),
  adminNote: z.string().trim().max(600).optional().or(z.literal('')),
});

adminRouter.patch('/applications/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const input = parseWith(appDecisionSchema, req.body);
  const app = db.prepare('SELECT * FROM artisan_applications WHERE id = ?').get(id) as any;
  if (!app) throw new HttpError(404, 'Application not found.');
  if (app.status !== 'pending') throw new HttpError(409, 'This application has already been reviewed.');
  const now = nowIso();
  let profileSlug: string | null = null;

  transaction((tx) => {
    if (input.action === 'reject') {
      tx.prepare("UPDATE artisan_applications SET status = 'rejected', admin_note = ?, reviewed_at = ? WHERE id = ?").run(input.adminNote || null, now, id);
      return;
    }
    tx.prepare("UPDATE artisan_applications SET status = 'approved', admin_note = ?, reviewed_at = ? WHERE id = ?").run(input.adminNote || null, now, id);
    tx.prepare("UPDATE users SET role = 'artisan' WHERE id = ? AND role = 'customer'").run(app.user_id);
    const existingProfile = tx.prepare('SELECT id, slug FROM artisan_profiles WHERE user_id = ?').get(app.user_id) as any;
    if (existingProfile) {
      profileSlug = existingProfile.slug;
      return;
    }
    const existingSlugs = new Set((tx.prepare('SELECT slug FROM artisan_profiles').all() as any[]).map((r) => String(r.slug)));
    profileSlug = uniqueSlug(app.display_name, existingSlugs);
    const shortBio = String(app.story).replace(/\s+/g, ' ').slice(0, 180).trim() + (String(app.story).length > 180 ? '…' : '');
    tx.prepare(
      `INSERT INTO artisan_profiles (user_id, slug, display_name, craft_category_id, location, years_experience, short_bio, story, portrait_url, workshop_url, quote, philosophy, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, '', '', ?)`,
    ).run(app.user_id, profileSlug, app.display_name, app.craft_category_id, app.location, app.years_experience, shortBio, app.story, now);
  });

  res.json({ ok: true, status: input.action === 'approve' ? 'approved' : 'rejected', profileSlug });
});

// ---------------------------------------------------------------------------
// Product moderation
// ---------------------------------------------------------------------------

adminRouter.get('/products', (req, res) => {
  const db = getDb();
  const status = strParam(req.query.status);
  const q = strParam(req.query.q);
  const where: string[] = [];
  const args: any[] = [];
  if (status && status !== 'all') {
    where.push('p.status = ?');
    args.push(status);
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    where.push("(p.title LIKE ? ESCAPE '\\' OR a.display_name LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\')");
    args.push(like, like, like);
  }
  const rows = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.blurb, p.base_price as price, p.stock, p.status, p.featured, p.rejection_note as rejectionNote, p.created_at as createdAt, p.updated_at as updatedAt,
              c.name as categoryName, c.slug as categorySlug, a.id as makerId, a.display_name as makerName, a.slug as makerSlug,
              (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) as image,
              COALESCE((SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.product_id = p.id AND oi.item_status != 'cancelled'), 0) as unitsSold,
              COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id), 0) as rating
       FROM products p JOIN categories c ON c.id = p.category_id JOIN artisan_profiles a ON a.id = p.artisan_id
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
       ORDER BY CASE p.status WHEN 'pending' THEN 0 ELSE 1 END, p.updated_at DESC LIMIT 250`,
    )
    .all(...args) as any[];
  res.json({
    products: rows.map((r) => ({
      ...r,
      id: Number(r.id),
      makerId: Number(r.makerId),
      price: Number(r.price),
      stock: Number(r.stock),
      featured: Boolean(r.featured),
      unitsSold: Number(r.unitsSold),
      rating: Number(r.rating),
    })),
  });
});

const productDecisionSchema = z.object({
  action: z.enum(['approve', 'reject', 'feature', 'unfeature', 'archive', 'restore']),
  note: z.string().trim().max(500).optional().or(z.literal('')),
});

adminRouter.patch('/products/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const input = parseWith(productDecisionSchema, req.body);
  const product = db.prepare('SELECT id, title, status FROM products WHERE id = ?').get(id) as any;
  if (!product) throw new HttpError(404, 'Product not found.');
  const now = nowIso();
  switch (input.action) {
    case 'approve':
      db.prepare("UPDATE products SET status = 'approved', rejection_note = NULL, updated_at = ? WHERE id = ?").run(now, id);
      break;
    case 'reject':
      if (!input.note?.trim()) throw new HttpError(400, 'Add a short note so the maker knows what to improve.', { note: 'Required' });
      db.prepare("UPDATE products SET status = 'rejected', rejection_note = ?, updated_at = ? WHERE id = ?").run(input.note.trim(), now, id);
      break;
    case 'feature':
      db.prepare("UPDATE products SET featured = 1, updated_at = ? WHERE id = ? AND status = 'approved'").run(now, id);
      break;
    case 'unfeature':
      db.prepare('UPDATE products SET featured = 0, updated_at = ? WHERE id = ?').run(now, id);
      break;
    case 'archive':
      db.prepare("UPDATE products SET status = 'archived', updated_at = ? WHERE id = ?").run(now, id);
      break;
    case 'restore':
      db.prepare("UPDATE products SET status = 'approved', updated_at = ? WHERE id = ?").run(now, id);
      break;
  }
  const updated = db.prepare('SELECT id, status, featured, rejection_note as rejectionNote FROM products WHERE id = ?').get(id) as any;
  res.json({ product: { ...updated, id: Number(updated.id), featured: Boolean(updated.featured) } });
});

// ---------------------------------------------------------------------------
// Orders, customers, artisans
// ---------------------------------------------------------------------------

adminRouter.get('/orders', (req, res) => {
  const db = getDb();
  const status = strParam(req.query.status);
  const q = strParam(req.query.q);
  const where: string[] = [];
  const args: any[] = [];
  if (status && status !== 'all') {
    where.push('o.status = ?');
    args.push(status);
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    where.push("(o.order_number LIKE ? ESCAPE '\\' OR u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\')");
    args.push(like, like, like);
  }
  const rows = db
    .prepare(`SELECT o.id FROM orders o JOIN users u ON u.id = o.user_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY o.created_at DESC LIMIT 200`)
    .all(...args) as any[];
  const orders = rows.map((r) => getOrderById(db, Number(r.id))).filter(Boolean);
  res.json({ orders });
});

const adminItemSchema = z.object({
  status: z.enum(['placed', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled']),
  trackingNote: z.string().trim().max(400).optional().or(z.literal('')),
});

adminRouter.patch('/orders/:id/items/:itemId', (req, res) => {
  const db = getDb();
  const orderId = Number(req.params.id);
  const itemId = Number(req.params.itemId);
  const input = parseWith(adminItemSchema, req.body);
  const item = db.prepare('SELECT * FROM order_items WHERE id = ? AND order_id = ?').get(itemId, orderId) as any;
  if (!item) throw new HttpError(404, 'Order item not found.');
  const current = item.item_status as OrderItemStatus;
  const next = input.status as OrderItemStatus;
  const now = nowIso();
  transaction((tx) => {
    if (next === 'cancelled' && current !== 'cancelled') {
      tx.prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?').run(Number(item.quantity), now, Number(item.product_id));
    }
    if (current === 'cancelled' && next !== 'cancelled') {
      const product = tx.prepare('SELECT stock, title FROM products WHERE id = ?').get(Number(item.product_id)) as any;
      if (!product || Number(product.stock) < Number(item.quantity)) throw new HttpError(409, `Not enough stock of “${product?.title ?? 'this piece'}” to reinstate this item.`);
      tx.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?').run(Number(item.quantity), now, Number(item.product_id));
    }
    const note = input.trackingNote?.trim() || item.tracking_note || null;
    tx.prepare('UPDATE order_items SET item_status = ?, tracking_note = ?, updated_at = ? WHERE id = ?').run(next, note, now, itemId);
    recomputeOrderStatus(tx, orderId);
  });
  res.json({ order: getOrderById(db, orderId) });
});

adminRouter.get('/customers', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.created_at as createdAt,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) as orderCount,
              COALESCE((SELECT SUM(o.total) FROM orders o WHERE o.user_id = u.id AND o.status != 'cancelled'), 0) as totalSpend,
              (SELECT MAX(o.created_at) FROM orders o WHERE o.user_id = u.id) as lastOrderAt
       FROM users u WHERE u.role = 'customer' ORDER BY totalSpend DESC, u.created_at DESC`,
    )
    .all() as any[];
  res.json({ customers: rows.map((r) => ({ ...r, id: Number(r.id), orderCount: Number(r.orderCount), totalSpend: Number(r.totalSpend) })) });
});

adminRouter.get('/artisans', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.id, a.slug, a.display_name as displayName, a.location, a.years_experience as yearsExperience, a.portrait_url as portraitUrl, u.email,
              c.name as craftName, c.slug as craftSlug,
              (SELECT COUNT(*) FROM products p WHERE p.artisan_id = a.id AND p.status = 'approved') as productCount,
              (SELECT COUNT(*) FROM products p WHERE p.artisan_id = a.id AND p.status = 'pending') as pendingCount,
              COALESCE((SELECT SUM(oi.line_total) FROM order_items oi WHERE oi.artisan_id = a.id AND oi.item_status != 'cancelled'), 0) as revenue,
              COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r JOIN products p ON p.id = r.product_id WHERE p.artisan_id = a.id), 0) as rating
       FROM artisan_profiles a JOIN users u ON u.id = a.user_id JOIN categories c ON c.id = a.craft_category_id
       ORDER BY revenue DESC, a.id ASC`,
    )
    .all() as any[];
  res.json({
    artisans: rows.map((r) => ({
      ...r,
      id: Number(r.id),
      yearsExperience: Number(r.yearsExperience),
      productCount: Number(r.productCount),
      pendingCount: Number(r.pendingCount),
      revenue: Number(r.revenue),
      rating: Number(r.rating),
    })),
  });
});

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------

const blockSchema = z.object({
  type: z.enum(['paragraph', 'heading', 'quote', 'image']),
  text: z.string().trim().max(6000).optional().or(z.literal('')),
  url: z.string().trim().max(300).optional().or(z.literal('')),
  caption: z.string().trim().max(300).optional().or(z.literal('')),
});

const storySchema = z
  .object({
    title: z.string().trim().min(3, 'Give the story a title.').max(140),
    slug: z.string().trim().max(120).optional().or(z.literal('')),
    excerpt: z.string().trim().min(20, 'Write a short excerpt — at least 20 characters.').max(400),
    coverImage: z.string().trim().min(1, 'Add a cover image.').max(300),
    categoryId: z.preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.number().int().positive().nullable()),
    artisanId: z.preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.number().int().positive().nullable()),
    authorName: z.string().trim().max(80).optional().default('The MadeRoot Journal'),
    readTime: z.coerce.number().int().min(1).max(60).optional().default(5),
    body: z.array(blockSchema).min(1, 'Add at least one block of content.').max(80),
    featured: z.boolean().optional().default(false),
    published: z.boolean().optional().default(true),
  })
  .superRefine((story, ctx) => {
    story.body.forEach((b, i) => {
      if ((b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote') && !b.text) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Block ${i + 1} (${b.type}) needs text.`, path: ['body', i, 'text'] });
      }
      if (b.type === 'image' && !b.url) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Block ${i + 1} (image) needs an image URL.`, path: ['body', i, 'url'] });
      }
    });
  });

function storyForAdmin(id: number) {
  const row = getDb()
    .prepare(
      `SELECT s.*, c.name as categoryName, a.display_name as makerName FROM stories s
       LEFT JOIN categories c ON c.id = s.category_id LEFT JOIN artisan_profiles a ON a.id = s.artisan_id WHERE s.id = ?`,
    )
    .get(id) as any;
  if (!row) return null;
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: row.cover_image,
    categoryId: row.category_id ? Number(row.category_id) : null,
    artisanId: row.artisan_id ? Number(row.artisan_id) : null,
    categoryName: row.categoryName ?? null,
    makerName: row.makerName ?? null,
    authorName: row.author_name,
    readTime: Number(row.read_time),
    body: parseJson<StoryBlock[]>(row.body, []),
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    publishedAt: row.published_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

adminRouter.get('/stories', (_req, res) => {
  res.json({ stories: listStories(getDb()) });
});

adminRouter.get('/stories/:id', (req, res) => {
  const story = storyForAdmin(Number(req.params.id));
  if (!story) throw new HttpError(404, 'Story not found.');
  res.json({ story });
});

adminRouter.post('/stories', (req, res) => {
  const db = getDb();
  const input = parseWith(storySchema, req.body);
  const existing = new Set((db.prepare('SELECT slug FROM stories').all() as any[]).map((r) => String(r.slug)));
  const slug = uniqueSlug(input.slug || input.title, existing);
  const now = nowIso();
  const body = input.body.map((b) => {
    const clean: StoryBlock = { type: b.type };
    if (b.text) clean.text = b.text;
    if (b.url) clean.url = b.url;
    if (b.caption) clean.caption = b.caption;
    return clean;
  });
  const result = db
    .prepare(
      `INSERT INTO stories (slug, title, excerpt, cover_image, category_id, artisan_id, author_name, read_time, body, featured, published, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      slug,
      input.title,
      input.excerpt,
      input.coverImage,
      input.categoryId ?? null,
      input.artisanId ?? null,
      input.authorName || 'The MadeRoot Journal',
      input.readTime,
      JSON.stringify(body),
      input.featured ? 1 : 0,
      input.published ? 1 : 0,
      input.published ? now : null,
      now,
      now,
    );
  res.status(201).json({ story: storyForAdmin(Number(result.lastInsertRowid)) });
});

adminRouter.put('/stories/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM stories WHERE id = ?').get(id) as any;
  if (!existing) throw new HttpError(404, 'Story not found.');
  const input = parseWith(storySchema, req.body);
  let slug = existing.slug as string;
  if (input.slug && slugify(input.slug) !== slug) {
    const taken = db.prepare('SELECT id FROM stories WHERE slug = ? AND id != ?').get(slugify(input.slug), id);
    if (taken) throw new HttpError(409, 'That story slug is already in use.', { slug: 'Already in use' });
    slug = slugify(input.slug);
  }
  const now = nowIso();
  const body = input.body.map((b) => {
    const clean: StoryBlock = { type: b.type };
    if (b.text) clean.text = b.text;
    if (b.url) clean.url = b.url;
    if (b.caption) clean.caption = b.caption;
    return clean;
  });
  const publishedAt = input.published ? existing.published_at || now : null;
  db.prepare(
    `UPDATE stories SET slug = ?, title = ?, excerpt = ?, cover_image = ?, category_id = ?, artisan_id = ?, author_name = ?, read_time = ?, body = ?, featured = ?, published = ?, published_at = ?, updated_at = ? WHERE id = ?`,
  ).run(
    slug,
    input.title,
    input.excerpt,
    input.coverImage,
    input.categoryId ?? null,
    input.artisanId ?? null,
    input.authorName || 'The MadeRoot Journal',
    input.readTime,
    JSON.stringify(body),
    input.featured ? 1 : 0,
    input.published ? 1 : 0,
    publishedAt,
    now,
    id,
  );
  res.json({ story: storyForAdmin(id) });
});

adminRouter.delete('/stories/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM stories WHERE id = ?').get(id);
  if (!existing) throw new HttpError(404, 'Story not found.');
  db.prepare('DELETE FROM stories WHERE id = ?').run(id);
  res.json({ ok: true });
});

adminRouter.get('/story-refs', (_req, res) => {
  const db = getDb();
  const categories = db.prepare('SELECT id, slug, name FROM categories ORDER BY sort_order').all() as any[];
  const makers = db.prepare('SELECT id, slug, display_name as displayName FROM artisan_profiles ORDER BY display_name').all() as any[];
  res.json({ categories, makers });
});

adminRouter.get('/enquiries', (_req, res) => {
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
       ORDER BY CASE e.status WHEN 'open' THEN 0 WHEN 'replied' THEN 1 ELSE 2 END, e.created_at DESC LIMIT 200`,
    )
    .all() as any[];
  res.json({ enquiries: rows });
});

const adminEnquirySchema = z.object({
  status: z.enum(['open', 'replied', 'closed']),
  makerReply: z.string().trim().max(2000).optional(),
});

adminRouter.patch('/enquiries/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id, maker_reply as makerReply FROM enquiries WHERE id = ?').get(id) as any;
  if (!existing) throw new HttpError(404, 'Enquiry not found.');
  const input = parseWith(adminEnquirySchema, req.body);
  db.prepare('UPDATE enquiries SET status = ?, maker_reply = COALESCE(?, maker_reply), replied_at = ? WHERE id = ?').run(
    input.status,
    input.makerReply || null,
    nowIso(),
    id,
  );
  res.json({ ok: true });
});
