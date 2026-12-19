import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type {
  Address,
  CartLine,
  CartResponse,
  Category,
  MakerDetail,
  MakerSummary,
  OptionGroup,
  Order,
  OrderItem,
  OrderItemStatus,
  OrderStatus,
  ProductDetail,
  ProductSummary,
  Review,
  SelectionSnapshot,
  StoryDetail,
  StorySummary,
} from '../../shared/types';
import {
  EXPRESS_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
  MAX_QTY_PER_LINE,
  STANDARD_SHIPPING,
  STATUS_LABELS,
} from '../../shared/constants';
import { nowIso, parseJson, transaction } from './db';

export class HttpError extends Error {
  status: number;
  fields?: Record<string, string>;
  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

type Row = Record<string, any>;

function escapeLike(input: string): string {
  return input.replace(/[\\%_]/g, (m) => `\\${m}`);
}

// ---------------------------------------------------------------------------
// Product queries
// ---------------------------------------------------------------------------

const SUMMARY_SELECT = `
  SELECT p.id, p.slug, p.title, p.blurb, p.base_price as price, p.stock, p.featured, p.made_to_order as madeToOrder,
         p.lead_time_days as leadTimeDays, p.options, p.image_alt as imageAlt, p.created_at as createdAt,
         c.id as categoryId, c.slug as categorySlug, c.name as categoryName,
         a.id as makerId, a.slug as makerSlug, a.display_name as makerName, a.location as makerLocation,
         (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC, pi.id ASC LIMIT 1) as image,
         (SELECT COUNT(*) FROM product_images pi WHERE pi.product_id = p.id) as imageCount,
         COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id), 0) as rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) as reviewCount
  FROM products p
  JOIN categories c ON c.id = p.category_id
  JOIN artisan_profiles a ON a.id = p.artisan_id
`;

function mapSummary(row: Row): ProductSummary {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    blurb: row.blurb,
    price: Number(row.price),
    stock: Number(row.stock),
    category: { id: Number(row.categoryId), slug: row.categorySlug, name: row.categoryName },
    maker: { id: Number(row.makerId), slug: row.makerSlug, displayName: row.makerName, location: row.makerLocation },
    image: row.image || '/images/editorial/crafted-still-life.webp',
    imageAlt: row.imageAlt || row.title,
    rating: Number(row.rating || 0),
    reviewCount: Number(row.reviewCount || 0),
    featured: Boolean(row.featured),
    madeToOrder: Boolean(row.madeToOrder),
    leadTimeDays: Number(row.leadTimeDays || 5),
    customizable: parseJson<OptionGroup[]>(row.options, []).length > 0,
    createdAt: row.createdAt,
  };
}

