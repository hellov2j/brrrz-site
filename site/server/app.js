import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { flavours, flavourIds, prices, lineTotal } from '../src/content.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function memoryStore() {
  const rows = [];
  return { add: (row) => rows.push(row), all: () => rows };
}

export function fileStore(file) {
  const read = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);
  return {
    add(row) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify([...read(), row], null, 2));
    },
    all: read,
  };
}

export function createApp(store) {
  const app = express();
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/menu', (_req, res) => {
    res.json({ flavours: flavours.map(({ id, name, tagline, field, ink }) => ({ id, name, tagline, colours: { field, ink } })), prices });
  });

  app.post('/api/cart', (req, res) => {
    const items = req.body?.items;
    const ok = Array.isArray(items) && items.length > 0 && items.every((i) =>
      flavourIds.includes(i.id) && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 20 && typeof i.shot === 'boolean');
    if (!ok) return res.status(400).json({ error: 'Each item needs a known flavour, a quantity from 1 to 20 and a shot flag.' });
    res.json({ total: items.reduce((sum, i) => sum + lineTotal(i), 0) });
  });

  app.post('/api/signup', (req, res) => {
    const { name = '', email = '', consent } = req.body ?? {};
    const errors = {};
    if (!String(name).trim()) errors.name = 'Tell us what to call you.';
    if (!EMAIL.test(String(email).trim())) errors.email = 'Enter an email we can reach you on.';
    if (consent !== true) errors.consent = 'Tick the box to sign the waiver.';
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    store.add({ name: String(name).trim(), email: String(email).trim(), at: new Date().toISOString() });
    res.status(201).json({ ok: true });
  });

  return app;
}
