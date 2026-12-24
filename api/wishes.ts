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
  const bytes = new Uint8Array(SHORT_ID_LENGTH);
  crypto.getRandomValues(bytes);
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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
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
      message: 'Too many wishes are being created right now. Please try again in a moment.',
      category: err.name,
    };
  }

  if (err instanceof BlobServiceNotAvailable) {
    return {
      status: 503,
      message: 'Wish storage is temporarily unavailable. Please try again shortly.',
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

function logStorageError(action: 'create' | 'read', err: unknown): {
  status: number;
  message: string;
} {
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

function extractRequestedId(request: Request): string {
  const url = new URL(request.url);
  const queryId = url.searchParams.get('id');
  if (queryId) {
    return queryId.trim();
  }
  const match = url.pathname.match(/\/api\/wishes\/([^/]+)\/?$/);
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

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204 });
}

export async function POST(request: Request): Promise<Response> {
  const declaredLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'Payload too large.' }, 413);
  }

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ error: 'Payload too large.' }, 413);
    }
    const parsed = JSON.parse(text) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ error: 'Invalid request payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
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
    typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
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
      return jsonResponse(record, 201);
    } catch (err) {
      if (isAlreadyExistsError(err)) {
        continue;
      }
      const mapped = logStorageError('create', err);
      return jsonResponse({ error: mapped.message }, mapped.status);
    }
  }

  console.error('[api/wishes] create failed: exhausted unique ID attempts');
  return jsonResponse(
    { error: 'Could not generate a unique wish code. Please try again.' },
    503
  );
}

export async function GET(request: Request): Promise<Response> {
  const id = extractRequestedId(request);
  if (!id || !ID_PATTERN.test(id)) {
    return jsonResponse({ error: 'Invalid wish ID.' }, 400);
  }

  const access = getBlobAccess();

  try {
    let record = await readWishFromBlob(id, access);
    if (!record && id !== id.toUpperCase()) {
      record = await readWishFromBlob(id.toUpperCase(), access);
    }

    if (!record) {
      return jsonResponse({ error: 'Wish not found.' }, 404);
    }

    return jsonResponse(record, 200);
  } catch (err) {
    const mapped = logStorageError('read', err);
    return jsonResponse({ error: mapped.message }, mapped.status);
  }
}