export interface ProductListParams {
  q?: string;
  category?: string;
  maker?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  madeToOrder?: boolean;
  minRating?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ProductListResult {
  items: ProductSummary[];
  total: number;
  page: number;
  pages: number;
  limit: number;
  facets: {
    categories: Array<{ slug: string; name: string; count: number }>;
    makers: Array<{ slug: string; displayName: string; count: number }>;
    price: { min: number; max: number };
    inStock: number;
    madeToOrder: number;
  };
}

export function listProducts(db: DatabaseSync, params: ProductListParams): ProductListResult {
  const where: string[] = ["p.status = 'approved'"];
  const args: any[] = [];

  if (params.q && params.q.trim()) {
    const like = `%${escapeLike(params.q.trim())}%`;
    where.push(
      `(p.title LIKE ? ESCAPE '\\' OR p.blurb LIKE ? ESCAPE '\\' OR p.story LIKE ? ESCAPE '\\' OR p.materials LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\' OR a.display_name LIKE ? ESCAPE '\\' OR a.location LIKE ? ESCAPE '\\')`,
    );
    args.push(like, like, like, like, like, like, like);
  }
  if (params.category) {
    where.push('c.slug = ?');
    args.push(params.category);
  }
  if (params.maker) {
    where.push('a.slug = ?');
    args.push(params.maker);
  }
  if (typeof params.minPrice === 'number' && Number.isFinite(params.minPrice)) {
    where.push('p.base_price >= ?');
    args.push(params.minPrice);
  }
  if (typeof params.maxPrice === 'number' && Number.isFinite(params.maxPrice)) {
    where.push('p.base_price <= ?');
    args.push(params.maxPrice);
  }
  if (params.inStock) where.push('p.stock > 0');
  if (params.madeToOrder) where.push('p.made_to_order = 1');
  if (params.minRating) {
    where.push('(SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.product_id = p.id) >= ?');
    args.push(params.minRating);
  }

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const sortMap: Record<string, string> = {
    featured: 'p.featured DESC, rating DESC, p.created_at DESC',
    newest: 'p.created_at DESC',
    'price-asc': 'p.base_price ASC',
    'price-desc': 'p.base_price DESC',
    rating: 'rating DESC, reviewCount DESC',
    name: 'p.title COLLATE NOCASE ASC',
  };
  const orderSql = sortMap[params.sort ?? 'featured'] ?? sortMap.featured;

  const limit = Math.max(1, Math.min(48, params.limit ?? 24));
  const page = Math.max(1, params.page ?? 1);

  const totalRow = db
    .prepare(
      `SELECT COUNT(*) as count FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN artisan_profiles a ON a.id = p.artisan_id ${whereSql}`,
    )
    .get(...args) as Row;
  const total = Number(totalRow.count);

  const rows = db
    .prepare(`${SUMMARY_SELECT} ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`)
    .all(...args, limit, (page - 1) * limit) as Row[];
  const items = rows.map(mapSummary);

  const categoryFacets = db
    .prepare(
      `SELECT c.slug, c.name, COUNT(p.id) as count FROM categories c
       JOIN products p ON p.category_id = c.id AND p.status = 'approved'
       GROUP BY c.id ORDER BY c.sort_order ASC`,
    )
    .all() as Row[];
  const makerFacets = db
    .prepare(
      `SELECT a.slug, a.display_name as displayName, COUNT(p.id) as count FROM artisan_profiles a
       JOIN products p ON p.artisan_id = a.id AND p.status = 'approved'
       GROUP BY a.id ORDER BY count DESC, a.display_name ASC`,
    )
    .all() as Row[];
  const priceRow = db.prepare("SELECT MIN(base_price) as min, MAX(base_price) as max, SUM(CASE WHEN stock > 0 THEN 1 ELSE 0 END) as inStock, SUM(CASE WHEN made_to_order = 1 THEN 1 ELSE 0 END) as madeToOrder FROM products WHERE status = 'approved'").get() as Row;

  return {
    items,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    limit,
    facets: {
      categories: categoryFacets.map((r) => ({ slug: r.slug, name: r.name, count: Number(r.count) })),
      makers: makerFacets.map((r) => ({ slug: r.slug, displayName: r.displayName, count: Number(r.count) })),
      price: { min: Number(priceRow.min ?? 0), max: Number(priceRow.max ?? 0) },
      inStock: Number(priceRow.inStock ?? 0),
      madeToOrder: Number(priceRow.madeToOrder ?? 0),
    },
  };
}

export function listFeaturedProducts(db: DatabaseSync, limit = 8): ProductSummary[] {
  const rows = db
    .prepare(`${SUMMARY_SELECT} WHERE p.status = 'approved' AND p.featured = 1 ORDER BY rating DESC, p.created_at DESC LIMIT ?`)
    .all(Math.max(1, Math.min(24, limit))) as Row[];
  return rows.map(mapSummary);
}

export function listCategories(db: DatabaseSync): Category[] {
  const rows = db
    .prepare(
      `SELECT c.id, c.slug, c.name, c.tagline, c.description, c.image_url as imageUrl, c.accent,
              (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.status = 'approved') as productCount
       FROM categories c ORDER BY c.sort_order ASC`,
    )
    .all() as Row[];
  return rows.map((r) => ({ ...r, id: Number(r.id), productCount: Number(r.productCount) })) as Category[];
}

export function getCategoryBySlug(db: DatabaseSync, slug: string): (Category & { craftStory: string; technique: string; care: string }) | null {
  const row = db
    .prepare(
      `SELECT c.id, c.slug, c.name, c.tagline, c.description, c.craft_story as craftStory, c.technique, c.care,
              c.image_url as imageUrl, c.accent,
              (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.status = 'approved') as productCount
       FROM categories c WHERE c.slug = ?`,
    )
    .get(slug) as Row | undefined;
  if (!row) return null;
  return { ...row, id: Number(row.id), productCount: Number(row.productCount) } as any;
}

function makerDetailFromRow(row: Row): MakerDetail {
  return {
    id: Number(row.id),
    slug: row.slug,
    displayName: row.display_name,
    location: row.location,
    yearsExperience: Number(row.years_experience),
    craftName: row.craftName,
    craftSlug: row.craftSlug,
    portraitUrl: row.portrait_url || '',
    workshopUrl: row.workshop_url || null,
    shortBio: row.short_bio,
    story: row.story,
    philosophy: row.philosophy,
    quote: row.quote,
  };
}

const MAKER_SELECT = `
  SELECT a.*, c.name as craftName, c.slug as craftSlug,
         (SELECT COUNT(*) FROM products p WHERE p.artisan_id = a.id AND p.status = 'approved') as productCount
  FROM artisan_profiles a JOIN categories c ON c.id = a.craft_category_id
`;

export function listMakers(db: DatabaseSync): MakerDetail[] {
  const rows = db.prepare(`${MAKER_SELECT} ORDER BY a.id ASC`).all() as Row[];
  return rows.map((r) => ({ ...makerDetailFromRow(r), productCount: Number(r.productCount) }));
}

export function getMakerBySlug(db: DatabaseSync, slug: string): (MakerDetail & { productCount: number }) | null {
  const row = db.prepare(`${MAKER_SELECT} WHERE a.slug = ?`).get(slug) as Row | undefined;
  if (!row) return null;
  return { ...makerDetailFromRow(row), productCount: Number(row.productCount) };
}

export function getProductDetail(db: DatabaseSync, slug: string, opts: { includeUnpublished?: boolean; viewerId?: number } = {}): ProductDetail | null {
  const row = db
    .prepare(
      `${SUMMARY_SELECT.replace('p.image_alt as imageAlt,', 'p.image_alt as imageAlt, p.artisan_id as artisanRowId, p.status as status, p.story, p.technique, p.materials, p.dimensions, p.care, p.tags, p.options as optionsRaw,')} WHERE p.slug = ?`,
    )
    .get(slug) as Row | undefined;
  if (!row) return null;
  if (row.status !== 'approved' && !opts.includeUnpublished) return null;

  const summary = mapSummary(row);
  const images = (db.prepare('SELECT id, url, alt, sort_order as sortOrder FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC').all(summary.id) as Row[]).map((im) => ({
    id: Number(im.id),
    url: im.url,
    alt: im.alt,
    sortOrder: Number(im.sortOrder),
  }));
  const reviews = (db.prepare('SELECT id, rating, title, body, customer_name as customerName, verified, created_at as createdAt, user_id as userId FROM reviews WHERE product_id = ? ORDER BY created_at DESC LIMIT 60').all(summary.id) as Row[]).map(
    (r) => ({ ...r, id: Number(r.id), rating: Number(r.rating), verified: Boolean(r.verified), userId: r.userId ? Number(r.userId) : null }) as Review,
  );
  const dist: Record<string, number> = { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 };
  let sum = 0;
  for (const r of reviews) {
    dist[String(r.rating)] = (dist[String(r.rating)] ?? 0) + 1;
    sum += r.rating;
  }
  const makerRow = db.prepare(`${MAKER_SELECT} WHERE a.id = ?`).get(Number(row.makerId)) as Row;
  const catRow = db.prepare('SELECT id, slug, name, tagline, description, craft_story as craftStory, technique, care, image_url as imageUrl, accent FROM categories WHERE id = ?').get(Number(row.categoryId)) as Row;

  const relatedRows = db
    .prepare(`${SUMMARY_SELECT} WHERE p.status = 'approved' AND p.category_id = ? AND p.id != ? ORDER BY p.featured DESC, rating DESC LIMIT 4`)
    .all(Number(row.categoryId), summary.id) as Row[];

  return {
    ...summary,
    story: row.story,
    technique: row.technique,
    materials: row.materials,
    dimensions: row.dimensions,
    care: row.care,
    tags: parseJson<string[]>(row.tags, []),
    options: parseJson<OptionGroup[]>(row.optionsRaw, []),
    images: images.length ? images : [{ id: 0, url: summary.image, alt: summary.imageAlt, sortOrder: 0 }],
    makerDetail: makerDetailFromRow(makerRow),
    categoryDetail: { ...catRow, id: Number(catRow.id), productCount: 0 } as Category,
    reviews,
    reviewSummary: { average: reviews.length ? Math.round((sum / reviews.length) * 10) / 10 : 0, count: reviews.length, distribution: dist },
    related: relatedRows.map(mapSummary),
  };
}

// ---------------------------------------------------------------------------
// Stories
// ---------------------------------------------------------------------------

const STORY_SELECT = `
  SELECT s.id, s.slug, s.title, s.excerpt, s.cover_image as coverImage, s.read_time as readTime, s.featured, s.published,
         s.published_at as publishedAt, s.body, s.author_name as authorName,
         c.name as categoryName, c.slug as categorySlug, a.display_name as makerName, a.slug as makerSlug
  FROM stories s
  LEFT JOIN categories c ON c.id = s.category_id
  LEFT JOIN artisan_profiles a ON a.id = s.artisan_id
`;

function mapStorySummary(row: Row): StorySummary {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    readTime: Number(row.readTime),
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    categoryName: row.categoryName ?? null,
    categorySlug: row.categorySlug ?? null,
    makerName: row.makerName ?? null,
    makerSlug: row.makerSlug ?? null,
    publishedAt: row.publishedAt ?? null,
  };
}

