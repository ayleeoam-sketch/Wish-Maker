import { useState } from 'react';
import { WishOrnamentId } from '../types/wish';

export function SparkleField() {
  const sparkles = [
    { top: '12%', left: '7%', size: 10, delay: '0s', duration: '3.2s' },
    { top: '22%', left: '89%', size: 13, delay: '0.7s', duration: '3.8s' },
    { top: '42%', left: '15%', size: 8, delay: '1.4s', duration: '2.9s' },
    { top: '65%', left: '92%', size: 11, delay: '0.3s', duration: '3.6s' },
    { top: '78%', left: '11%', size: 9, delay: '1.8s', duration: '3.1s' },
    { top: '30%', left: '76%', size: 9, delay: '1.1s', duration: '4.1s' },
    { top: '54%', left: '52%', size: 8, delay: '0.5s', duration: '3.5s' },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {sparkles.map((sp, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={sp.size}
          height={sp.size}
          className="absolute animate-sparkle text-[#fde68a]"
          style={
            {
              top: sp.top,
              left: sp.left,
              '--sparkle-delay': sp.delay,
              '--sparkle-duration': sp.duration,
            } as React.CSSProperties
          }
        >
          <path
            fill="currentColor"
            d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5Z"
          />
        </svg>
      ))}
    </div>
  );
}

export function SwingingBells({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 72"
      className={`animate-bell-swing ${className}`}
      aria-hidden="true"
    >
      <g transform="rotate(-14 48 16)">
        <path
          d="M28 22 C28 14, 42 14, 42 22 L46 46 L24 46 Z"
          fill="#f5c451"
          stroke="#b45309"
          strokeWidth="1.5"
        />
        <circle cx="35" cy="49" r="3.5" fill="#d97706" />
      </g>
      <g transform="rotate(14 48 16)">
        <path
          d="M54 22 C54 14, 68 14, 68 22 L72 46 L50 46 Z"
          fill="#fde047"
          stroke="#b45309"
          strokeWidth="1.5"
        />
        <circle cx="61" cy="49" r="3.5" fill="#d97706" />
      </g>
      <path d="M36 16 Q48 6 60 16 Q48 22 36 16 Z" fill="#15803d" />
      <path
        d="M48 16 L36 10 Q33 16 38 20 Z M48 16 L60 10 Q63 16 58 20 Z"
        fill="#dc2626"
      />
      <circle cx="48" cy="16" r="3.8" fill="#b91c1c" />
    </svg>
  );
}

export function SwayingStocking({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`animate-stocking-sway ${className}`}
      aria-hidden="true"
    >
      <path
        d="M17 10 H31 V26 C31 32 36 33 36 38 C36 42 30 43 24 42 C18 41 15 37 16 31 L17 10 Z"
        fill="#b91c1c"
        stroke="#f5c451"
        strokeWidth="1.4"
      />
      <rect x="14" y="6" width="20" height="7" rx="3" fill="#faf7f2" />
      <circle cx="23" cy="22" r="2" fill="#f5c451" />
      <circle cx="26" cy="29" r="2" fill="#fde047" />
    </svg>
  );
}

