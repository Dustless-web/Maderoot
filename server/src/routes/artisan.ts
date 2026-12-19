import { Router } from 'express';
import { z } from 'zod';
import { requireArtisan, requireAuth } from '../auth';
import { getDb, nowIso, parseJson, transaction } from '../db';
import { intParam, parseWith, strParam } from '../http';
import { HttpError, recomputeOrderStatus } from '../services';
import { slugify, uniqueSlug } from '../../../shared/slug';
import type { ArtisanProfile, OptionGroup, OrderItemStatus } from '../../../shared/types';

export const artisanRouter = Router();

// ---------------------------------------------------------------------------
// Application (any signed-in customer may apply)
// ---------------------------------------------------------------------------

const applicationSchema = z.object({
  craftCategoryId: z.coerce.number().int().positive('Choose your craft.'),
  displayName: z.string().trim().min(2, 'Tell us the name you make under.').max(80),
  location: z.string().trim().min(2, 'Where is your studio?').max(120),
  yearsExperience: z.coerce.number().int().min(0).max(80),
  story: z.string().trim().min(60, 'Tell us a little more about your craft — at least 60 characters.').max(4000),
  whyMaderoot: z.string().trim().min(30, 'Share why MadeRoot feels like the right home — at least 30 characters.').max(2500),
  portfolioUrl: z.string().trim().url('Enter a full URL, e.g. https://…').max(300).optional().or(z.literal('')),
});

function mapApplication(row: any) {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    applicantName: row.applicantName,
    applicantEmail: row.applicantEmail,
    craftCategoryId: Number(row.craft_category_id),
    craftName: row.craftName,
    displayName: row.display_name,
    location: row.location,
    yearsExperience: Number(row.years_experience),
    story: row.story,
    whyMaderoot: row.why_maderoot,
    portfolioUrl: row.portfolio_url ?? null,
    status: row.status,
    adminNote: row.admin_note ?? null,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at ?? null,
  };
}

const APPLICATION_SELECT = `
  SELECT aa.*, u.name as applicantName, u.email as applicantEmail, c.name as craftName
  FROM artisan_applications aa
  JOIN users u ON u.id = aa.user_id
  JOIN categories c ON c.id = aa.craft_category_id
`;

artisanRouter.get('/application', requireAuth, (req, res) => {
  const row = getDb()
    .prepare(`${APPLICATION_SELECT} WHERE aa.user_id = ? ORDER BY aa.id DESC LIMIT 1`)
    .get(req.user!.id) as any;
  res.json({ application: row ? mapApplication(row) : null });
});

