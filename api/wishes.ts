import {
  BlobAccessError,
  BlobClientTokenExpiredError,
  BlobError,
  BlobPreconditionFailedError,
  BlobServiceNotAvailable,
  BlobServiceRateLimited,
  BlobStoreNotFoundError,
  BlobStoreSuspendedError,
  get,
  put,
} from '@vercel/blob';
import crypto from 'node:crypto';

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

type BlobAccessMode = 'private' | 'public';

interface ApiRequest {
  method?: string;
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array | string>;
}

interface ApiResponse {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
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

const SHORT_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SHORT_ID_LENGTH = 6;
const ID_PATTERN = /^[A-Za-z0-9_-]{4,24}$/;
const MAX_PAYLOAD_BYTES = 16384;
const MAX_ID_ATTEMPTS = 8;

function getEnv(name: string): string | undefined {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return proc?.env?.[name];
}

function getBlobAccess(): BlobAccessMode {
  return getEnv('BLOB_ACCESS')?.trim().toLowerCase() === 'public'
    ? 'public'
    : 'private';
}

function generateShortId(): string {
  const bytes = crypto.randomBytes(SHORT_ID_LENGTH);
  let id = '';
  for (let i = 0; i < SHORT_ID_LENGTH; i += 1) {
    id += SHORT_ID_ALPHABET[bytes[i] % SHORT_ID_ALPHABET.length];
  }
  if (RESERVED_IDS.has(id.toLowerCase())) {
    return generateShortId();
  }
  return id;
}

function getBlobPathname(id: string): string {
  return `wishes/${id}.json`;
}

function sendJson(res: ApiResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function getHeaderValue(req: ApiRequest, name: string): string {
  const headers = req.headers;
  if (!headers) return '';
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0] ?? '';
  return typeof direct === 'string' ? direct : '';
}

async function readRequestBody(
  req: ApiRequest
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: number; error: string }
> {
  const declaredLength = Number(getHeaderValue(req, 'content-length') || '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_PAYLOAD_BYTES) {
    return { ok: false, status: 413, error: 'Payload too large.' };
  }

  let raw: unknown = req.body;

  if (raw !== undefined && raw !== null) {
    if (typeof raw === 'object' && !(raw instanceof Uint8Array)) {
      if (Array.isArray(raw)) {
        return { ok: false, status: 400, error: 'Invalid request payload.' };
      }
      return { ok: true, data: raw as Record<string, unknown> };
    }

    let text = '';
    if (typeof raw === 'string') {
      text = raw;
    } else if (raw instanceof Uint8Array) {
      text = new TextDecoder().decode(raw);
    }

    if (new TextEncoder().encode(text).length > MAX_PAYLOAD_BYTES) {
      return { ok: false, status: 413, error: 'Payload too large.' };
    }

    try {
      const parsed = JSON.parse(text) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, status: 400, error: 'Invalid request payload.' };
      }
      return { ok: true, data: parsed as Record<string, unknown> };
    } catch {
      return { ok: false, status: 400, error: 'Invalid JSON payload.' };
    }
  }

  if (typeof req[Symbol.asyncIterator] !== 'function') {
    return { ok: false, status: 400, error: 'Invalid request payload.' };
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let text = '';

  try {
    for await (const chunk of req as AsyncIterable<Uint8Array | string>) {
      const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk;
      totalBytes += bytes.byteLength;
      if (totalBytes > MAX_PAYLOAD_BYTES) {
        return { ok: false, status: 413, error: 'Payload too large.' };
      }
      text += typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
    }
    text += decoder.decode();
  } catch {
    return { ok: false, status: 400, error: 'Could not read request payload.' };
  }

  try {
    const parsed = JSON.parse(text) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Invalid request payload.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON payload.' };
  }
}

function isAlreadyExistsError(err: unknown): boolean {
  if (err instanceof BlobPreconditionFailedError) {
    return true;
  }
  if (!(err instanceof Error)) {
    return false;
  }
  const msg = err.message.toLowerCase();
  return (
    msg.includes('already exists') ||
    msg.includes('conflict') ||
    msg.includes('precondition failed')
  );
}

function classifyStorageError(err: unknown): {
  status: number;
  message: string;
  category: string;
} {
  if (
    err instanceof BlobStoreNotFoundError ||
    err instanceof BlobStoreSuspendedError ||
    err instanceof BlobClientTokenExpiredError
  ) {
    return {
      status: 503,
      message:
        'Wish storage is unavailable or misconfigured on Vercel. Check your connected Vercel Blob store in Project Settings -> Storage and redeploy.',
      category: err.name,
    };
  }

  if (err instanceof BlobServiceRateLimited) {
    return {
      status: 429,
      message:
        'Too many wishes are being created right now. Please try again in a moment.',
      category: err.name,
    };
  }

  if (err instanceof BlobServiceNotAvailable) {
    return {
      status: 503,
      message:
        'Wish storage is temporarily unavailable. Please try again shortly.',
      category: err.name,
    };
  }

  if (err instanceof BlobAccessError) {
    return {
      status: 503,
      message:
        'Wish storage access was denied. Connect a Vercel Blob store to this project (and verify BLOB_ACCESS matches public/private), then redeploy.',
      category: err.name,
    };
  }

  const msg = err instanceof Error ? err.message : '';
  const lower = msg.toLowerCase();

  if (
    lower.includes('no token found') ||
    lower.includes('blob_read_write_token') ||
    lower.includes('missing token') ||
    lower.includes('oidc')
  ) {
    return {
      status: 503,
      message:
        'Wish storage is not connected on this Vercel deployment. Add a Vercel Blob store in Project Settings -> Storage and redeploy.',
      category: 'missing_storage_token',
    };
  }

  if (lower.includes('public') && lower.includes('private')) {
    return {
      status: 503,
      message:
        'Vercel Blob store access mismatch. Set BLOB_ACCESS to match your store type (private or public) in Vercel Environment Variables and redeploy.',
      category: 'blob_access_mismatch',
    };
  }

  return {
    status: 500,
    message: 'Could not save or load your wish right now. Please try again.',
    category: err instanceof BlobError ? err.name : 'storage_error',
  };
}

