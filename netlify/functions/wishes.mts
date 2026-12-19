import { getStore } from '@netlify/blobs';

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

const SHORT_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SHORT_ID_LENGTH = 6;
const ID_PATTERN = /^[A-Za-z0-9_-]{4,24}$/;

function generateShortId(): string {
  const bytes = new Uint8Array(SHORT_ID_LENGTH);
  crypto.getRandomValues(bytes);
  let id = '';
  for (let i = 0; i < SHORT_ID_LENGTH; i += 1) {
    id += SHORT_ID_ALPHABET[bytes[i] % SHORT_ID_ALPHABET.length];
  }
  return id;
}

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const pathname = url.pathname;
  const method = req.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  let store: ReturnType<typeof getStore>;
  try {
    store = getStore({ name: 'wishes', consistency: 'strong' });
  } catch (err) {
    console.error('Failed to initialize Netlify Blobs store:', err);
    return jsonResponse(
      { error: 'Wish storage is unavailable right now.' },
      500
    );
  }

  // POST /api/wishes — create and store a greeting under a unique short code
  if (method === 'POST' && /^\/api\/wishes\/?$/.test(pathname)) {
    let body: Record<string, unknown>;
    try {
      const text = await req.text();
      if (text.length > 16384) {
        return jsonResponse({ error: 'Payload too large.' }, 413);
      }
      body = JSON.parse(text) as Record<string, unknown>;
      if (!body || typeof body !== 'object') {
        return jsonResponse({ error: 'Invalid request payload.' }, 400);
      }
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
    }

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
      return jsonResponse(
        { error: 'Recipient, sender, and message are required.' },
        400
      );
    }

    // Reserve a collision-free 6-character short code
    let shortId = '';
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidate = generateShortId();
      const existing = await store.get(candidate, { type: 'text' });
      if (existing === null) {
        shortId = candidate;
        break;
      }
    }

    if (!shortId) {
      return jsonResponse(
        { error: 'Could not generate a unique wish code. Please try again.' },
        503
      );
    }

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

    try {
      await store.setJSON(shortId, record);
    } catch (err) {
      console.error('Failed to store wish in Netlify Blobs:', err);
      return jsonResponse(
        { error: 'Failed to save your wish. Please try again.' },
        500
      );
    }

    return jsonResponse(record, 201);
  }

  // GET /api/wishes/:id — retrieve a greeting by short code
  const match = pathname.match(/^\/api\/wishes\/([^/]+)\/?$/);
  if (method === 'GET' && match) {
    let id = '';
    try {
      id = decodeURIComponent(match[1]).trim();
    } catch {
      return jsonResponse({ error: 'Invalid wish ID.' }, 400);
    }

    if (!id || !ID_PATTERN.test(id)) {
      return jsonResponse({ error: 'Invalid wish ID.' }, 400);
    }

    try {
      let record = (await store.get(id, { type: 'json' })) as StoredWish | null;
      if (!record && id !== id.toUpperCase()) {
        record = (await store.get(id.toUpperCase(), {
          type: 'json',
        })) as StoredWish | null;
      }

      if (!record) {
        return jsonResponse({ error: 'Wish not found.' }, 404);
      }

      return jsonResponse(record, 200);
    } catch (err) {
      console.error('Failed to read wish from Netlify Blobs:', err);
      return jsonResponse(
        { error: 'Could not retrieve wish right now.' },
        500
      );
    }
  }

  return jsonResponse({ error: 'Not found.' }, 404);
}

export const config = {
  path: ['/api/wishes', '/api/wishes/:id'],
};