artisanRouter.post('/apply', requireAuth, (req, res) => {
  const db = getDb();
  if (req.user!.role === 'artisan') throw new HttpError(409, 'You are already an approved maker on MadeRoot.');
  const input = parseWith(applicationSchema, req.body);
  const craft = db.prepare('SELECT id FROM categories WHERE id = ?').get(input.craftCategoryId);
  if (!craft) throw new HttpError(400, 'Please choose a valid craft category.', { craftCategoryId: 'Unknown craft' });
  const latest = db.prepare('SELECT status FROM artisan_applications WHERE user_id = ? ORDER BY id DESC LIMIT 1').get(req.user!.id) as any;
  if (latest?.status === 'pending') throw new HttpError(409, 'Your application is already with our curation team. We usually reply within three working days.');
  const result = db
    .prepare(
      `INSERT INTO artisan_applications (user_id, craft_category_id, display_name, location, years_experience, story, why_maderoot, portfolio_url, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
    )
    .run(
      req.user!.id,
      input.craftCategoryId,
      input.displayName,
      input.location,
      input.yearsExperience,
      input.story,
      input.whyMaderoot,
      input.portfolioUrl || null,
      nowIso(),
    );
  const row = db.prepare(`${APPLICATION_SELECT} WHERE aa.id = ?`).get(Number(result.lastInsertRowid)) as any;
  res.status(201).json({ application: mapApplication(row) });
});

// ---------------------------------------------------------------------------
// Everything below is for approved makers
// ---------------------------------------------------------------------------

artisanRouter.use(requireArtisan);

function profileFor(userId: number): ArtisanProfile {
  const row = getDb()
    .prepare(
      `SELECT a.*, c.name as craftName, c.slug as craftSlug FROM artisan_profiles a JOIN categories c ON c.id = a.craft_category_id WHERE a.user_id = ?`,
    )
    .get(userId) as any;
  if (!row) throw new HttpError(404, 'Maker profile not found.');
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    slug: row.slug,
    displayName: row.display_name,
    craftCategoryId: Number(row.craft_category_id),
    craftName: row.craftName,
    craftSlug: row.craftSlug,
    location: row.location,
    yearsExperience: Number(row.years_experience),
    shortBio: row.short_bio,
    story: row.story,
    portraitUrl: row.portrait_url ?? null,
    workshopUrl: row.workshop_url ?? null,
    quote: row.quote,
    philosophy: row.philosophy,
  };
}

artisanRouter.get('/profile', (req, res) => {
  res.json({ profile: profileFor(req.user!.id) });
});

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  yearsExperience: z.coerce.number().int().min(0).max(80),
  shortBio: z.string().trim().min(20, 'Write at least 20 characters.').max(300),
  story: z.string().trim().min(40, 'Tell your story in at least 40 characters.').max(5000),
  quote: z.string().trim().max(240).optional().default(''),
  philosophy: z.string().trim().max(300).optional().default(''),
  portraitUrl: z.string().trim().max(300).optional().or(z.literal('')),
  workshopUrl: z.string().trim().max(300).optional().or(z.literal('')),
});

artisanRouter.put('/profile', (req, res) => {
  const input = parseWith(profileSchema, req.body);
  const db = getDb();
  const profile = profileFor(req.user!.id);
  transaction((tx) => {
    tx.prepare(
      `UPDATE artisan_profiles SET display_name = ?, location = ?, years_experience = ?, short_bio = ?, story = ?, quote = ?, philosophy = ?, portrait_url = ?, workshop_url = ? WHERE id = ?`,
    ).run(
      input.displayName,
      input.location,
      input.yearsExperience,
      input.shortBio,
      input.story,
      input.quote,
      input.philosophy,
      input.portraitUrl || null,
      input.workshopUrl || null,
      profile.id,
    );
    tx.prepare('UPDATE users SET name = ? WHERE id = ?').run(input.displayName, req.user!.id);
    // Keep product maker name snapshots in open orders fresh for future views: stored snapshots intentionally remain.
  });
  res.json({ profile: profileFor(req.user!.id) });
});

// Dashboard ---------------------------------------------------------------

artisanRouter.get('/dashboard', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const pid = profile.id;

  const productCounts = db
    .prepare('SELECT status, COUNT(*) as c FROM products WHERE artisan_id = ? GROUP BY status')
    .all(pid) as any[];
  const productsByStatus: Record<string, number> = { approved: 0, pending: 0, draft: 0, rejected: 0, archived: 0 };
  for (const r of productCounts) productsByStatus[r.status] = Number(r.c);

  const salesRow = db
    .prepare(
      `SELECT COALESCE(SUM(oi.quantity), 0) as units, COALESCE(SUM(oi.line_total), 0) as revenue
       FROM order_items oi WHERE oi.artisan_id = ? AND oi.item_status != 'cancelled'`,
    )
    .get(pid) as any;

  const monthRow = db
    .prepare(
      `SELECT COALESCE(SUM(oi.line_total), 0) as revenue, COALESCE(SUM(oi.quantity), 0) as units
       FROM order_items oi JOIN orders o ON o.id = oi.order_id
       WHERE oi.artisan_id = ? AND oi.item_status != 'cancelled' AND o.created_at >= datetime('now', 'start of month')`,
    )
    .get(pid) as any;

  const statusRows = db
    .prepare('SELECT item_status as status, COUNT(*) as c FROM order_items WHERE artisan_id = ? GROUP BY item_status')
    .all(pid) as any[];
  const itemsByStatus: Record<string, number> = { placed: 0, confirmed: 0, in_production: 0, shipped: 0, delivered: 0, cancelled: 0 };
  for (const r of statusRows) itemsByStatus[r.status] = Number(r.c);

  const ratingRow = db
    .prepare(
      `SELECT COALESCE(ROUND(AVG(r.rating), 2), 0) as average, COUNT(*) as count
       FROM reviews r JOIN products p ON p.id = r.product_id WHERE p.artisan_id = ?`,
    )
    .get(pid) as any;

  const recentOrders = db
    .prepare(
      `SELECT oi.id, oi.order_id as orderId, o.order_number as orderNumber, o.created_at as createdAt,
              o.shipping_name as customerName, o.shipping_city as city, o.shipping_state as state, o.delivery_method as deliveryMethod,
              oi.title, oi.slug, oi.image_url as image, oi.quantity, oi.unit_price as unitPrice, oi.line_total as lineTotal,
              oi.item_status as itemStatus, oi.tracking_note as trackingNote, oi.selections, oi.product_id as productId
       FROM order_items oi JOIN orders o ON o.id = oi.order_id
       WHERE oi.artisan_id = ? ORDER BY o.created_at DESC, oi.id DESC LIMIT 8`,
    )
    .all(pid) as any[];

  const monthlyRows = db
    .prepare(
      `SELECT strftime('%Y-%m', o.created_at) as month, COALESCE(SUM(oi.line_total), 0) as revenue, COALESCE(SUM(oi.quantity), 0) as units
       FROM order_items oi JOIN orders o ON o.id = oi.order_id
       WHERE oi.artisan_id = ? AND oi.item_status != 'cancelled' AND o.created_at >= datetime('now', '-5 months', 'start of month')
       GROUP BY strftime('%Y-%m', o.created_at) ORDER BY month ASC`,
    )
    .all(pid) as any[];
  const monthly: Array<{ month: string; revenue: number; units: number }> = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const hit = monthlyRows.find((r) => r.month === key);
    monthly.push({ month: key, revenue: hit ? Number(hit.revenue) : 0, units: hit ? Number(hit.units) : 0 });
  }

  const lowStock = db
    .prepare(
      `SELECT p.id, p.title, p.slug, p.stock, p.status, (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) as image
       FROM products p WHERE p.artisan_id = ? AND p.status = 'approved' AND p.stock <= 5 ORDER BY p.stock ASC LIMIT 6`,
    )
    .all(pid) as any[];

  const topProducts = db
    .prepare(
      `SELECT p.id, p.title, p.slug, (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) as image,
              COALESCE(SUM(CASE WHEN oi.item_status != 'cancelled' THEN oi.quantity ELSE 0 END), 0) as units,
              COALESCE(SUM(CASE WHEN oi.item_status != 'cancelled' THEN oi.line_total ELSE 0 END), 0) as revenue
       FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id
       WHERE p.artisan_id = ? AND p.status = 'approved'
       GROUP BY p.id ORDER BY revenue DESC, units DESC LIMIT 5`,
    )
    .all(pid) as any[];

  const reviewCount = Number((db.prepare('SELECT COUNT(*) as c FROM reviews r JOIN products p ON p.id = r.product_id WHERE p.artisan_id = ?').get(pid) as any).c);

  res.json({
    profile,
    kpis: {
      approvedProducts: productsByStatus.approved ?? 0,
      pendingProducts: productsByStatus.pending ?? 0,
      draftProducts: productsByStatus.draft ?? 0,
      rejectedProducts: productsByStatus.rejected ?? 0,
      unitsSold: Number(salesRow.units),
      grossRevenue: Number(salesRow.revenue),
      monthRevenue: Number(monthRow.revenue),
      monthUnits: Number(monthRow.units),
      averageRating: Number(ratingRow.average),
      reviewCount: Number(ratingRow.count),
      needsAction: (itemsByStatus.placed ?? 0) + (itemsByStatus.confirmed ?? 0) + (itemsByStatus.in_production ?? 0),
    },
    itemsByStatus,
    productsByStatus,
    recentOrders: recentOrders.map((r) => ({ ...r, selections: parseJson(r.selections, []), unitPrice: Number(r.unitPrice), lineTotal: Number(r.lineTotal), quantity: Number(r.quantity) })),
    monthly,
    lowStock: lowStock.map((p) => ({ ...p, stock: Number(p.stock) })),
    topProducts: topProducts.map((p) => ({ ...p, units: Number(p.units), revenue: Number(p.revenue) })),
  });
});

// Products ----------------------------------------------------------------

const optionChoiceSchema = z.object({
  id: z.string().trim().min(1).max(40).regex(/^[a-zA-Z0-9_-]+$/, 'Choice ids may use letters, numbers, - and _.'),
  label: z.string().trim().min(1, 'Every choice needs a label.').max(60),
  delta: z.coerce.number().int().min(-100000).max(500000),
  swatch: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Swatch must be a hex colour like #B8664D.').optional().or(z.literal('')),
});

const optionGroupSchema = z
  .object({
    id: z.string().trim().min(1).max(40).regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Group ids must start with a letter and use letters, numbers or _.'),
    label: z.string().trim().min(1, 'Every option group needs a label.').max(60),
    type: z.enum(['choice', 'text', 'toggle']),
    required: z.boolean().optional(),
    help: z.string().trim().max(200).optional(),
    choices: z.array(optionChoiceSchema).max(12).optional(),
    placeholder: z.string().trim().max(80).optional(),
    maxLength: z.coerce.number().int().min(1).max(200).optional(),
    delta: z.coerce.number().int().min(-100000).max(500000).optional(),
  })
  .superRefine((group, ctx) => {
    if (group.type === 'choice') {
      if (!group.choices || group.choices.length < 1) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Choice groups need at least one choice.', path: ['choices'] });
      } else {
        const ids = new Set(group.choices.map((c) => c.id));
        if (ids.size !== group.choices.length) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Choice ids must be unique within a group.', path: ['choices'] });
        }
      }
    }
  });

const productSchema = z
  .object({
    title: z.string().trim().min(3, 'Give your piece a title.').max(110),
    categoryId: z.coerce.number().int().positive('Choose a craft category.'),
    blurb: z.string().trim().min(12, 'Write a short description — at least 12 characters.').max(280),
    story: z.string().trim().min(30, 'Tell buyers how this piece is made — at least 30 characters.').max(5000),
    technique: z.string().trim().max(500).optional().default(''),
    materials: z.string().trim().min(2, 'List the materials.').max(200),
    dimensions: z.string().trim().max(120).optional().default(''),
    care: z.string().trim().max(500).optional().default(''),
    basePrice: z.coerce.number().int().min(50, 'Price must be at least ₹50.').max(500000, 'Maximum price is ₹5,00,000.'),
    stock: z.coerce.number().int().min(0, 'Stock cannot be negative.').max(999),
    madeToOrder: z.boolean().optional().default(false),
    leadTimeDays: z.coerce.number().int().min(1).max(60).optional().default(7),
    options: z.array(optionGroupSchema).max(8).optional().default([]),
    imageUrl: z.string().trim().max(300).optional().or(z.literal('')),
    imageAlt: z.string().trim().max(200).optional().or(z.literal('')),
    status: z.enum(['draft', 'pending']).optional(),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<string>();
    for (const g of data.options) {
      if (ids.has(g.id)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Duplicate option group id “${g.id}”.`, path: ['options'] });
      ids.add(g.id);
    }
  });