export function listStories(db: DatabaseSync, opts: { publishedOnly?: boolean; featuredOnly?: boolean; limit?: number } = {}): StorySummary[] {
  const where: string[] = [];
  if (opts.publishedOnly) where.push('s.published = 1');
  if (opts.featuredOnly) where.push('s.featured = 1');
  const sql = `${STORY_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY s.featured DESC, COALESCE(s.published_at, s.created_at) DESC ${opts.limit ? 'LIMIT ' + Number(opts.limit) : ''}`;
  return (db.prepare(sql).all() as Row[]).map(mapStorySummary);
}

export function getStoryBySlug(db: DatabaseSync, slug: string, includeUnpublished = false): StoryDetail | null {
  const row = db.prepare(`${STORY_SELECT} WHERE s.slug = ?`).get(slug) as Row | undefined;
  if (!row) return null;
  if (!includeUnpublished && !row.published) return null;
  return { ...mapStorySummary(row), body: parseJson(row.body, []), authorName: row.authorName || 'The MadeRoot Journal' };
}

// ---------------------------------------------------------------------------
// Cart & pricing
// ---------------------------------------------------------------------------

interface CartProductRow {
  id: number;
  slug: string;
  title: string;
  base_price: number;
  stock: number;
  status: string;
  options: string;
  image: string | null;
  image_alt: string | null;
  maker_name: string;
}

