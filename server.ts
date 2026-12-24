import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const DATA_FILE = path.join(DATA_DIR, 'wishes.json');

interface StoredWish {
  id: string;
  shortId: string;
  occasion: 'christmas' | 'new-year' | 'christmas-new-year';
  recipientName: string;
  senderName: string;
  greeting: string;
  message: string;
  theme: string;
  ornament: string;
  createdAt: string;
}

const VALID_OCCASIONS = new Set(['christmas', 'new-year', 'christmas-new-year']);
const VALID_THEMES = new Set([
  'crimson-velvet',
  'evergreen-gold',
  'midnight-aurora',
  'new-year-fireworks',
  'snowy-ivory',
]);
const VALID_ORNAMENTS = new Set([
  'tree',
  'santa',
  'bells',
  'wreath',
  'gift',
  'stocking',
  'fireworks',
  'champagne',
  'star2027',
]);

const wishStore = new Map<string, StoredWish>();

function loadPersistedWishes(): void {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, StoredWish>;
    if (parsed && typeof parsed === 'object') {
      for (const [key, value] of Object.entries(parsed)) {
        if (value && typeof value.recipientName === 'string') {
          wishStore.set(key, value);
        }
      }
    }
  } catch (err) {
    console.error('Failed to load persisted wishes:', err);
  }
}

function persistWishes(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj: Record<string, StoredWish> = {};
    for (const [key, value] of wishStore.entries()) {
      obj[key] = value;
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(obj), 'utf8');
    return true;
  } catch (err) {
    const errName = err instanceof Error ? err.name : 'UnknownError';
    console.error('[server] failed to persist wishes:', { errName });
    return false;
  }
}

const RESERVED_IDS = new Set([
  'dist',
  'node',
  'vite',
  'main',
  'home',
  'test',
  'null',
  'true',
  'edit',
  'help',
  'wish',
  'assets',
  'api',
]);

function generateShortId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const length = 6;
  let id = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i += 1) {
    id += alphabet[bytes[i] % alphabet.length];
  }
  if (wishStore.has(id) || RESERVED_IDS.has(id.toLowerCase())) {
    return generateShortId();
  }
  return id;
}

loadPersistedWishes();

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  const handleGetWish = (rawId: string, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const id = rawId.trim();
    if (!id || !/^[A-Za-z0-9_-]{4,24}$/.test(id)) {
      res.status(400).json({ error: 'Invalid wish ID.' });
      return;
    }

    const record = wishStore.get(id) ?? wishStore.get(id.toUpperCase());
    if (!record) {
      res.status(404).json({ error: 'Wish not found.' });
      return;
    }

    res.json(record);
  };

  app.post('/api/wishes', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const recipientName =
      typeof body.recipientName === 'string'
        ? body.recipientName.trim().slice(0, 60)
        : '';
    const senderName =
      typeof body.senderName === 'string'
        ? body.senderName.trim().slice(0, 60)
        : '';
    const greeting =
      typeof body.greeting === 'string'
        ? body.greeting.trim().slice(0, 120)
        : 'Merry Christmas & Happy New Year 2027';
    const message =
      typeof body.message === 'string'
        ? body.message.trim().slice(0, 500)
        : '';
    const occasionRaw =
      typeof body.occasion === 'string' ? body.occasion : 'christmas-new-year';
    const themeRaw =
      typeof body.theme === 'string' ? body.theme : 'crimson-velvet';
    const ornamentRaw =
      typeof body.ornament === 'string' ? body.ornament : 'tree';

    if (!recipientName || !senderName || message.length < 4) {
      res.status(400).json({ error: 'Recipient, sender, and message are required.' });
      return;
    }

    const shortId = generateShortId();
    const record: StoredWish = {
      id: shortId,
      shortId,
      occasion: (VALID_OCCASIONS.has(occasionRaw)
        ? occasionRaw
        : 'christmas-new-year') as StoredWish['occasion'],
      recipientName,
      senderName,
      greeting: greeting || 'Merry Christmas & Happy New Year 2027',
      message,
      theme: VALID_THEMES.has(themeRaw) ? themeRaw : 'crimson-velvet',
      ornament: VALID_ORNAMENTS.has(ornamentRaw) ? ornamentRaw : 'tree',
      createdAt: new Date().toISOString(),
    };

    wishStore.set(shortId, record);
    if (!persistWishes()) {
      wishStore.delete(shortId);
      res.status(500).json({
        error: 'Could not save your wish right now. Please try again.',
      });
      return;
    }

    res.status(201).json(record);
  });

  app.get('/api/wishes', (req: Request, res: Response) => {
    const queryId = typeof req.query.id === 'string' ? req.query.id : '';
    handleGetWish(queryId, res);
  });

  app.get('/api/wishes/:id', (req: Request, res: Response) => {
    const paramId = typeof req.params.id === 'string' ? req.params.id : '';
    handleGetWish(paramId, res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