export function ChampagneToast({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {/* Bubbling sparkles */}
      <circle
        cx="24"
        cy="10"
        r="2"
        fill="#fde047"
        className="animate-bubble-rise"
      />
      <circle
        cx="19"
        cy="14"
        r="1.5"
        fill="#faf7f2"
        className="animate-bubble-rise"
        style={{ animationDelay: '0.6s' }}
      />
      <circle
        cx="29"
        cy="13"
        r="1.7"
        fill="#f5c451"
        className="animate-bubble-rise"
        style={{ animationDelay: '1.1s' }}
      />
      {/* Left flute */}
      <g transform="rotate(-14 20 28)">
        <path
          d="M15 12 H23 L21 26 C20.5 29 17.5 29 17 26 Z"
          fill="#fde68a"
          fillOpacity="0.85"
          stroke="#f5c451"
          strokeWidth="1.3"
        />
        <line x1="19" y1="28" x2="19" y2="40" stroke="#f5c451" strokeWidth="1.6" />
        <line x1="14" y1="40" x2="24" y2="40" stroke="#f5c451" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Right flute */}
      <g transform="rotate(14 28 28)">
        <path
          d="M25 12 H33 L31 26 C30.5 29 27.5 29 27 26 Z"
          fill="#fde047"
          fillOpacity="0.85"
          stroke="#f5c451"
          strokeWidth="1.3"
        />
        <line x1="29" y1="28" x2="29" y2="40" stroke="#f5c451" strokeWidth="1.6" />
        <line x1="24" y1="40" x2="34" y2="40" stroke="#f5c451" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function WavingSanta({
  onWaveCheer,
  className = '',
}: {
  onWaveCheer?: () => void;
  className?: string;
}) {
  const [cheering, setCheering] = useState(false);

  const handleTap = () => {
    setCheering(true);
    onWaveCheer?.();
    window.setTimeout(() => setCheering(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label="Wave back at Santa Claus"
      title="Tap Santa for Christmas & New Year cheer"
      className={`group relative inline-flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] rounded-2xl cursor-pointer transition-transform duration-200 hover:scale-105 ${className}`}
    >
      {cheering && (
        <span className="absolute -top-6 px-2.5 py-0.5 rounded-full bg-[#faf7f2] text-[#991b1b] text-xs font-semibold shadow-md animate-fade-up whitespace-nowrap">
          Ho Ho Ho! Happy Holidays & 2027!
        </span>
      )}
      <svg
        viewBox="0 0 160 175"
        className="w-32 h-36 sm:w-36 sm:h-40 drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]"
        aria-hidden="true"
      >
        <g className="animate-santa-wave">
          <path
            d="M108 98 Q132 76 136 56"
            fill="none"
            stroke="#b91c1c"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <circle cx="136" cy="54" r="9" fill="#faf7f2" />
          <circle cx="138" cy="48" r="7.5" fill="#dc2626" />
        </g>

        <path
          d="M52 98 Q34 114 38 130"
          fill="none"
          stroke="#b91c1c"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <circle cx="38" cy="131" r="8" fill="#1f2937" />

        <path
          d="M44 86 Q80 76 116 86 L124 148 Q80 158 36 148 Z"
          fill="#b91c1c"
        />
        <rect x="34" y="142" width="92" height="12" rx="6" fill="#faf7f2" />
        <rect x="74" y="84" width="12" height="62" rx="5" fill="#faf7f2" />

        <rect x="40" y="116" width="80" height="11" rx="3" fill="#111827" />
        <rect
          x="70"
          y="113"
          width="20"
          height="17"
          rx="3"
          fill="none"
          stroke="#f5c451"
          strokeWidth="3.2"
        />

        <circle cx="80" cy="60" r="24" fill="#fed7aa" />
        <circle cx="67" cy="63" r="4" fill="#fb7185" opacity="0.55" />
        <circle cx="93" cy="63" r="4" fill="#fb7185" opacity="0.55" />
        <circle cx="71" cy="56" r="2.4" fill="#1f2937" />
        <circle cx="89" cy="56" r="2.4" fill="#1f2937" />

        <path
          d="M54 62 Q54 96 80 100 Q106 96 106 62 Q94 70 80 68 Q66 70 54 62 Z"
          fill="#faf7f2"
        />
        <path
          d="M64 67 Q72 62 80 67 Q88 62 96 67 Q88 73 80 69 Q72 73 64 67 Z"
          fill="#ffffff"
        />
        <circle cx="80" cy="61" r="4" fill="#f87171" />

        <path d="M54 46 Q80 12 114 34 L106 50 Q80 42 54 46 Z" fill="#b91c1c" />
        <rect x="52" y="40" width="56" height="11" rx="5.5" fill="#faf7f2" />
        <circle cx="116" cy="34" r="7" fill="#faf7f2" />
      </svg>
    </button>
  );
}

export function AnimatedGiftBox({
  isOpened,
  onOpen,
  recipientName,
}: {
  isOpened: boolean;
  onOpen: () => void;
  recipientName: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open holiday wish gift for ${recipientName}`}
      className="group relative flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] rounded-3xl p-4 cursor-pointer"
    >
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full bg-[#f5c451]/20 blur-2xl group-hover:bg-[#f5c451]/35 transition-colors duration-300"
      />
      <svg
        viewBox="0 0 220 210"
        className="relative w-48 h-48 sm:w-56 sm:h-56 drop-shadow-[0_18px_36px_rgba(0,0,0,0.5)]"
        aria-hidden="true"
      >
        <rect
          x="40"
          y="88"
          width="140"
          height="102"
          rx="10"
          fill="#991b1b"
          stroke="#f5c451"
          strokeWidth="2"
        />
        <rect x="98" y="88" width="24" height="102" fill="#f5c451" />
        <rect
          x="40"
          y="128"
          width="140"
          height="18"
          fill="#f5c451"
          opacity="0.92"
        />

        <g
          className={`transition-all duration-700 ease-out ${
            isOpened
              ? '-translate-y-12 -rotate-12 opacity-0'
              : 'animate-gift-bounce group-hover:-translate-y-2'
          }`}
          style={{ transformOrigin: '40px 88px' }}
        >
          <rect
            x="32"
            y="62"
            width="156"
            height="30"
            rx="7"
            fill="#b91c1c"
            stroke="#f5c451"
            strokeWidth="2"
          />
          <rect x="98" y="62" width="24" height="30" fill="#fde047" />
          <path
            d="M110 62 C86 30, 56 44, 80 62 Z"
            fill="#f5c451"
            stroke="#b45309"
            strokeWidth="1.5"
          />
          <path
            d="M110 62 C134 30, 164 44, 140 62 Z"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="1.5"
          />
          <circle cx="110" cy="60" r="8" fill="#d97706" />
        </g>
      </svg>
    </button>
  );
}

export function FestiveOrnamentBadge({
  ornament,
  className = 'w-11 h-11',
}: {
  ornament: WishOrnamentId;
  className?: string;
}) {
  switch (ornament) {
    case 'fireworks':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <g className="animate-star-pulse">
            <circle cx="24" cy="24" r="3.5" fill="#fde047" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 24 24)`}>
                <line
                  x1="24"
                  y1="18"
                  x2="24"
                  y2="8"
                  stroke="#f5c451"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="24" cy="5.5" r="2" fill="#fb7185" />
              </g>
            ))}
          </g>
        </svg>
      );
    case 'champagne':
      return <ChampagneToast className={className} />;
    case 'star2027':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M24 3 L29 17 L44 18 L32 27 L36 42 L24 33 L12 42 L16 27 L4 18 L19 17 Z"
            fill="#f5c451"
            stroke="#fef3c7"
            strokeWidth="1.2"
            className="animate-star-pulse"
          />
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#1f1612"
          >
            2027
          </text>
        </svg>
      );
    case 'stocking':
      return <SwayingStocking className={className} />;
    case 'santa':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="21" fill="#991b1b" opacity="0.2" />
          <circle cx="24" cy="26" r="11" fill="#fed7aa" />
          <path d="M13 27 Q13 40 24 41 Q35 40 35 27 Z" fill="#faf7f2" />
          <path d="M12 20 Q24 6 38 16 L35 22 Q24 18 12 20 Z" fill="#dc2626" />
          <rect x="11" y="18" width="26" height="5" rx="2.5" fill="#faf7f2" />
          <circle cx="38" cy="16" r="3" fill="#faf7f2" />
        </svg>
      );
    case 'bells':
      return <SwingingBells className={className} />;
    case 'wreath':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle
            cx="24"
            cy="25"
            r="14"
            fill="none"
            stroke="#15803d"
            strokeWidth="8"
          />
          <circle
            cx="24"
            cy="25"
            r="14"
            fill="none"
            stroke="#22c55e"
            strokeWidth="2.5"
            strokeDasharray="4 5"
          />
          <circle cx="15" cy="20" r="2" fill="#ef4444" />
          <circle cx="33" cy="22" r="2" fill="#ef4444" />
          <circle cx="24" cy="39" r="2" fill="#f5c451" />
          <path d="M24 11 L17 7 L19 13 Z M24 11 L31 7 L29 13 Z" fill="#dc2626" />
          <circle cx="24" cy="11" r="2.5" fill="#b91c1c" />
        </svg>
      );
    case 'gift':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="10" y="19" width="28" height="21" rx="3" fill="#b91c1c" />
          <rect x="8" y="14" width="32" height="6" rx="2" fill="#dc2626" />
          <rect x="21" y="14" width="6" height="26" fill="#f5c451" />
          <path d="M24 14 C17 6, 12 11, 18 14 Z" fill="#fde047" />
          <path d="M24 14 C31 6, 36 11, 30 14 Z" fill="#f5c451" />
        </svg>
      );
    case 'tree':
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="21" y="36" width="6" height="7" rx="1" fill="#7c4722" />
          <path d="M24 19 L11 37 L37 37 Z" fill="#14532d" />
          <path d="M24 12 L14 27 L34 27 Z" fill="#166534" />
          <path
            d="M24 4 L25.6 8.2 L30 8.5 L26.6 11.2 L27.6 15.5 L24 13 L20.4 15.5 L21.4 11.2 L18 8.5 L22.4 8.2 Z"
            fill="#f5c451"
          />
          <circle cx="20" cy="24" r="1.8" fill="#ef4444" />
          <circle cx="28" cy="25" r="1.8" fill="#f5c451" />
          <circle cx="18" cy="33" r="1.8" fill="#38bdf8" />
          <circle cx="29" cy="32" r="1.8" fill="#ef4444" />
        </svg>
      );
  }
}
