import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp, memoryStore } from './app.js';

const app = () => { const store = memoryStore(); return { store, app: createApp(store) }; };

describe('menu', () => {
  it('returns 3 flavours and prices', async () => {
    const res = await request(app().app).get('/api/menu');
    expect(res.status).toBe(200);
    expect(res.body.flavours.map((f) => f.id)).toEqual(['strawberry', 'mango', 'rainbow']);
    expect(res.body.prices).toEqual({ pouch: 349, shot: 150 });
  });
});

describe('cart', () => {
  it('totals pouch plus shot', async () => {
    const res = await request(app().app).post('/api/cart').send({ items: [{ id: 'mango', qty: 2, shot: true }] });
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(998);
  });
  it('rejects qty 0', async () => {
    const res = await request(app().app).post('/api/cart').send({ items: [{ id: 'mango', qty: 0, shot: false }] });
    expect(res.status).toBe(400);
  });
  it('rejects unknown flavour', async () => {
    const res = await request(app().app).post('/api/cart').send({ items: [{ id: 'zapp', qty: 1, shot: false }] });
    expect(res.status).toBe(400);
  });
});

describe('signup', () => {
  it('needs an email', async () => {
    const res = await request(app().app).post('/api/signup').send({ name: 'A', consent: true });
    expect(res.status).toBe(400);
    expect(res.body.errors.email).toBeTruthy();
  });
  it('needs consent', async () => {
    const res = await request(app().app).post('/api/signup').send({ name: 'A', email: 'a@b.co', consent: false });
    expect(res.status).toBe(400);
    expect(res.body.errors.consent).toBeTruthy();
  });
  it('stores a valid signup', async () => {
    const { app: a, store } = app();
    const res = await request(a).post('/api/signup').send({ name: 'A', email: 'a@b.co', consent: true });
    expect(res.status).toBe(201);
    expect(store.all()).toHaveLength(1);
  });
});
