import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp, fileStore } from './app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = createApp(fileStore(path.join(here, 'data', 'signups.json')));
const dist = path.join(here, '..', 'dist');
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
const port = Number(process.env.PORT) || 8790;
app.listen(port, () => console.log(`BRRRZ server on http://localhost:${port}`));
