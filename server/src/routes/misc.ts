import { Router } from 'express';
import { z } from 'zod';
import { getDb, nowIso } from '../db';
import { parseWith } from '../http';
import { getProductDetail, HttpError } from '../services';

export const miscRouter = Router();

miscRouter.get('/health', (_req, res) => {
  const db = getDb();
  const products = Number((db.prepare("SELECT COUNT(*) as c FROM products WHERE status = 'approved'").get() as any).c);
  res.json({ ok: true, service: 'maderoot', products, time: nowIso() });
});

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(160),
  source: z.string().trim().max(40).optional(),
});

miscRouter.post('/newsletter', (req, res) => {
  const input = parseWith(newsletterSchema, req.body);
  const db = getDb();
  const existing = db.prepare('SELECT email FROM newsletter_subscribers WHERE email = ?').get(input.email);
  if (!existing) {
    db.prepare('INSERT INTO newsletter_subscribers (email, created_at) VALUES (?, ?)').run(input.email, nowIso());
  }
  res.status(existing ? 200 : 201).json({
    ok: true,
    message: existing ? 'You are already on the letter. Thank you for reading.' : 'Welcome to Letters from the Root. One thoughtful email a month, no more.',
  });
});

// ---------------------------------------------------------------------------
// Enquiries & custom product requests
// ---------------------------------------------------------------------------

const enquirySchema = z.object({
  productId: z.coerce.number().int().positive().optional(),
  artisanId: z.coerce.number().int().positive().optional(),
  senderName: z.string().trim().min(2, 'Please tell us your name.').max(100),
  senderEmail: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(160),
  kind: z.enum(['enquiry', 'custom_request']).optional().default('enquiry'),
  subject: z.string().trim().min(3, 'Add a short subject.').max(140),
  message: z.string().trim().min(12, 'Please share a few details (at least 12 characters).').max(2500),
  customDetails: z.string().trim().max(1200).optional().or(z.literal('')),
  budget: z.string().trim().max(60).optional().or(z.literal('')),
});

miscRouter.post('/enquiries', (req, res) => {
  const input = parseWith(enquirySchema, req.body);
  const db = getDb();
  let productId: number | null = input.productId ?? null;
  let artisanId: number | null = input.artisanId ?? null;

  if (productId) {
    const prod = db.prepare("SELECT id, artisan_id as artisanId FROM products WHERE id = ? AND status = 'approved'").get(productId) as any;
    if (!prod) throw new HttpError(404, 'That piece could not be found.');
    artisanId = Number(prod.artisanId);
  } else if (artisanId) {
    const maker = db.prepare('SELECT id FROM artisan_profiles WHERE id = ?').get(artisanId);
    if (!maker) throw new HttpError(404, 'That maker could not be found.');
  }

  const createdAt = nowIso();
  const result = db
    .prepare(
      `INSERT INTO enquiries (user_id, product_id, artisan_id, sender_name, sender_email, kind, subject, message, custom_details, budget, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)`,
    )
    .run(
      req.user?.id ?? null,
      productId,
      artisanId,
      input.senderName,
      input.senderEmail,
      input.kind,
      input.subject,
      input.message,
      input.customDetails || null,
      input.budget || null,
      createdAt,
    );
  res.status(201).json({
    id: Number(result.lastInsertRowid),
    message:
      input.kind === 'custom_request'
        ? 'Your custom request has been sent to the maker. They usually reply within 2 working days.'
        : 'Your enquiry has been sent. We will be in touch soon.',
  });
});

// ---------------------------------------------------------------------------
// Craft Passport — provenance card for any handmade piece
// ---------------------------------------------------------------------------

miscRouter.get('/passport/:slug', (req, res) => {
  const db = getDb();
  const product = getProductDetail(db, req.params.slug);
  if (!product) throw new HttpError(404, 'Craft Passport not found for this piece.');
  const code = `MR-CP-${String(product.id).padStart(4, '0')}`;
  res.json({
    passport: {
      code,
      issuedAt: product.createdAt,
      product: {
        id: product.id,
        slug: product.slug,
        title: product.title,
        image: product.image,
        price: product.price,
        dimensions: product.dimensions,
        materials: product.materials,
        technique: product.technique,
        care: product.care,
        blurb: product.blurb,
        story: product.story,
        madeToOrder: product.madeToOrder,
        leadTimeDays: product.leadTimeDays,
        customizable: product.customizable,
        options: product.options,
      },
      craft: {
        slug: product.categoryDetail.slug,
        name: product.categoryDetail.name,
        tagline: product.categoryDetail.tagline,
        accent: product.categoryDetail.accent,
      },
      maker: product.makerDetail,
      provenance: [
        { stage: 'Materials Sourced', detail: product.materials, location: product.makerDetail.location },
        { stage: 'Crafted By Hand', detail: product.technique || `Handmade using traditional ${product.categoryDetail.name.toLowerCase()} methods.`, location: `${product.makerDetail.displayName} Studio, ${product.makerDetail.location}` },
        { stage: 'Quality & Finishing', detail: `Inspected individually before plastic-free studio packing.${product.madeToOrder ? ` Made to order in ${product.leadTimeDays} working days.` : ''}`, location: product.makerDetail.location },
        { stage: 'Verified on MadeRoot', detail: `Passport ${code} records this maker, craft tradition, and care notes.`, location: 'MadeRoot Craft Archive' },
      ],
    },
  });
});