function normalizeOptions(options: z.infer<typeof optionGroupSchema>[]): OptionGroup[] {
  return options.map((g) => ({
    id: g.id,
    label: g.label,
    type: g.type,
    ...(g.required ? { required: true } : {}),
    ...(g.help ? { help: g.help } : {}),
    ...(g.type === 'choice'
      ? { choices: (g.choices ?? []).map((c) => ({ id: c.id, label: c.label, delta: c.delta, ...(c.swatch ? { swatch: c.swatch } : {}) })) }
      : {}),
    ...(g.type === 'text' ? { ...(g.placeholder ? { placeholder: g.placeholder } : {}), ...(g.maxLength ? { maxLength: g.maxLength } : {}) } : {}),
    ...(g.type === 'toggle' || g.type === 'text' ? { delta: g.delta ?? 0 } : {}),
  }));
}

function artisanProductRow(db: ReturnType<typeof getDb>, productId: number, artisanId: number) {
  const row = db
    .prepare(
      `SELECT p.*, c.name as categoryName, c.slug as categorySlug,
              COALESCE((SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.product_id = p.id AND oi.item_status != 'cancelled'), 0) as unitsSold,
              COALESCE((SELECT SUM(oi.line_total) FROM order_items oi WHERE oi.product_id = p.id AND oi.item_status != 'cancelled'), 0) as revenue,
              COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id), 0) as rating,
              (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) as reviewCount
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ? AND p.artisan_id = ?`,
    )
    .get(productId, artisanId) as any;
  if (!row) return null;
  const images = (db.prepare('SELECT id, url, alt, sort_order as sortOrder FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC').all(productId) as any[]).map((i) => ({
    id: Number(i.id),
    url: i.url,
    alt: i.alt,
    sortOrder: Number(i.sortOrder),
  }));
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    blurb: row.blurb,
    story: row.story,
    technique: row.technique,
    materials: row.materials,
    dimensions: row.dimensions,
    care: row.care,
    basePrice: Number(row.base_price),
    stock: Number(row.stock),
    status: row.status,
    featured: Boolean(row.featured),
    madeToOrder: Boolean(row.made_to_order),
    leadTimeDays: Number(row.lead_time_days),
    options: parseJson<OptionGroup[]>(row.options, []),
    imageAlt: row.image_alt,
    rejectionNote: row.rejection_note ?? null,
    categoryId: Number(row.category_id),
    categoryName: row.categoryName,
    categorySlug: row.categorySlug,
    images,
    image: images[0]?.url ?? '',
    rating: Number(row.rating),
    reviewCount: Number(row.reviewCount),
    unitsSold: Number(row.unitsSold),
    revenue: Number(row.revenue),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

artisanRouter.get('/products', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const status = strParam(req.query.status);
  const rows = db
    .prepare(`SELECT id FROM products WHERE artisan_id = ? ${status ? 'AND status = ?' : ''} ORDER BY updated_at DESC, id DESC`)
    .all(...(status ? [profile.id, status] : [profile.id])) as any[];
  const products = rows.map((r) => artisanProductRow(db, Number(r.id), profile.id)).filter(Boolean);
  res.json({ products });
});

