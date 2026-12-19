import type { OptionGroup, SelectionSnapshot } from '../../shared/types';
import { slugify, uniqueSlug } from '../../shared/slug';
import { hashPassword } from './auth';
import { getDb, nowIso, parseJson, resetDatabaseFile, transaction } from './db';
import { artisans } from './seed/artisans';
import { categories, type RawCategory, type RawProduct } from './seed/catalog';
import { stories } from './seed/stories';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function daysAgo(days: number, hourOffset = 0): string {
  return new Date(Date.now() - days * 86400000 - hourOffset * 3600000).toISOString();
}

const REVIEWERS = [
  'Aditi Rao', 'Rahul Sen', 'Priya Nair', 'Karan Malhotra', 'Sneha Kulkarni', 'Farah Ali', 'Nikhil Menon',
  'Divya Shah', 'Arjun Reddy', 'Ishita Bose', 'Ritu Agarwal', 'Sameer Joshi', 'Ananya Iyer', 'Tara D’Souza',
  'Manav Bhatia', 'Pooja Hegde', 'Vivek Raman', 'Leela Krishnan', 'Harsh Vardhan', 'Maya Fernandes',
];

const REVIEW_TEMPLATES: Array<{ title: string; body: string; rating: number }> = [
  { title: 'Even better in person', body: 'The photographs are lovely, but opening the parcel was a whole other pleasure. The {material} feels substantial and you can see the maker’s hand in every small detail. It has already found a permanent place in our home.', rating: 5 },
  { title: 'You can feel the care', body: 'I ordered this as a gift for my mother and ended up wanting one for myself. The finishing is beautiful, the packaging was plastic-free and thoughtful, and there was a little handwritten note from {maker}. Truly special.', rating: 5 },
  { title: 'A quiet, beautiful object', body: 'Exactly as described — perhaps a touch warmer in tone than the screen shows, which I love. It sits on our shelf and makes the whole corner feel more considered. Would happily order from {maker} again.', rating: 5 },
  { title: 'Worth waiting for', body: 'Mine was made to order, and the wait was completely worth it. The proportions are lovely, the {material} has real texture, and nothing about it feels mass-produced. It arrived safely packed and on time.', rating: 5 },
  { title: 'Lovely craftsmanship', body: 'A really well-made piece. I have bought handmade things before that looked better in photos than in real life — this is the opposite. Small irregularities in the finish are part of its charm.', rating: 5 },
  { title: 'A gift that meant something', body: 'Bought this for a housewarming and it was the hit of the evening. Being able to tell the story of who made it and how made it feel far more meaningful than something from a mall.', rating: 5 },
  { title: 'Beautiful, with one small note', body: 'The craftsmanship is genuinely beautiful and the colour is rich and earthy. Slightly smaller than I had imagined, though that is my fault for not checking the dimensions. Still very happy with it.', rating: 4 },
  { title: 'Feels like an heirloom', body: 'My first purchase from MadeRoot and I am impressed. The piece was wrapped like something precious, with a card about the maker. It feels like the kind of thing you keep for years.', rating: 5 },
  { title: 'Simple, honest quality', body: 'No fuss, no plastic, no branding screaming at you. Just a beautifully made object in a lovely earthy colour. It arrived quicker than expected and was packed with real care.', rating: 5 },
  { title: 'Good, with room to grow', body: 'The design is lovely and clearly handmade. The finish on one edge was a little uneven, which I understand comes with the process, but it is worth noting. Overall a very good buy for the price.', rating: 4 },
  { title: 'Bought a second one', body: 'That is the highest compliment I can give. The first was for a friend, the second for me. The {material} has a wonderful tactile quality and the colours are exactly as shown.', rating: 5 },
  { title: 'The story makes it', body: 'I love that I know where this came from and who made it. It adds something to the object that a factory label never could. Lovely quality, thoughtful packaging, and a maker I will look out for.', rating: 5 },
];