function logStorageError(
  action: 'create' | 'read',
  err: unknown
): { status: number; message: string } {
  const classified = classifyStorageError(err);
  const errorName = err instanceof Error ? err.name : 'UnknownError';
  // Log diagnostic category only — never log tokens, request bodies, or user message data.
  console.error(`[api/wishes] ${action} failed`, {
    status: classified.status,
    category: classified.category,
    errorName,
  });
  return { status: classified.status, message: classified.message };
}

function extractRequestedId(req: ApiRequest): string {
  const queryId = req.query?.id;
  if (typeof queryId === 'string' && queryId.trim()) {
    return queryId.trim();
  }
  if (Array.isArray(queryId) && typeof queryId[0] === 'string' && queryId[0].trim()) {
    return queryId[0].trim();
  }

  const rawUrl = req.url || '/';
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl, 'http://localhost');
  } catch {
    return '';
  }

  const searchId = parsedUrl.searchParams.get('id');
  if (searchId && searchId.trim()) {
    return searchId.trim();
  }

  const match = parsedUrl.pathname.match(/\/api\/wishes\/([^/]+)\/?$/);
  if (match) {
    try {
      return decodeURIComponent(match[1]).trim();
    } catch {
      return '';
    }
  }

  return '';
}

function isValidStoredWish(data: unknown): data is StoredWish {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  return (
    typeof candidate.recipientName === 'string' &&
    candidate.recipientName.trim().length > 0 &&
    typeof candidate.message === 'string' &&
    candidate.message.trim().length > 0
  );
}

async function readWishFromBlob(
  id: string,
  access: BlobAccessMode
): Promise<StoredWish | null> {
  const result = await get(getBlobPathname(id), {
    access,
    useCache: false,
  });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return null;
  }
  const parsed = (await new Response(result.stream).json()) as unknown;
  return isValidStoredWish(parsed) ? parsed : null;
}

export default async function handler(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (method === 'POST') {
    const parsedBody = await readRequestBody(req);
    if (!parsedBody.ok) {
      sendJson(res, parsedBody.status, { error: parsedBody.error });
      return;
    }

    const body = parsedBody.data;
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
      typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
    const occasionRaw =
      typeof body.occasion === 'string' ? body.occasion : 'christmas-new-year';
    const themeRaw =
      typeof body.theme === 'string' ? body.theme : 'crimson-velvet';
    const ornamentRaw =
      typeof body.ornament === 'string' ? body.ornament : 'tree';

    if (!recipientName || !senderName || message.length < 4) {
      sendJson(res, 400, {
        error: 'Recipient, sender, and message are required.',
      });
      return;
    }

    const access = getBlobAccess();
    const createdAt = new Date().toISOString();

    for (let attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt += 1) {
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
        createdAt,
      };

      try {
        await put(getBlobPathname(shortId), JSON.stringify(record), {
          access,
          addRandomSuffix: false,
          allowOverwrite: false,
          contentType: 'application/json; charset=utf-8',
        });
        sendJson(res, 201, record);
        return;
      } catch (err) {
        if (isAlreadyExistsError(err)) {
          continue;
        }
        const mapped = logStorageError('create', err);
        sendJson(res, mapped.status, { error: mapped.message });
        return;
      }
    }

    console.error('[api/wishes] create failed: exhausted unique ID attempts');
    sendJson(res, 503, {
      error: 'Could not generate a unique wish code. Please try again.',
    });
    return;
  }

  if (method === 'GET') {
    const id = extractRequestedId(req);
    if (!id || !ID_PATTERN.test(id)) {
      sendJson(res, 400, { error: 'Invalid wish ID.' });
      return;
    }

    const access = getBlobAccess();

    try {
      let record = await readWishFromBlob(id, access);
      if (!record && id !== id.toUpperCase()) {
        record = await readWishFromBlob(id.toUpperCase(), access);
      }

      if (!record) {
        sendJson(res, 404, { error: 'Wish not found.' });
        return;
      }

      sendJson(res, 200, record);
      return;
    } catch (err) {
      const mapped = logStorageError('read', err);
      sendJson(res, mapped.status, { error: mapped.message });
      return;
    }
  }

  res.setHeader('Allow', 'GET, POST, OPTIONS');
  sendJson(res, 405, { error: 'Method not allowed.' });
}