artisanRouter.get('/products/:id', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const product = artisanProductRow(db, Number(req.params.id), profile.id);
  if (!product) throw new HttpError(404, 'Product not found.');
  res.json({ product });
});

artisanRouter.post('/products', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const input = parseWith(productSchema, req.body);
  const category = db.prepare('SELECT id, slug FROM categories WHERE id = ?').get(input.categoryId) as any;
  if (!category) throw new HttpError(400, 'Please choose a valid craft category.', { categoryId: 'Unknown category' });
  const existing = new Set((db.prepare('SELECT slug FROM products').all() as any[]).map((r) => String(r.slug)));
  const slug = uniqueSlug(input.title, existing);
  const status = input.status === 'draft' ? 'draft' : 'pending';
  const now = nowIso();
  const options = normalizeOptions(input.options);
  const imageUrl = input.imageUrl || `/images/editorial/crafted-still-life.webp`;
  const imageAlt = input.imageAlt || input.title;
  const result = db
    .prepare(
      `INSERT INTO products (artisan_id, category_id, slug, title, blurb, story, technique, materials, dimensions, care, base_price, stock, status, featured, made_to_order, lead_time_days, tags, options, image_alt, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      profile.id,
      input.categoryId,
      slug,
      input.title,
      input.blurb,
      input.story,
      input.technique,
      input.materials,
      input.dimensions,
      input.care,
      input.basePrice,
      input.stock,
      status,
      input.madeToOrder ? 1 : 0,
      input.leadTimeDays,
      JSON.stringify([profile.craftName, 'Handmade']),
      JSON.stringify(options),
      imageAlt,
      now,
      now,
    );
  const productId = Number(result.lastInsertRowid);
  db.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, 0)').run(productId, imageUrl, imageAlt);
  res.status(201).json({ product: artisanProductRow(db, productId, profile.id) });
});

artisanRouter.put('/products/:id', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const productId = Number(req.params.id);
  const existing = db.prepare('SELECT id, status FROM products WHERE id = ? AND artisan_id = ?').get(productId, profile.id) as any;
  if (!existing) throw new HttpError(404, 'Product not found.');
  const input = parseWith(productSchema, req.body);
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(input.categoryId);
  if (!category) throw new HttpError(400, 'Please choose a valid craft category.', { categoryId: 'Unknown category' });
  const options = normalizeOptions(input.options);
  // Edits to rejected or archived items go back into the review queue.
  const nextStatus = existing.status === 'rejected' || existing.status === 'archived' ? 'pending' : existing.status;
  const now = nowIso();
  transaction((tx) => {
    tx.prepare(
      `UPDATE products SET category_id = ?, title = ?, blurb = ?, story = ?, technique = ?, materials = ?, dimensions = ?, care = ?, base_price = ?, stock = ?, made_to_order = ?, lead_time_days = ?, options = ?, image_alt = ?, status = ?, rejection_note = CASE WHEN ? = 'pending' THEN NULL ELSE rejection_note END, updated_at = ? WHERE id = ?`,
    ).run(
      input.categoryId,
      input.title,
      input.blurb,
      input.story,
      input.technique,
      input.materials,
      input.dimensions,
      input.care,
      input.basePrice,
      input.stock,
      input.madeToOrder ? 1 : 0,
      input.leadTimeDays,
      JSON.stringify(options),
      input.imageAlt || input.title,
      nextStatus,
      nextStatus,
      now,
      productId,
    );
    if (input.imageUrl) {
      const count = Number((tx.prepare('SELECT COUNT(*) as c FROM product_images WHERE product_id = ?').get(productId) as any).c);
      if (count === 0) tx.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, 0)').run(productId, input.imageUrl, input.imageAlt || input.title);
    }
  });
  res.json({ product: artisanProductRow(db, productId, profile.id) });
});

const productStatusSchema = z.object({ status: z.enum(['draft', 'pending', 'archived']) });

artisanRouter.patch('/products/:id/status', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const productId = Number(req.params.id);
  const existing = db.prepare('SELECT id, status FROM products WHERE id = ? AND artisan_id = ?').get(productId, profile.id) as any;
  if (!existing) throw new HttpError(404, 'Product not found.');
  const input = parseWith(productStatusSchema, req.body);
  if (existing.status === 'pending' && input.status !== 'draft') {
    // withdrawing a pending submission back to draft is fine; resubmitting is from draft
  }
  const next = input.status === 'pending' && existing.status === 'rejected' ? 'pending' : input.status;
  db.prepare('UPDATE products SET status = ?, updated_at = ? WHERE id = ?').run(next, nowIso(), productId);
  res.json({ product: artisanProductRow(db, productId, profile.id) });
});

const imageSchema = z.object({
  url: z.string().trim().min(1, 'Upload an image first.').max(300),
  alt: z.string().trim().max(200).optional().default(''),
});

artisanRouter.post('/products/:id/images', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const productId = Number(req.params.id);
  const existing = db.prepare('SELECT id, title FROM products WHERE id = ? AND artisan_id = ?').get(productId, profile.id) as any;
  if (!existing) throw new HttpError(404, 'Product not found.');
  const input = parseWith(imageSchema, req.body);
  const count = Number((db.prepare('SELECT COUNT(*) as c FROM product_images WHERE product_id = ?').get(productId) as any).c);
  if (count >= 6) throw new HttpError(409, 'You can keep up to six images per product.');
  db.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)').run(productId, input.url, input.alt || existing.title, count);
  db.prepare('UPDATE products SET updated_at = ? WHERE id = ?').run(nowIso(), productId);
  res.status(201).json({ product: artisanProductRow(db, productId, profile.id) });
});

artisanRouter.delete('/products/:id/images/:imageId', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const productId = Number(req.params.id);
  const imageId = Number(req.params.imageId);
  const existing = db.prepare('SELECT id FROM products WHERE id = ? AND artisan_id = ?').get(productId, profile.id);
  if (!existing) throw new HttpError(404, 'Product not found.');
  const img = db.prepare('SELECT id, url FROM product_images WHERE id = ? AND product_id = ?').get(imageId, productId) as any;
  if (!img) throw new HttpError(404, 'Image not found.');
  const urls = (db.prepare('SELECT url FROM product_images WHERE product_id = ? ORDER BY sort_order, id').all(productId) as any[]).map((r) => r.url);
  if (urls.length <= 1 && urls[0] === img.url) throw new HttpError(409, 'Every product needs at least one image.');
  if (urls.indexOf(img.url) !== urls.lastIndexOf(img.url)) {
    // The same url is used by another row; only remove this row.
  }
  db.prepare('DELETE FROM product_images WHERE id = ?').run(imageId);
  res.json({ product: artisanProductRow(db, productId, profile.id) });
});

// Order items ---------------------------------------------------------------

const ITEM_STATUSES: OrderItemStatus[] = ['placed', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled'];
const ARTISAN_TRANSITIONS: Record<OrderItemStatus, OrderItemStatus[]> = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['in_production', 'cancelled'],
  in_production: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const DEFAULT_TRACKING: Record<OrderItemStatus, string | null> = {
  placed: null,
  confirmed: 'Accepted by the maker. Materials are being gathered.',
  in_production: 'Your piece is being made by hand in the studio.',
  shipped: 'Packed by hand and handed to our delivery partner.',
  delivered: 'Delivered. We hope it brings you joy.',
  cancelled: 'This item was cancelled.',
};

function itemForArtisan(db: ReturnType<typeof getDb>, itemId: number, artisanId: number) {
  const row = db
    .prepare(
      `SELECT oi.id, oi.order_id as orderId, o.order_number as orderNumber, o.created_at as orderCreatedAt, o.status as orderStatus,
              o.shipping_name as customerName, o.shipping_phone as shippingPhone, o.shipping_line1 as shippingLine1, o.shipping_line2 as shippingLine2,
              o.shipping_city as shippingCity, o.shipping_state as shippingState, o.shipping_pincode as shippingPincode,
              o.delivery_method as deliveryMethod, o.notes as orderNotes,
              oi.product_id as productId, oi.title, oi.slug, oi.image_url as image, oi.unit_price as unitPrice, oi.quantity,
              oi.line_total as lineTotal, oi.selections, oi.item_status as itemStatus, oi.tracking_note as trackingNote, oi.updated_at as updatedAt
       FROM order_items oi JOIN orders o ON o.id = oi.order_id
       WHERE oi.id = ? AND oi.artisan_id = ?`,
    )
    .get(itemId, artisanId) as any;
  if (!row) return null;
  return {
    ...row,
    orderId: Number(row.orderId),
    productId: Number(row.productId),
    unitPrice: Number(row.unitPrice),
    quantity: Number(row.quantity),
    lineTotal: Number(row.lineTotal),
    selections: parseJson(row.selections, []),
  };
}

artisanRouter.get('/orders', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const status = strParam(req.query.status);
  const rows = db
    .prepare(`SELECT id FROM order_items WHERE artisan_id = ? ${status && status !== 'all' ? 'AND item_status = ?' : ''} ORDER BY updated_at DESC, id DESC LIMIT 200`)
    .all(...(status && status !== 'all' ? [profile.id, status] : [profile.id])) as any[];
  res.json({ items: rows.map((r) => itemForArtisan(db, Number(r.id), profile.id)).filter(Boolean) });
});

const itemUpdateSchema = z.object({
  status: z.enum(['placed', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled']),
  trackingNote: z.string().trim().max(400).optional().or(z.literal('')),
});

artisanRouter.patch('/order-items/:id', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const itemId = Number(req.params.id);
  const input = parseWith(itemUpdateSchema, req.body);
  const item = itemForArtisan(db, itemId, profile.id);
  if (!item) throw new HttpError(404, 'Order item not found.');
  const current = item.itemStatus as OrderItemStatus;
  if (current === input.status) {
    res.json({ item, orderStatus: item.orderStatus });
    return;
  }
  if (!ARTISAN_TRANSITIONS[current].includes(input.status)) {
    const allowed = ARTISAN_TRANSITIONS[current].length ? ARTISAN_TRANSITIONS[current].join(', ') : 'none — this step is final';
    throw new HttpError(409, `An item that is “${current.replace('_', ' ')}” can only move to: ${allowed}.`);
  }
  const note = input.trackingNote?.trim() || DEFAULT_TRACKING[input.status];
  let orderStatus = item.orderStatus as OrderItemStatus;
  transaction((tx) => {
    const now = nowIso();
    tx.prepare('UPDATE order_items SET item_status = ?, tracking_note = ?, updated_at = ? WHERE id = ?').run(input.status, note, now, itemId);
    if (input.status === 'cancelled' && current !== 'cancelled') {
      tx.prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?').run(item.quantity, now, item.productId);
    }
    orderStatus = recomputeOrderStatus(tx, item.orderId);
  });
  res.json({ item: itemForArtisan(db, itemId, profile.id), orderStatus });
});

// Enquiries & custom requests -----------------------------------------------

artisanRouter.get('/enquiries', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const rows = db
    .prepare(
      `SELECT e.id, e.user_id as userId, e.product_id as productId, p.slug as productSlug, p.title as productTitle,
              e.artisan_id as artisanId, a.slug as makerSlug, a.display_name as makerName,
              e.sender_name as senderName, e.sender_email as senderEmail, e.kind, e.subject, e.message,
              e.custom_details as customDetails, e.budget, e.status, e.maker_reply as makerReply,
              e.replied_at as repliedAt, e.created_at as createdAt
       FROM enquiries e
       LEFT JOIN products p ON p.id = e.product_id
       LEFT JOIN artisan_profiles a ON a.id = e.artisan_id
       WHERE e.artisan_id = ?
       ORDER BY CASE e.status WHEN 'open' THEN 0 WHEN 'replied' THEN 1 ELSE 2 END, e.created_at DESC LIMIT 100`,
    )
    .all(profile.id) as any[];
  res.json({ enquiries: rows });
});

const enquiryReplySchema = z.object({
  status: z.enum(['open', 'replied', 'closed']).optional().default('replied'),
  makerReply: z.string().trim().min(4, 'Write a brief reply to the customer.').max(2000),
});

artisanRouter.patch('/enquiries/:id', (req, res) => {
  const db = getDb();
  const profile = profileFor(req.user!.id);
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM enquiries WHERE id = ? AND artisan_id = ?').get(id, profile.id);
  if (!existing) throw new HttpError(404, 'Enquiry not found.');
  const input = parseWith(enquiryReplySchema, req.body);
  const now = nowIso();
  db.prepare('UPDATE enquiries SET maker_reply = ?, status = ?, replied_at = ? WHERE id = ?').run(input.makerReply, input.status, now, id);
  const row = db
    .prepare(
      `SELECT e.id, e.user_id as userId, e.product_id as productId, p.slug as productSlug, p.title as productTitle,
              e.artisan_id as artisanId, a.slug as makerSlug, a.display_name as makerName,
              e.sender_name as senderName, e.sender_email as senderEmail, e.kind, e.subject, e.message,
              e.custom_details as customDetails, e.budget, e.status, e.maker_reply as makerReply,
              e.replied_at as repliedAt, e.created_at as createdAt
       FROM enquiries e LEFT JOIN products p ON p.id = e.product_id LEFT JOIN artisan_profiles a ON a.id = e.artisan_id WHERE e.id = ?`,
    )
    .get(id) as any;
  res.json({ enquiry: row });
});

// Keep TypeScript aware of the shared status list
void ITEM_STATUSES;
void slugify;
void intParam;
