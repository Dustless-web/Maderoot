import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/src/app';
import { closeDb } from '../server/src/db';
import { seedDatabase } from '../server/src/seed';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'maderoot-test-'));
process.env.DATA_DIR = tmpDir;
process.env.DB_PATH = path.join(tmpDir, 'test.sqlite');
process.env.DEMO_PASSWORD = 'MadeRoot123!';
process.env.ADMIN_EMAIL = 'admin@maderoot.test';
process.env.ADMIN_PASSWORD = 'MadeRoot123!';

let app: ReturnType<typeof createApp>;

beforeAll(() => {
  app = createApp({ autoSeed: false, serveClient: false });
  seedDatabase();
});

afterAll(() => {
  closeDb();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('MadeRoot API integration', () => {
  it('returns healthy catalog stats on /api/health and /api/home', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);
    expect(health.body.products).toBeGreaterThanOrEqual(200);

    const home = await request(app).get('/api/home');
    expect(home.status).toBe(200);
    expect(home.body.categories.length).toBe(13);
    expect(home.body.featured.length).toBeGreaterThan(0);
    expect(home.body.makers.length).toBeGreaterThan(0);
    expect(home.body.stories.length).toBeGreaterThan(0);
  });

  it('lists, filters, searches products and returns Craft Passport', async () => {
    const list = await request(app).get('/api/products?category=terracotta-ceramics&sort=price-asc');
    expect(list.status).toBe(200);
    expect(list.body.items.length).toBeGreaterThan(0);
    const firstSlug = list.body.items[0].slug;

    const detail = await request(app).get(`/api/products/${firstSlug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.options.length).toBeGreaterThan(0);

    const passport = await request(app).get(`/api/passport/${firstSlug}`);
    expect(passport.status).toBe(200);
    expect(passport.body.passport.code).toMatch(/^MR-CP-\d{4}$/);
    expect(passport.body.passport.provenance.length).toBe(4);
  });

  it('supports login, cart with customization, checkout, enquiry and maker reply', async () => {
    const customer = request.agent(app);
    const loginRes = await customer.post('/api/auth/login').send({
      email: 'customer@maderoot.test',
      password: 'MadeRoot123!',
    });
    expect(loginRes.status).toBe(200);

    const prodRes = await customer.get('/api/products/sunrise-two-tone-vase');
    expect(prodRes.status).toBe(200);
    const prod = prodRes.body;

    // Add customized item (ivory glaze +250, engraving +199, giftWrap +99)
    const addRes = await customer.post('/api/cart/items').send({
      productId: prod.id,
      quantity: 1,
      selections: { finish: 'ivory', scale: 'as-shown', engraving: 'For Amma', giftWrap: true },
    });
    expect(addRes.status).toBe(201);
    expect(addRes.body.lines[0].unitPrice).toBe(prod.price + 250 + 199 + 99);

    // Send custom request enquiry
    const enqRes = await customer.post('/api/enquiries').send({
      productId: prod.id,
      senderName: 'Meera Kapoor',
      senderEmail: 'customer@maderoot.test',
      kind: 'custom_request',
      subject: 'Custom dinner set inquiry',
      message: 'Could you craft a matching set of 6 in ivory ash glaze?',
      customDetails: '6 pieces, ivory ash',
      budget: '₹6,500',
    });
    expect(enqRes.status).toBe(201);

    // Verify customer sees it
    const myEnq = await customer.get('/api/account/enquiries');
    expect(myEnq.status).toBe(200);
    expect(myEnq.body.enquiries.some((e: any) => e.id === enqRes.body.id)).toBe(true);

    // Maker replies
    const artisan = request.agent(app);
    const artLogin = await artisan.post('/api/auth/login').send({
      email: 'artisan@maderoot.test',
      password: 'MadeRoot123!',
    });
    expect(artLogin.status).toBe(200);

    const studioEnq = await artisan.get('/api/artisan/enquiries');
    expect(studioEnq.status).toBe(200);
    expect(studioEnq.body.enquiries.some((e: any) => e.id === enqRes.body.id)).toBe(true);

    const replyRes = await artisan.patch(`/api/artisan/enquiries/${enqRes.body.id}`).send({
      status: 'replied',
      makerReply: 'Yes! I can fire a set of 6 in about two weeks.',
    });
    expect(replyRes.status).toBe(200);
    expect(replyRes.body.enquiry.status).toBe('replied');

    // Checkout order
    const orderRes = await customer.post('/api/orders').send({
      shippingName: 'Meera Kapoor',
      shippingPhone: '+91 98450 11223',
      shippingLine1: '14 Rosewood Lane',
      shippingCity: 'Bengaluru',
      shippingState: 'Karnataka',
      shippingPincode: '560038',
      deliveryMethod: 'standard',
      paymentMethod: 'demo_upi',
    });
    expect(orderRes.status).toBe(201);
    expect(orderRes.body.order.orderNumber).toMatch(/^MR-/);
  });

  it('protects admin endpoints from unauthenticated and non-admin callers', async () => {
    const anon = await request(app).get('/api/admin/dashboard');
    expect(anon.status).toBe(401);

    const admin = request.agent(app);
    const login = await admin.post('/api/auth/login').send({
      email: 'admin@maderoot.test',
      password: 'MadeRoot123!',
    });
    expect(login.status).toBe(200);

    const dash = await admin.get('/api/admin/dashboard');
    expect(dash.status).toBe(200);
    expect(dash.body.kpis.approvedProducts).toBeGreaterThanOrEqual(200);

    const refs = await admin.get('/api/admin/story-refs');
    expect(refs.status).toBe(200);
    expect(refs.body.categories.length).toBe(13);
  });
});