function loadCartProduct(db: DatabaseSync, productId: number): CartProductRow | null {
  const row = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.base_price, p.stock, p.status, p.options, p.image_alt,
              a.display_name as maker_name,
              (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC, pi.id ASC LIMIT 1) as image
       FROM products p JOIN artisan_profiles a ON a.id = p.artisan_id WHERE p.id = ?`,
    )
    .get(productId) as CartProductRow | undefined;
  return row ?? null;
}

export interface ValidatedLine {
  snapshots: SelectionSnapshot[];
  canonical: Record<string, string | boolean>;
  unitPriceDelta: number;
  unitPrice: number;
}

export function validateSelections(options: OptionGroup[], rawInput: unknown): ValidatedLine {
  const input: Record<string, unknown> = rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput) ? (rawInput as Record<string, unknown>) : {};
  const snapshots: SelectionSnapshot[] = [];
  const canonical: Record<string, string | boolean> = {};
  let delta = 0;

  for (const group of options) {
    const raw = input[group.id];
    if (group.type === 'choice') {
      if (raw === undefined || raw === null || raw === '') {
        throw new HttpError(400, `Please choose an option for “${group.label}”.`, { [group.id]: 'Required' });
      }
      const choice = group.choices?.find((c) => c.id === raw);
      if (!choice) throw new HttpError(400, `“${String(raw)}” is not a valid choice for “${group.label}”.`, { [group.id]: 'Invalid choice' });
      snapshots.push({ groupId: group.id, groupLabel: group.label, type: 'choice', label: choice.label, value: choice.id, delta: choice.delta });
      canonical[group.id] = choice.id;
      delta += choice.delta;
    } else if (group.type === 'toggle') {
      const on = raw === true || raw === 'true';
      canonical[group.id] = on;
      if (on) {
        snapshots.push({ groupId: group.id, groupLabel: group.label, type: 'toggle', label: 'Yes', delta: group.delta ?? 0 });
        delta += group.delta ?? 0;
      }
    } else if (group.type === 'text') {
      if (raw !== undefined && raw !== null && typeof raw !== 'string') {
        throw new HttpError(400, `“${group.label}” must be text.`, { [group.id]: 'Must be text' });
      }
      const text = typeof raw === 'string' ? raw.trim() : '';
      if (group.required && !text) throw new HttpError(400, `Please fill in “${group.label}”.`, { [group.id]: 'Required' });
      if (text && group.maxLength && text.length > group.maxLength) {
        throw new HttpError(400, `“${group.label}” must be ${group.maxLength} characters or fewer.`, { [group.id]: `Maximum ${group.maxLength} characters` });
      }
      canonical[group.id] = text;
      if (text) {
        const d = group.delta ?? 0;
        snapshots.push({ groupId: group.id, groupLabel: group.label, type: 'text', label: text, value: text, delta: d });
        delta += d;
      }
    }
  }
  return { snapshots, canonical, unitPriceDelta: delta, unitPrice: 0 };
}

export interface RawCartLine {
  productId: number;
  quantity: number;
  selections?: unknown;
}

function emptyTotals() {
  return { subtotal: 0, itemCount: 0, freeShippingThreshold: FREE_SHIPPING_THRESHOLD, amountToFreeShipping: FREE_SHIPPING_THRESHOLD };
}

function buildLine(db: DatabaseSync, productId: number, quantity: number, rawSelections: unknown, lineId: number | string): CartLine {
  const product = loadCartProduct(db, productId);
  if (!product || product.status !== 'approved') throw new HttpError(404, 'This piece is no longer available.');
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, 'Quantity must be at least 1.');
  if (product.stock <= 0) throw new HttpError(409, `“${product.title}” is currently out of stock.`);
  const options = parseJson<OptionGroup[]>(product.options, []);
  const validated = validateSelections(options, rawSelections);
  const unitPrice = Number(product.base_price) + validated.unitPriceDelta;
  if (quantity > Math.min(product.stock, MAX_QTY_PER_LINE)) {
    throw new HttpError(409, product.stock < MAX_QTY_PER_LINE ? `Only ${product.stock} of “${product.title}” available.` : `You can order up to ${MAX_QTY_PER_LINE} of this piece at a time.`);
  }
  return {
    id: lineId,
    productId: product.id,
    slug: product.slug,
    title: product.title,
    image: product.image || '/images/editorial/crafted-still-life.webp',
    imageAlt: product.image_alt || product.title,
    makerName: product.maker_name,
    basePrice: Number(product.base_price),
    unitPrice,
    quantity,
    stock: Number(product.stock),
    lineTotal: unitPrice * quantity,
    selections: validated.snapshots,
  };
}

function withTotals(lines: CartLine[], issues: Array<{ productId: number; message: string }> = []): CartResponse {
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  return {
    lines,
    totals: {
      subtotal,
      itemCount,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    },
    ...(issues.length ? { issues } : {}),
  };
}

export function resolveRawCart(db: DatabaseSync, rawLines: RawCartLine[]): CartResponse {
  const lines: CartLine[] = [];
  const issues: Array<{ productId: number; message: string }> = [];
  const safeLines = Array.isArray(rawLines) ? rawLines.slice(0, 40) : [];
  for (const raw of safeLines) {
    const productId = Number(raw?.productId);
    const quantity = Number(raw?.quantity ?? 1);
    if (!Number.isFinite(productId)) continue;
    try {
      const line = buildLine(db, productId, quantity, raw?.selections ?? {}, `guest-${productId}`);
      lines.push(line);
    } catch (err) {
      issues.push({ productId, message: err instanceof HttpError ? err.message : 'This piece could not be added to your bag.' });
    }
  }
  return withTotals(lines, issues);
}

export function getUserCart(db: DatabaseSync, userId: number): CartResponse {
  const rows = db.prepare('SELECT id, product_id as productId, quantity, selections FROM cart_items WHERE user_id = ? ORDER BY id ASC').all(userId) as Row[];
  const lines: CartLine[] = [];
  const issues: Array<{ productId: number; message: string }> = [];
  for (const row of rows) {
    try {
      const selections = parseJson<Record<string, unknown>>(row.selections, {});
      lines.push(buildLine(db, Number(row.productId), Number(row.quantity), selections, Number(row.id)));
    } catch (err) {
      issues.push({ productId: Number(row.productId), message: err instanceof HttpError ? err.message : 'An item in your bag is no longer available.' });
    }
  }
  return withTotals(lines, issues);
}

function canonicalKey(validated: ValidatedLine): string {
  return JSON.stringify(validated.canonical);
}

export function addToUserCart(db: DatabaseSync, userId: number, input: RawCartLine): CartResponse {
  const productId = Number(input.productId);
  const quantity = Number(input.quantity ?? 1);
  const product = loadCartProduct(db, productId);
  if (!product || product.status !== 'approved') throw new HttpError(404, 'This piece is no longer available.');
  if (product.stock <= 0) throw new HttpError(409, `“${product.title}” is currently out of stock.`);
  const options = parseJson<OptionGroup[]>(product.options, []);
  const validated = validateSelections(options, input.selections ?? {});
  const key = canonicalKey(validated);
  const existingRows = db.prepare('SELECT id, quantity, selections FROM cart_items WHERE user_id = ? AND product_id = ?').all(userId, productId) as Row[];
  for (const row of existingRows) {
    if (canonicalKey(validateSelections(options, parseJson(row.selections, {}))) === key) {
      const newQty = Number(row.quantity) + quantity;
      const maxQty = Math.min(product.stock, MAX_QTY_PER_LINE);
      if (newQty > maxQty) throw new HttpError(409, product.stock < MAX_QTY_PER_LINE ? `Only ${product.stock} of “${product.title}” available.` : `You can order up to ${MAX_QTY_PER_LINE} of this piece at a time.`);
      db.prepare("UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?").run(newQty, nowIso(), Number(row.id));
      return getUserCart(db, userId);
    }
  }
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, 'Quantity must be at least 1.');
  const maxQty = Math.min(product.stock, MAX_QTY_PER_LINE);
  if (quantity > maxQty) throw new HttpError(409, `Only ${Math.min(product.stock, MAX_QTY_PER_LINE)} of “${product.title}” available.`);
  db.prepare('INSERT INTO cart_items (user_id, product_id, quantity, selections, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(userId, productId, quantity, JSON.stringify(validated.canonical), nowIso(), nowIso());
  return getUserCart(db, userId);
}

export function mergeUserCart(db: DatabaseSync, userId: number, rawLines: RawCartLine[]): CartResponse {
  const safeLines = Array.isArray(rawLines) ? rawLines.slice(0, 40) : [];
  for (const raw of safeLines) {
    try {
      addToUserCart(db, userId, raw);
    } catch {
      /* Skip lines that cannot be merged; everything valid is kept. */
    }
  }
  return getUserCart(db, userId);
}

export function updateCartItem(db: DatabaseSync, userId: number, itemId: number, quantity: number): CartResponse {
  const row = db.prepare('SELECT id, product_id as productId FROM cart_items WHERE id = ? AND user_id = ?').get(itemId, userId) as Row | undefined;
  if (!row) throw new HttpError(404, 'That bag item could not be found.');
  if (quantity <= 0) {
    db.prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
    return getUserCart(db, userId);
  }
  const product = loadCartProduct(db, Number(row.productId));
  if (!product || product.status !== 'approved') throw new HttpError(404, 'This piece is no longer available.');
  if (!Number.isInteger(quantity) || quantity > Math.min(product.stock, MAX_QTY_PER_LINE)) {
    throw new HttpError(409, product.stock < MAX_QTY_PER_LINE ? `Only ${product.stock} of “${product.title}” available.` : `Up to ${MAX_QTY_PER_LINE} per order for this piece.`);
  }
  db.prepare('UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?').run(quantity, nowIso(), itemId);
  return getUserCart(db, userId);
}

export function removeCartItem(db: DatabaseSync, userId: number, itemId: number): CartResponse {
  db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(itemId, userId);
  return getUserCart(db, userId);
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export interface CheckoutInput {
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2?: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  deliveryMethod: 'standard' | 'express';
  paymentMethod: 'demo_upi' | 'demo_card' | 'cod';
  notes?: string;
  saveAddress?: boolean;
  addressLabel?: string;
}

function orderNumber(db: DatabaseSync): string {
  const d = new Date();
  const y = String(d.getFullYear()).slice(2);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  for (let i = 0; i < 20; i++) {
    const candidate = `MR-${y}${m}-${crypto.randomInt(1000, 10000)}`;
    const exists = db.prepare('SELECT 1 FROM orders WHERE order_number = ?').get(candidate);
    if (!exists) return candidate;
  }
  return `MR-${y}${m}-${Date.now().toString().slice(-6)}`;
}

export function recomputeOrderStatus(db: DatabaseSync, orderId: number): OrderStatus {
  const items = db.prepare('SELECT item_status FROM order_items WHERE order_id = ?').all(orderId) as Row[];
  const statuses = items.map((i) => i.item_status as OrderItemStatus);
  let status: OrderStatus = 'placed';
  if (statuses.length === 0) status = 'placed';
  else if (statuses.every((s) => s === 'cancelled')) status = 'cancelled';
  else {
    const active = statuses.filter((s) => s !== 'cancelled');
    if (active.every((s) => s === 'delivered')) status = 'delivered';
    else if (active.every((s) => s === 'shipped' || s === 'delivered')) status = 'shipped';
    else if (active.some((s) => s === 'in_production' || s === 'shipped' || s === 'delivered')) status = 'in_production';
    else if (active.every((s) => s === 'confirmed' || s === 'placed') && active.some((s) => s === 'confirmed')) status = 'confirmed';
    else status = 'placed';
  }
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
  return status;
}

export function createOrderFromCart(db: DatabaseSync, userId: number, input: CheckoutInput): Order {
  return transaction((tx) => {
    const user = tx.prepare('SELECT id, name, email FROM users WHERE id = ?').get(userId) as Row | undefined;
    if (!user) throw new HttpError(401, 'Please sign in to continue.');
    const rows = tx.prepare('SELECT id, product_id as productId, quantity, selections FROM cart_items WHERE user_id = ? ORDER BY id ASC').all(userId) as Row[];
    if (rows.length === 0) throw new HttpError(400, 'Your bag is empty.');

    const validatedItems: Array<{ product: CartProductRow; quantity: number; snapshots: SelectionSnapshot[]; unitPrice: number; lineTotal: number }> = [];
    for (const row of rows) {
      const product = loadCartProduct(tx, Number(row.productId));
      if (!product || product.status !== 'approved') throw new HttpError(409, 'One of the pieces in your bag is no longer available. Please remove it and try again.');
      if (product.stock <= 0) throw new HttpError(409, `“${product.title}” just went out of stock. Please remove it from your bag.`);
      const qty = Number(row.quantity);
      if (qty > product.stock) throw new HttpError(409, `Only ${product.stock} of “${product.title}” remain. Please adjust your bag.`);
      const options = parseJson<OptionGroup[]>(product.options, []);
      const validated = validateSelections(options, parseJson(row.selections, {}));
      const unitPrice = Number(product.base_price) + validated.unitPriceDelta;
      validatedItems.push({ product, quantity: qty, snapshots: validated.snapshots, unitPrice, lineTotal: unitPrice * qty });
    }

    const subtotal = validatedItems.reduce((sum, it) => sum + it.lineTotal, 0);
    const shipping = input.deliveryMethod === 'express' ? EXPRESS_SHIPPING : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
    const total = subtotal + shipping;
    const paymentStatus = input.paymentMethod === 'cod' ? 'pending' : 'paid_demo';
    const createdAt = nowIso();
    const number = orderNumber(tx);

    const orderRes = tx
      .prepare(
        `INSERT INTO orders (order_number, user_id, email, subtotal, shipping, total, payment_method, payment_status, delivery_method, shipping_name, shipping_phone, shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_pincode, notes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed', ?)`,
      )
      .run(
        number,
        userId,
        user.email,
        subtotal,
        shipping,
        total,
        input.paymentMethod,
        paymentStatus,
        input.deliveryMethod,
        input.shippingName.trim(),
        input.shippingPhone.trim(),
        input.shippingLine1.trim(),
        input.shippingLine2?.trim() || null,
        input.shippingCity.trim(),
        input.shippingState.trim(),
        input.shippingPincode.trim(),
        input.notes?.trim() || null,
        createdAt,
      );
    const orderId = Number(orderRes.lastInsertRowid);

    const insertItem = tx.prepare(
      `INSERT INTO order_items (order_id, product_id, artisan_id, title, slug, image_url, maker_name, unit_price, quantity, selections, line_total, item_status, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed', ?)`,
    );
    const decrementStock = tx.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?');
    for (const it of validatedItems) {
      const artisanId = (tx.prepare('SELECT artisan_id FROM products WHERE id = ?').get(it.product.id) as Row).artisan_id;
      insertItem.run(
        orderId,
        it.product.id,
        artisanId,
        it.product.title,
        it.product.slug,
        it.product.image || '',
        it.product.maker_name,
        it.unitPrice,
        it.quantity,
        JSON.stringify(it.snapshots),
        it.lineTotal,
        createdAt,
      );
      decrementStock.run(it.quantity, createdAt, it.product.id);
    }

    tx.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);

    if (input.saveAddress) {
      const existing = tx.prepare('SELECT COUNT(*) as count FROM addresses WHERE user_id = ?').get(userId) as Row;
      const isDefault = Number(existing.count) === 0 ? 1 : 0;
      tx.prepare(
        `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(userId, input.addressLabel?.trim() || 'Home', input.shippingName.trim(), input.shippingPhone.trim(), input.shippingLine1.trim(), input.shippingLine2?.trim() || null, input.shippingCity.trim(), input.shippingState.trim(), input.shippingPincode.trim(), isDefault, createdAt);
    }

    return getOrderById(tx, orderId)!;
  });
}

function mapOrderItem(row: Row): OrderItem {
  return {
    id: Number(row.id),
    orderId: Number(row.order_id),
    productId: Number(row.product_id),
    slug: row.slug,
    title: row.title,
    image: row.image_url,
    makerName: row.maker_name,
    artisanId: Number(row.artisan_id),
    unitPrice: Number(row.unit_price),
    quantity: Number(row.quantity),
    lineTotal: Number(row.line_total),
    selections: parseJson<SelectionSnapshot[]>(row.selections, []),
    itemStatus: row.item_status,
    trackingNote: row.tracking_note ?? null,
    updatedAt: row.updated_at,
    reviewed: Boolean(row.reviewed),
  };
}

export function getOrderById(db: DatabaseSync, orderId: number, viewer?: { id: number; role: string; artisanProfileId?: number }): (Order & { items: OrderItem[] }) | null {
  const row = db
    .prepare(
      `SELECT o.*, u.name as customerName FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?`,
    )
    .get(orderId) as Row | undefined;
  if (!row) return null;
  const itemRows = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(orderId) as Row[];
  if (viewer) {
    const isOwner = Number(row.user_id) === viewer.id;
    const isAdmin = viewer.role === 'admin';
    const isInvolvedArtisan = viewer.role === 'artisan' && viewer.artisanProfileId && itemRows.some((it) => Number(it.artisan_id) === viewer.artisanProfileId);
    if (!isOwner && !isAdmin && !isInvolvedArtisan) return null;
  }
  const items = itemRows.map((it) => {
    const reviewed = viewer ? Boolean(db.prepare('SELECT 1 FROM reviews WHERE order_item_id = ? AND user_id = ?').get(Number(it.id), viewer.id)) : Boolean((it as any).reviewed);
    return mapOrderItem({ ...it, reviewed });
  });
  return {
    id: Number(row.id),
    orderNumber: row.order_number,
    userId: Number(row.user_id),
    customerName: row.customerName,
    email: row.email,
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    deliveryMethod: row.delivery_method,
    shippingName: row.shipping_name,
    shippingPhone: row.shipping_phone,
    shippingLine1: row.shipping_line1,
    shippingLine2: row.shipping_line2,
    shippingCity: row.shipping_city,
    shippingState: row.shipping_state,
    shippingPincode: row.shipping_pincode,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    items,
  };
}

export function listOrdersForUser(db: DatabaseSync, userId: number): Order[] {
  const rows = db.prepare('SELECT id FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId) as Row[];
  return rows.map((r) => getOrderById(db, Number(r.id))!).filter(Boolean);
}

// ---------------------------------------------------------------------------
// Addresses & wishlist
// ---------------------------------------------------------------------------

export function listAddresses(db: DatabaseSync, userId: number): Address[] {
  const rows = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC').all(userId) as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    label: r.label,
    fullName: r.full_name,
    phone: r.phone,
    line1: r.line1,
    line2: r.line2,
    city: r.city,
    state: r.state,
    pincode: r.pincode,
    isDefault: Boolean(r.is_default),
  }));
}

export function listWishlist(db: DatabaseSync, userId: number): ProductSummary[] {
  const rows = db
    .prepare(`${SUMMARY_SELECT} JOIN wishlists w ON w.product_id = p.id WHERE w.user_id = ? AND p.status = 'approved' ORDER BY w.created_at DESC`)
    .all(userId) as Row[];
  return rows.map(mapSummary);
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export { emptyTotals };