function buildStory(product: RawProduct, cat: RawCategory, makerName: string, location: string, idx: number): string {
  const technique = cat.technique.replace(/\.$/, '');
  const lowerTechnique = technique.charAt(0).toLowerCase() + technique.slice(1);
  const variants = [
    `${product.blurb}\n\n${makerName} makes each piece by hand in ${location}, where ${lowerTechnique}. Small differences in colour, grain and form are part of the process, not flaws — they are how you know a person made it.`,
    `${product.blurb} Every piece begins in ${makerName}’s studio in ${location}, where the work is done the slow way: ${lowerTechnique}. Expect gentle variations from the photographs; each one is made individually and carries its own small marks of making.`,
    `In ${makerName}’s ${location} workshop, this piece is made from start to finish by hand — ${lowerTechnique}. ${product.blurb} No two are ever quite identical, and that is exactly the point.`,
  ];
  return variants[idx % variants.length];
}

function defaultSelections(options: OptionGroup[]): Record<string, string | boolean> {
  const selections: Record<string, string | boolean> = {};
  for (const group of options) {
    if (group.type === 'choice' && group.choices?.length) selections[group.id] = group.choices[0].id;
    if (group.type === 'toggle') selections[group.id] = false;
  }
  return selections;
}

export function snapshotSelections(options: OptionGroup[], input: Record<string, string | boolean>): { snapshots: SelectionSnapshot[]; unitPriceDelta: number } {
  const snapshots: SelectionSnapshot[] = [];
  let delta = 0;
  for (const group of options) {
    const value = input[group.id];
    if (group.type === 'choice') {
      const choice = group.choices?.find((c) => c.id === value);
      if (choice) {
        snapshots.push({ groupId: group.id, groupLabel: group.label, type: 'choice', label: choice.label, value: choice.id, delta: choice.delta });
        delta += choice.delta;
      }
    } else if (group.type === 'toggle') {
      if (value === true || value === 'true') {
        snapshots.push({ groupId: group.id, groupLabel: group.label, type: 'toggle', label: 'Yes', delta: group.delta ?? 0 });
        delta += group.delta ?? 0;
      }
    } else if (group.type === 'text') {
      if (typeof value === 'string' && value.trim()) {
        const text = value.trim();
        snapshots.push({ groupId: group.id, groupLabel: group.label, type: 'text', label: text, value: text, delta: group.delta ?? 0 });
        delta += group.delta ?? 0;
      }
    }
  }
  return { snapshots, unitPriceDelta: delta };
}

