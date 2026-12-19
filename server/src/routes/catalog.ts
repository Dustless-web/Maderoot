import { Router } from 'express';
import { getDb, parseJson } from '../db';
import { boolParam, intParam, strParam } from '../http';
import {
  getCategoryBySlug,
  getMakerBySlug,
  getProductDetail,
  getStoryBySlug,
  HttpError,
  listCategories,
  listFeaturedProducts,
  listMakers,
  listProducts,
  listStories,
} from '../services';

export const catalogRouter = Router();

catalogRouter.get('/products', (req, res) => {
  const db = getDb();
  const q = req.query;
  const result = listProducts(db, {
    q: strParam(q.q),
    category: strParam(q.category),
    maker: strParam(q.maker),
    minPrice: intParam(strParam(q.minPrice)),
    maxPrice: intParam(strParam(q.maxPrice)),
    inStock: boolParam(q.inStock),
    madeToOrder: boolParam(q.madeToOrder),
    minRating: intParam(strParam(q.minRating)),
    sort: strParam(q.sort),
    page: intParam(strParam(q.page)),
    limit: intParam(strParam(q.limit)),
  });
  res.json(result);
});

catalogRouter.get('/products/:slug', (req, res) => {
  const db = getDb();
  const product = getProductDetail(db, req.params.slug, { viewerId: req.user?.id });
  if (!product) throw new HttpError(404, 'We could not find that piece. It may have been retired by its maker.');
  res.json(product);
});

catalogRouter.get('/categories', (_req, res) => {
  res.json({ categories: listCategories(getDb()) });
});

catalogRouter.get('/categories/:slug', (req, res) => {
  const db = getDb();
  const category = getCategoryBySlug(db, req.params.slug);
  if (!category) throw new HttpError(404, 'That craft not found.');
  const sort = strParam(req.query.sort) ?? 'featured';
  const page = intParam(strParam(req.query.page)) ?? 1;
  const products = listProducts(db, { category: category.slug, sort, page, limit: 24 });
  const makers = listMakers(db).filter((m) => m.craftSlug === category.slug);
  const stories = listStories(db, { publishedOnly: true }).filter((s) => s.categorySlug === category.slug);
  res.json({ category, products, makers, stories });
});

catalogRouter.get('/makers', (_req, res) => {
  res.json({ makers: listMakers(getDb()) });
});

catalogRouter.get('/makers/:slug', (req, res) => {
  const db = getDb();
  const maker = getMakerBySlug(db, req.params.slug);
  if (!maker) throw new HttpError(404, 'We could not find that maker.');
  const products = listProducts(db, { maker: maker.slug, sort: strParam(req.query.sort) ?? 'featured', limit: 48 });
  const stories = listStories(db, { publishedOnly: true }).filter((s) => s.makerSlug === maker.slug);
  const category = getCategoryBySlug(db, maker.craftSlug);
  res.json({ maker, products, stories, category });
});

catalogRouter.get('/stories', (_req, res) => {
  res.json({ stories: listStories(getDb(), { publishedOnly: true }) });
});

catalogRouter.get('/stories/:slug', (req, res) => {
  const db = getDb();
  const story = getStoryBySlug(db, req.params.slug);
  if (!story) throw new HttpError(404, 'That journal story could not be found.');
  const related = listStories(db, { publishedOnly: true })
    .filter((s) => s.slug !== story.slug)
    .sort((a, b) => Number(b.categorySlug === story.categorySlug) - Number(a.categorySlug === story.categorySlug))
    .slice(0, 3);
  const products = story.categorySlug
    ? listProducts(db, { category: story.categorySlug, sort: 'featured', limit: 4 }).items
    : [];
  res.json({ story, related, products });
});

catalogRouter.get('/home', (_req, res) => {
  const db = getDb();
  const categories = listCategories(db);
  const featured = listFeaturedProducts(db, 8);
  const makers = listMakers(db);
  const stories = listStories(db, { publishedOnly: true, featuredOnly: true, limit: 3 });
  const stats = {
    products: Number((db.prepare("SELECT COUNT(*) as c FROM products WHERE status = 'approved'").get() as any).c),
    makers: makers.length,
    categories: categories.length,
    stories: Number((db.prepare('SELECT COUNT(*) as c FROM stories WHERE published = 1').get() as any).c),
    reviews: Number((db.prepare('SELECT COUNT(*) as c FROM reviews').get() as any).c),
    averageRating: Number((db.prepare('SELECT COALESCE(ROUND(AVG(rating), 1), 0) as a FROM reviews').get() as any).a),
  };
  // One hero product per category, used for the craft index strip
  const craftIndex = categories.map((c) => {
    const hero = db
      .prepare(
        `SELECT p.slug, p.title, (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order LIMIT 1) as image
         FROM products p WHERE p.category_id = ? AND p.status = 'approved' ORDER BY p.featured DESC, p.id ASC LIMIT 1`,
      )
      .get(c.id) as any;
    return { ...c, heroSlug: hero?.slug ?? null, heroImage: hero?.image ?? c.imageUrl, heroTitle: hero?.title ?? null };
  });
  res.json({
    featured,
    categories: craftIndex,
    makers: makers.slice(0, 4),
    stories,
    stats,
    announcements: [
      'Complimentary standard shipping on orders over ₹2,499',
      'Every piece is made by hand — expect gentle variations',
      'Demo checkout: no real payments are processed',
    ],
  });
});

catalogRouter.get('/search/suggestions', (req, res) => {
  const q = strParam(req.query.q);
  if (!q || q.length < 2) {
    res.json({ products: [], makers: [], categories: [] });
    return;
  }
  const db = getDb();
  const like = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  const products = db
    .prepare(
      `SELECT p.slug, p.title, (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order LIMIT 1) as image,
              (SELECT name FROM categories c WHERE c.id = p.category_id) as categoryName, p.blurb
       FROM products p WHERE p.status = 'approved' AND (p.title LIKE ? ESCAPE '\\' OR p.blurb LIKE ? ESCAPE '\\' OR p.materials LIKE ? ESCAPE '\\')
       ORDER BY p.featured DESC, p.id ASC LIMIT 6`,
    )
    .all(like, like, like) as any[];
  const makers = db
    .prepare(
      `SELECT a.slug, a.display_name as displayName, a.location, a.portrait_url as portraitUrl FROM artisan_profiles a
       WHERE a.display_name LIKE ? ESCAPE '\\' OR a.location LIKE ? ESCAPE '\\' LIMIT 3`,
    )
    .all(like, like) as any[];
  const categories = db
    .prepare(`SELECT slug, name, tagline FROM categories WHERE name LIKE ? ESCAPE '\\' OR tagline LIKE ? ESCAPE '\\' LIMIT 3`)
    .all(like, like) as any[];
  res.json({ products, makers, categories });
});

// Small helper used by the story admin editor for category/maker options
export function storyRefs() {
  const db = getDb();
  const cats = db.prepare('SELECT id, slug, name FROM categories ORDER BY sort_order').all() as any[];
  const makers = db.prepare('SELECT id, slug, display_name as displayName FROM artisan_profiles ORDER BY display_name').all() as any[];
  return { categories: cats, makers };
}

void parseJson;
