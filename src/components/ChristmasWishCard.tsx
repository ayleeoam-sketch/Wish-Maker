import { useState } from 'react';
import { getOccasionLabel, getThemeConfig } from '../data/festivePresets';
import { ChristmasWish } from '../types/wish';
import { FestiveOrnamentBadge } from './FestiveDecorations';

interface ChristmasWishCardProps {
  wish: ChristmasWish;
  isPreview?: boolean;
}

export function ChristmasWishCard({
  wish,
  isPreview = false,
}: ChristmasWishCardProps) {
  const theme = getThemeConfig(wish.theme);
  const [imgFailed, setImgFailed] = useState(false);

  const occasionLabel = getOccasionLabel(wish.occasion);
  const displayRecipient = wish.recipientName.trim() || 'Someone Special';
  const displaySender = wish.senderName.trim() || 'Your Secret Santa';
  const displayGreeting = wish.greeting.trim() || 'Merry Christmas & Happy New Year 2027';
  const displayMessage =
    wish.message.trim() ||
    'May the magic of Christmas 2026 and the promise of 2027 fill your home with peace, warm laughter, and unforgettable memories.';

  const closingLine =
    wish.occasion === 'new-year'
      ? 'Cheers to an extraordinary 2027,'
      : wish.occasion === 'christmas-new-year'
      ? 'With warm Christmas & New Year wishes,'
      : 'With warmest Christmas wishes,';

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-0.5 ${theme.surfaceClass} ${theme.borderClass}`}
    >
      {/* Background artwork with measured contrast scrim */}
      {theme.imagePath && !imgFailed && (
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src={theme.imagePath}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/62 to-black/82" />
        </div>
      )}

      {/* Subtle golden shimmer sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent animate-shimmer-sweep"
      />

      {/* Subtle decorative inner frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 sm:inset-4 rounded-xl border ${
          theme.isLight ? 'border-[#b91c1c]/20' : 'border-[#f5c451]/30'
        }`}
      />

      {/* Corner filigree accents */}
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 left-4 w-7 h-7 ${theme.accentTextClass} opacity-75`}
      >
        <path
          d="M2 24 L2 2 L24 2 M7 16 L7 7 L16 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 right-4 w-7 h-7 rotate-90 ${theme.accentTextClass} opacity-75`}
      >
        <path
          d="M2 24 L2 2 L24 2 M7 16 L7 7 L16 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-4 left-4 w-7 h-7 -rotate-90 ${theme.accentTextClass} opacity-75`}
      >
        <path
          d="M2 24 L2 2 L24 2 M7 16 L7 7 L16 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-4 right-4 w-7 h-7 rotate-180 ${theme.accentTextClass} opacity-75`}
      >
        <path
          d="M2 24 L2 2 L24 2 M7 16 L7 7 L16 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      {/* Ambient card sparkles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span
          className={`absolute top-8 right-12 h-1.5 w-1.5 rounded-full animate-sparkle ${
            theme.isLight ? 'bg-[#b45309]/50' : 'bg-[#fde68a]'
          }`}
          style={{ '--sparkle-delay': '0.2s' } as React.CSSProperties}
        />
        <span
          className={`absolute bottom-14 left-10 h-1.5 w-1.5 rounded-full animate-sparkle ${
            theme.isLight ? 'bg-[#991b1b]/40' : 'bg-[#fde68a]'
          }`}
          style={{ '--sparkle-delay': '1.2s' } as React.CSSProperties}
        />
        <span
          className={`absolute top-1/2 right-7 h-1.5 w-1.5 rounded-full animate-sparkle ${
            theme.isLight ? 'bg-[#b45309]/45' : 'bg-[#34d399]'
          }`}
          style={{ '--sparkle-delay': '2.1s' } as React.CSSProperties}
        />
      </div>

      {/* Card Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 py-9 sm:px-10 sm:py-12">
        <div className="mb-3 animate-float-gentle">
          <FestiveOrnamentBadge
            ornament={wish.ornament}
            className="w-12 h-12 sm:w-14 sm:h-14"
          />
        </div>

        <p
          className={`text-xs font-medium tracking-[0.18em] uppercase ${theme.accentTextClass}`}
        >
          {occasionLabel} <span aria-hidden="true">·</span>{' '}
          {isPreview ? 'Live Card Preview' : 'Personal Keepsake'}
        </p>

        <h3
          className={`mt-2.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-balance ${theme.textClass}`}
        >
          {displayGreeting}
        </h3>

        <div
          aria-hidden="true"
          className={`my-5 h-px w-24 ${
            theme.isLight ? 'bg-[#991b1b]/30' : 'bg-[#f5c451]/45'
          }`}
        />

        <p
          className={`font-display italic text-lg sm:text-xl ${theme.accentTextClass}`}
        >
          Dear {displayRecipient},
        </p>

        <p
          className={`mt-4 max-w-lg text-sm sm:text-base leading-relaxed whitespace-pre-line ${theme.mutedTextClass}`}
        >
          {displayMessage}
        </p>

        <div
          aria-hidden="true"
          className={`mt-7 mb-4 h-px w-16 ${
            theme.isLight ? 'bg-[#991b1b]/25' : 'bg-white/20'
          }`}
        />

        <div className="space-y-0.5">
          <p className={`text-xs ${theme.mutedTextClass} opacity-85`}>
            {closingLine}
          </p>
          <p
            className={`font-display text-lg sm:text-xl font-semibold ${theme.textClass}`}
          >
            {displaySender}
          </p>
        </div>
      </div>
    </article>
  );
}