function makeOrderNumber(seq: number, date: Date): string {
  const y = String(date.getFullYear()).slice(2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `MR-${y}${m}-${String(4200 + seq).padStart(4, '0')}`;
}

export function seedDatabase(): { products: number; categories: number; artisans: number; stories: number; reviews: number; orders: number } {
  const db = getDb();
  const demoPassword = process.env.DEMO_PASSWORD || 'MadeRoot123!';
  const demoHash = hashPassword(demoPassword);
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@maderoot.test';
  const adminPassword = process.env.ADMIN_PASSWORD || demoPassword;
  const rng = mulberry32(20260419);

  return transaction((tx) => {
    // ------------------------------------------------------------------ users
    const insertUser = tx.prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)');
    insertUser.run('Root Admin', adminEmail, hashPassword(adminPassword), 'admin', daysAgo(210));

    const categoryIdBySlug = new Map<string, number>();
    const catStmt = tx.prepare(
      `INSERT INTO categories (slug, name, tagline, description, craft_story, technique, care, image_url, accent, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    categories.forEach((cat, idx) => {
      const heroSlug = slugify(cat.products[0].title);
      const image = `/images/products/${cat.slug}/${heroSlug}.webp`;
      const res = catStmt.run(cat.slug, cat.name, cat.tagline, cat.description, cat.craftStory, cat.technique, cat.care, image, cat.accent, idx);
      categoryIdBySlug.set(cat.slug, Number(res.lastInsertRowid));
    });

    // --------------------------------------------------------------- artisans
    const artisanIdBySlug = new Map<string, { id: number; userId: number; name: string; location: string }>();
    const insertArtisan = tx.prepare(
      `INSERT INTO artisan_profiles (user_id, slug, display_name, craft_category_id, location, years_experience, short_bio, story, portrait_url, workshop_url, quote, philosophy, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    artisans.forEach((a, idx) => {
      const userRes = insertUser.run(a.displayName, a.email, demoHash, 'artisan', daysAgo(180 - idx * 3));
      const userId = Number(userRes.lastInsertRowid);
      const craftId = categoryIdBySlug.get(a.craftSlug)!;
      const res = insertArtisan.run(
        userId,
        a.slug,
        a.displayName,
        craftId,
        a.location,
        a.yearsExperience,
        a.shortBio,
        a.story,
        `/images/makers/${a.slug}.webp`,
        a.workshopUrl ?? null,
        a.quote,
        a.philosophy,
        daysAgo(170 - idx * 3),
      );
      artisanIdBySlug.set(a.slug, { id: Number(res.lastInsertRowid), userId, name: a.displayName, location: a.location });
    });

    // ---------------------------------------------------------------- products
    const insertProduct = tx.prepare(
      `INSERT INTO products (artisan_id, category_id, slug, title, blurb, story, technique, materials, dimensions, care, base_price, stock, status, featured, made_to_order, lead_time_days, tags, options, image_alt, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertImage = tx.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)');
    const insertReview = tx.prepare(
      `INSERT INTO reviews (product_id, user_id, order_item_id, customer_name, rating, title, body, verified, created_at)
       VALUES (?, NULL, NULL, ?, ?, ?, ?, 1, ?)`,
    );

    const usedSlugs = new Set<string>();
    const allProducts: Array<{ id: number; title: string; slug: string; image: string; makerName: string; artisanId: number; basePrice: number; stock: number; options: OptionGroup[]; categorySlug: string; categoryName: string; materials: string }> = [];
    let globalIndex = 0;
    let reviewCount = 0;

    for (const cat of categories) {
      const categoryId = categoryIdBySlug.get(cat.slug)!;
      const makerIds = cat.makerSlugs.map((s) => artisanIdBySlug.get(s)!);

      cat.products.forEach((product, i) => {
        let makerIdx = 0;
        if (makerIds.length === 2) makerIdx = i < 10 ? 0 : 1;
        else if (makerIds.length === 3) makerIdx = i < 6 ? 0 : i < 11 ? 1 : 2;
        const maker = makerIds[Math.min(makerIdx, makerIds.length - 1)];

        const slug = uniqueSlug(product.title, usedSlugs);
        const image = `/images/products/${cat.slug}/${slug}.webp`;
        const alt = `${product.title} — ${product.blurb.replace(/\.$/, '')}`;
        const featured = product.featured ? 1 : 0;
        const madeToOrder = product.madeToOrder || (i + globalIndex) % 11 === 4 ? 1 : 0;
        const stock = product.stock ?? (globalIndex % 61 === 23 ? 0 : ((i * 5 + globalIndex) % 17) + 5);
        const leadTime = 5 + ((i * 3 + globalIndex) % 5);
        const tags = JSON.stringify([
          cat.name,
          ...(product.featured ? ['Editor’s pick'] : []),
          ...(madeToOrder ? ['Made to order'] : []),
          'Customisable',
          maker.name.split(' ')[0],
        ]);
        const createdAt = daysAgo(90 - (globalIndex % 75));
        const res = insertProduct.run(
          maker.id,
          categoryId,
          slug,
          product.title,
          product.blurb,
          buildStory(product, cat, maker.name, maker.location, globalIndex),
          cat.technique,
          product.materials,
          product.dimensions,
          cat.care,
          product.price,
          stock,
          featured,
          madeToOrder,
          leadTime,
          tags,
          JSON.stringify(cat.options),
          alt,
          createdAt,
          createdAt,
        );
        const productId = Number(res.lastInsertRowid);
        insertImage.run(productId, image, alt, 0);
        if (product.gallery) {
          for (let g = 1; g <= product.gallery; g++) {
            insertImage.run(productId, `/images/products/${cat.slug}/${slug}-detail-${g}.webp`, `${product.title}, alternate view ${g}`, g);
          }
        }

        allProducts.push({
          id: productId,
          title: product.title,
          slug,
          image,
          makerName: maker.name,
          artisanId: maker.id,
          basePrice: product.price,
          stock,
          options: cat.options,
          categorySlug: cat.slug,
          categoryName: cat.name,
          materials: product.materials,
        });

        // Reviews: 2–4 per product, deterministic
        const count = 2 + Math.floor(rng() * 3);
        const usedReviewers = new Set<number>();
        for (let r = 0; r < count; r++) {
          let ri = Math.floor(rng() * REVIEWERS.length);
          let guard = 0;
          while (usedReviewers.has(ri) && guard++ < 20) ri = (ri + 1) % REVIEWERS.length;
          usedReviewers.add(ri);
          const tpl = REVIEW_TEMPLATES[Math.floor(rng() * REVIEW_TEMPLATES.length)];
          const material = product.materials.split(',')[0].toLowerCase();
          const body = tpl.body.replace(/\{material\}/g, material).replace(/\{maker\}/g, maker.name);
          insertReview.run(productId, REVIEWERS[ri], tpl.rating, tpl.title, body, daysAgo(3 + Math.floor(rng() * 80)));
          reviewCount++;
        }
        globalIndex++;
      });
    }

    // ---------------------------------------------------------------- stories
    const insertStory = tx.prepare(
      `INSERT INTO stories (slug, title, excerpt, cover_image, category_id, artisan_id, author_name, read_time, body, featured, published, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
    );
    stories.forEach((s, idx) => {
      const catId = s.categorySlug ? categoryIdBySlug.get(s.categorySlug) ?? null : null;
      const makerId = s.makerSlug ? artisanIdBySlug.get(s.makerSlug)?.id ?? null : null;
      const date = daysAgo(12 + idx * 9);
      insertStory.run(
        s.slug,
        s.title,
        s.excerpt,
        s.coverImage,
        catId,
        makerId,
        'The MadeRoot Journal',
        s.readTime,
        JSON.stringify(s.body),
        s.featured ? 1 : 0,
        date,
        date,
        date,
      );
    });

    // --------------------------------------------------------------- customers
    const customers = [
      { name: 'Meera Kapoor', email: 'customer@maderoot.test' },
      { name: 'Rohan Kapadia', email: 'rohan@maderoot.test' },
      { name: 'Aisha Khan', email: 'aisha@maderoot.test' },
      { name: 'Vikram Iyer', email: 'vikram@maderoot.test' },
      { name: 'Neha Kulkarni', email: 'neha@maderoot.test' },
    ];
    const customerIds: number[] = [];
    customers.forEach((c, idx) => {
      const res = insertUser.run(c.name, c.email, demoHash, 'customer', daysAgo(120 - idx * 11));
      customerIds.push(Number(res.lastInsertRowid));
    });

    tx.prepare(
      `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default)
       VALUES (?, 'Home', 'Meera Kapoor', '+91 98450 11223', '14, Rosewood Lane', 'Indiranagar 2nd Stage', 'Bengaluru', 'Karnataka', '560038', 1)`,
    ).run(customerIds[0]);
    tx.prepare(
      `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default)
       VALUES (?, 'Studio', 'Meera Kapoor', '+91 98450 11223', 'Third floor, 8 Residency Road', 'Ashok Nagar', 'Bengaluru', 'Karnataka', '560025', 0)`,
    ).run(customerIds[0]);

    // Seeded wishlist for demo customer
    const wishlistPicks = [0, 18, 36, 54, 108, 180];
    const insertWish = tx.prepare('INSERT OR IGNORE INTO wishlists (user_id, product_id) VALUES (?, ?)');
    wishlistPicks.forEach((i) => {
      if (allProducts[i]) insertWish.run(customerIds[0], allProducts[i].id);
    });

    // ------------------------------------------------------------------ orders
    const insertOrder = tx.prepare(
      `INSERT INTO orders (order_number, user_id, email, subtotal, shipping, total, payment_method, payment_status, delivery_method, shipping_name, shipping_phone, shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_pincode, notes, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertOrderItem = tx.prepare(
      `INSERT INTO order_items (order_id, product_id, artisan_id, title, slug, image_url, maker_name, unit_price, quantity, selections, line_total, item_status, tracking_note, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    const extraCustomerDetails = [
      { name: 'Rohan Kapadia', phone: '+91 98200 44556', line1: '7, Sea Breeze Apartments', line2: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
      { name: 'Aisha Khan', phone: '+91 98110 77889', line1: '22, Kaushik Marg', line2: 'Hauz Khas', city: 'New Delhi', state: 'Delhi', pincode: '110016' },
      { name: 'Vikram Iyer', phone: '+91 98840 33445', line1: '5, Lake View Road', line2: 'Adyar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600020' },
      { name: 'Neha Kulkarni', phone: '+91 98220 66778', line1: '11, Gulmohar Society', line2: 'Kothrud', city: 'Pune', state: 'Maharashtra', pincode: '411038' },
    ];

    let orderSeq = 0;
    const createOrder = (opts: {
      customerIndex: number;
      items: Array<{ p: (typeof allProducts)[number]; qty: number; engrave?: string }>;
      status: string;
      daysBack: number;
      delivery?: 'standard' | 'express';
      payment?: 'demo_upi' | 'demo_card' | 'cod';
      notes?: string;
    }): number => {
      const customer = customers[opts.customerIndex];
      let detail;
      if (opts.customerIndex === 0) {
        detail = { name: 'Meera Kapoor', phone: '+91 98450 11223', line1: '14, Rosewood Lane', line2: 'Indiranagar 2nd Stage', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' };
      } else {
        detail = extraCustomerDetails[opts.customerIndex - 1];
      }
      const delivery = opts.delivery ?? 'standard';
      const payment = opts.payment ?? (orderSeq % 3 === 1 ? 'cod' : orderSeq % 3 === 2 ? 'demo_card' : 'demo_upi');
      let subtotal = 0;
      const preparedItems = opts.items.map(({ p, qty, engrave }) => {
        const input = defaultSelections(p.options);
        if (engrave) {
          const textGroup = p.options.find((g) => g.type === 'text');
          if (textGroup) input[textGroup.id] = engrave;
        }
        const { snapshots, unitPriceDelta } = snapshotSelections(p.options, input);
        const unitPrice = p.basePrice + unitPriceDelta;
        subtotal += unitPrice * qty;
        return { p, qty, snapshots, unitPrice, lineTotal: unitPrice * qty };
      });
      const shipping = delivery === 'express' ? 199 : subtotal >= 2499 ? 0 : 99;
      const total = subtotal + shipping;
      const createdAt = daysAgo(opts.daysBack, 2);
      const orderNumber = makeOrderNumber(orderSeq++, new Date(createdAt));
      const paymentStatus = payment === 'cod' ? 'pending' : 'paid_demo';
      const res = insertOrder.run(
        orderNumber,
        customerIds[opts.customerIndex],
        customer.email,
        subtotal,
        shipping,
        total,
        payment,
        paymentStatus,
        delivery,
        detail.name,
        detail.phone,
        detail.line1,
        detail.line2,
        detail.city,
        detail.state,
        detail.pincode,
        opts.notes ?? null,
        opts.status,
        createdAt,
      );
      const orderId = Number(res.lastInsertRowid);
      preparedItems.forEach((it, idx) => {
        const itemStatus = opts.status;
        const tracking =
          itemStatus === 'shipped'
            ? 'Handed to our delivery partner. Usually arrives within 3–5 days.'
            : itemStatus === 'delivered'
              ? 'Delivered and signed for.'
              : null;
        insertOrderItem.run(
          orderId,
          it.p.id,
          it.p.artisanId,
          it.p.title,
          it.p.slug,
          it.p.image,
          it.p.makerName,
          it.unitPrice,
          it.qty,
          JSON.stringify(it.snapshots),
          it.lineTotal,
          itemStatus,
          tracking,
          daysAgo(Math.max(0, opts.daysBack - (idx + 1) * 2)),
        );
      });
      return orderId;
    };

    // Demo customer's orders (covering every stage of the journey)
    createOrder({ customerIndex: 0, items: [{ p: allProducts[0], qty: 1, engrave: 'For Amma' }, { p: allProducts[18], qty: 1 }], status: 'delivered', daysBack: 28, notes: 'Please pack plastic-free if possible.' });
    createOrder({ customerIndex: 0, items: [{ p: allProducts[38], qty: 1 }], status: 'delivered', daysBack: 11 });
    createOrder({ customerIndex: 0, items: [{ p: allProducts[60], qty: 1, engrave: 'Meera' }], status: 'shipped', daysBack: 5, delivery: 'express' });
    createOrder({ customerIndex: 0, items: [{ p: allProducts[82], qty: 1 }], status: 'in_production', daysBack: 3, payment: 'cod' });
    createOrder({ customerIndex: 0, items: [{ p: allProducts[132], qty: 1 }], status: 'placed', daysBack: 0.4, payment: 'demo_upi' });
    createOrder({ customerIndex: 0, items: [{ p: allProducts[100], qty: 1 }], status: 'cancelled', daysBack: 15 });

    // A spread of orders from other customers so every maker has a living dashboard
    const statusCycle = ['delivered', 'delivered', 'shipped', 'in_production', 'confirmed', 'placed', 'cancelled', 'delivered', 'shipped', 'in_production'];
    const productsByArtisan = new Map<number, typeof allProducts>();
    for (const p of allProducts) {
      const list = productsByArtisan.get(p.artisanId) ?? [];
      if (list.length < 4) list.push(p);
      productsByArtisan.set(p.artisanId, list);
    }
    const artisanIds = [...productsByArtisan.keys()];
    for (let n = 0; n < 20; n++) {
      const artisanA = artisanIds[n % artisanIds.length];
      const artisanB = artisanIds[(n * 5 + 3) % artisanIds.length];
      const listA = productsByArtisan.get(artisanA)!;
      const listB = productsByArtisan.get(artisanB)!;
      const pA = listA[n % listA.length];
      const pB = listB[(n + 1) % listB.length];
      const status = statusCycle[n % statusCycle.length];
      const items = n % 2 === 0 ? [{ p: pA, qty: 1 }, { p: pB, qty: 1 }] : [{ p: pA, qty: 1 + (n % 2) }];
      createOrder({
        customerIndex: 1 + (n % 4),
        items,
        status,
        daysBack: 2 + (n * 3) % 55,
        delivery: n % 5 === 0 ? 'express' : 'standard',
        payment: n % 4 === 2 ? 'cod' : n % 4 === 1 ? 'demo_card' : 'demo_upi',
      });
    }

    // Mark some delivered items as reviewed? Only seed reviews are order-independent, so all delivered
    // items remain eligible for their buyers to review. Good.

    return {
      products: allProducts.length,
      categories: categories.length,
      artisans: artisans.length,
      stories: stories.length,
      reviews: reviewCount,
      orders: orderSeq,
    };
  });
}

export function seedIfEmpty(): boolean {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (Number(row.count) > 0) return false;
  seedDatabase();
  return true;
}

export function resetAndSeed(): ReturnType<typeof seedDatabase> {
  resetDatabaseFile();
  getDb();
  return seedDatabase();
}

// Allow `tsx server/src/seed.ts`
const isDirectRun = process.argv[1] && /seed\.(ts|js)$/.test(process.argv[1]);
if (isDirectRun) {
  const result = resetAndSeed();
  console.log('Seeded MadeRoot:', result);
  void nowIso;
  void parseJson;
}
