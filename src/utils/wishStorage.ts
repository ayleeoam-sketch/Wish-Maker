import {
  ChristmasWish,
  WishOccasion,
  WishOrnamentId,
  WishThemeId,
} from '../types/wish';

const STORAGE_KEY = 'cwm2026_saved_wishes_v1';

const VALID_OCCASIONS: WishOccasion[] = [
  'christmas',
  'new-year',
  'christmas-new-year',
];

const VALID_THEMES: WishThemeId[] = [
  'crimson-velvet',
  'evergreen-gold',
  'midnight-aurora',
  'new-year-fireworks',
  'snowy-ivory',
];

const VALID_ORNAMENTS: WishOrnamentId[] = [
  'tree',
  'santa',
  'bells',
  'wreath',
  'gift',
  'stocking',
  'fireworks',
  'champagne',
  'star2027',
];

export function generateWishId(): string {
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `xmas26-${randomPart}`;
}

function fromBase64Url(base64Url: string): string {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLength);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

const RESERVED_PATHS = new Set([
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

export function extractShortIdFromLocation(
  pathname: string,
  search: string
): string | null {
  // Primary short link format: /wish/ABC123
  const wishPathMatch = pathname.match(/^\/wish\/([A-Za-z0-9_-]{4,24})\/?$/);
  if (wishPathMatch) {
    return wishPathMatch[1];
  }

  // Legacy short link formats: /w/ABC123 or /ABC123
  const wPathMatch = pathname.match(/^\/w\/([A-Za-z0-9_-]{4,24})\/?$/);
  if (wPathMatch) {
    return wPathMatch[1];
  }

  const rootMatch = pathname.match(/^\/([A-Za-z0-9]{4,8})\/?$/);
  if (rootMatch && !RESERVED_PATHS.has(rootMatch[1].toLowerCase())) {
    return rootMatch[1];
  }

  const params = new URLSearchParams(search);
  const wParam = params.get('w');
  if (wParam && /^[A-Za-z0-9_-]{4,24}$/.test(wParam) && !wParam.startsWith('eyJ')) {
    return wParam;
  }

  return null;
}

/**
 * Read-only decoder so previously shared legacy links still open cleanly.
 * New shareable links never encode greeting data inside the URL.
 */
export function decodeWishFromUrl(search: string): ChristmasWish | null {
  try {
    const params = new URLSearchParams(search);
    const token = params.get('wish') || params.get('w');

    if (token && (token.length > 24 || token.startsWith('eyJ'))) {
      const parsed = JSON.parse(fromBase64Url(token)) as Record<string, string>;
      const recipientName = (parsed.r || parsed.recipientName || '').trim();
      const senderName = (parsed.s || parsed.senderName || '').trim();
      const message = (parsed.m || parsed.message || '').trim();

      if (!recipientName || !message) {
        return null;
      }

      const occasionCandidate = (parsed.oc || parsed.occasion) as WishOccasion;
      const themeCandidate = (parsed.t || parsed.theme) as WishThemeId;
      const ornamentCandidate = (parsed.o || parsed.ornament) as WishOrnamentId;

      return {
        id: parsed.i || parsed.id || generateWishId(),
        occasion: VALID_OCCASIONS.includes(occasionCandidate)
          ? occasionCandidate
          : 'christmas',
        recipientName,
        senderName: senderName || 'Someone Special',
        greeting: (parsed.g || parsed.greeting || 'Merry Christmas 2026').trim(),
        message,
        theme: VALID_THEMES.includes(themeCandidate)
          ? themeCandidate
          : 'crimson-velvet',
        ornament: VALID_ORNAMENTS.includes(ornamentCandidate)
          ? ornamentCandidate
          : 'tree',
        createdAt: parsed.c || parsed.createdAt || new Date().toISOString(),
      };
    }

    const to = params.get('to') || params.get('recipient');
    const msg = params.get('msg') || params.get('message');
    if (to && msg) {
      const from = params.get('from') || params.get('sender') || 'A Friend';
      const greeting = params.get('greeting') || 'Merry Christmas 2026';
      const occasionParam = params.get('occasion') as WishOccasion;
      const themeParam = params.get('theme') as WishThemeId;
      const ornamentParam = params.get('ornament') as WishOrnamentId;

      return {
        id: params.get('id') || generateWishId(),
        occasion: VALID_OCCASIONS.includes(occasionParam)
          ? occasionParam
          : 'christmas',
        recipientName: to.trim(),
        senderName: from.trim(),
        greeting: greeting.trim(),
        message: msg.trim(),
        theme: VALID_THEMES.includes(themeParam) ? themeParam : 'crimson-velvet',
        ornament: VALID_ORNAMENTS.includes(ornamentParam) ? ornamentParam : 'tree',
        createdAt: new Date().toISOString(),
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function createShortWish(
  draft: ChristmasWish
): Promise<ChristmasWish> {
  const response = await fetch('/api/wishes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      occasion: draft.occasion,
      recipientName: draft.recipientName,
      senderName: draft.senderName,
      greeting: draft.greeting,
      message: draft.message,
      theme: draft.theme,
      ornament: draft.ornament,
    }),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.includes('application/json')) {
    let errorDetail =
      'Could not generate a short shareable link. Please try again.';
    if (contentType.includes('application/json')) {
      try {
        const errBody = (await response.json()) as { error?: string };
        if (errBody.error) {
          errorDetail = errBody.error;
        }
      } catch {
        // Ignore parse error and use default message
      }
    } else if (response.status === 404) {
      errorDetail =
        'Wish sharing API was not found (HTTP 404). Please verify the deployment includes /api/wishes.';
    } else if (response.status >= 500) {
      errorDetail =
        'Wish sharing service is temporarily unavailable. Please try again shortly.';
    }
    console.error('[wishStorage] POST /api/wishes failed', {
      status: response.status,
      hasJson: contentType.includes('application/json'),
    });
    throw new Error(errorDetail);
  }

  const saved = (await response.json()) as Partial<ChristmasWish>;
  const shortId = (saved.shortId || saved.id || '').trim();
  if (!shortId || !/^[A-Za-z0-9_-]{4,24}$/.test(shortId)) {
    throw new Error('Server did not return a valid short wish code.');
  }

  return {
    ...draft,
    ...saved,
    id: shortId,
    shortId,
  };
}

export async function fetchWishByShortId(
  shortId: string
): Promise<ChristmasWish | null> {
  const normalizedUpper = shortId.toUpperCase();
  const localMatch = loadSavedWishes().find(
    (item) =>
      item.shortId === shortId ||
      item.id === shortId ||
      (item.shortId && item.shortId.toUpperCase() === normalizedUpper) ||
      item.id.toUpperCase() === normalizedUpper
  );

  try {
    const response = await fetch(`/api/wishes/${encodeURIComponent(shortId)}`, {
      cache: 'no-store',
    });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      if (response.status !== 404) {
        console.error('[wishStorage] GET /api/wishes/:id failed', {
          status: response.status,
          hasJson: contentType.includes('application/json'),
        });
      }
      return localMatch ?? null;
    }
    const data = (await response.json()) as ChristmasWish;
    if (!data || !data.recipientName || !data.message) {
      return localMatch ?? null;
    }
    return {
      ...data,
      occasion: VALID_OCCASIONS.includes(data.occasion)
        ? data.occasion
        : 'christmas',
      shortId: data.shortId || data.id || shortId,
    };
  } catch {
    console.error('[wishStorage] network error while loading wish');
    return localMatch ?? null;
  }
}

export function buildShareUrl(wish: ChristmasWish): string {
  const shortCode = (wish.shortId || '').trim();
  if (!shortCode) {
    throw new Error('Wish must be saved with a short code before sharing.');
  }
  return `${window.location.origin}/wish/${encodeURIComponent(shortCode)}`;
}

export function buildWhatsAppShareUrl(
  wish: ChristmasWish,
  shareUrl: string
): string {
  const headline =
    wish.occasion === 'new-year'
      ? `Happy New Year 2027, ${wish.recipientName}!`
      : wish.occasion === 'christmas-new-year'
      ? `Merry Christmas & Happy New Year 2027, ${wish.recipientName}!`
      : `Merry Christmas ${wish.recipientName}!`;

  const text = `${headline} ${wish.senderName} crafted a personalized holiday wish card for you. Open your gift here: ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function loadSavedWishes(): ChristmasWish[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 12).map((item) => ({
      ...item,
      occasion: VALID_OCCASIONS.includes(item?.occasion)
        ? item.occasion
        : 'christmas',
    }));
  } catch {
    return [];
  }
}

export function saveWishLocally(
  wish: ChristmasWish,
  replaceId?: string
): ChristmasWish[] {
  const existing = loadSavedWishes().filter(
    (item) => item.id !== wish.id && (!replaceId || item.id !== replaceId)
  );
  const updated = [wish, ...existing].slice(0, 12);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function removeSavedWish(id: string): ChristmasWish[] {
  const updated = loadSavedWishes().filter((item) => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}
