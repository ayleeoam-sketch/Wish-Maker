export function FlyingSantaSleigh({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full overflow-hidden h-14 ${className}`}
    >
      <div className="animate-sleigh-glide absolute top-1 left-0 flex items-center gap-1">
        <svg
          viewBox="0 0 260 56"
          className="w-52 sm:w-64 h-12 drop-shadow-[0_0_12px_rgba(245,196,81,0.45)]"
        >
          {/* Stardust trail */}
          <circle cx="14" cy="34" r="1.8" fill="#fde68a" opacity="0.5" />
          <circle cx="28" cy="38" r="2.2" fill="#f5c451" opacity="0.7" />
          <circle cx="44" cy="32" r="1.5" fill="#fef3c7" opacity="0.8" />
          <circle cx="58" cy="37" r="2.4" fill="#fde047" opacity="0.9" />

          {/* Sleigh */}
          <path
            d="M66 38 Q92 44 114 36 L110 24 L94 24 Q90 31 74 31 L70 22 L64 24 Z"
            fill="#dc2626"
            stroke="#f5c451"
            strokeWidth="1.2"
          />
          {/* Sleigh runners */}
          <path
            d="M62 43 Q88 47 118 42 Q124 40 122 36"
            fill="none"
            stroke="#f5c451"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Santa silhouette in sleigh */}
          <circle cx="84" cy="21" r="5" fill="#faf7f2" />
          <path d="M77 29 Q84 21 91 29 Z" fill="#b91c1c" />
          <path d="M80 17 L85 10 L90 17 Z" fill="#dc2626" />
          <circle cx="85" cy="10" r="1.8" fill="#faf7f2" />

          {/* Reins */}
          <path
            d="M110 27 Q145 31 206 25"
            fill="none"
            stroke="#f5c451"
            strokeWidth="1"
            opacity="0.85"
          />

          {/* Reindeer 1 */}
          <g transform="translate(148, 12)">
            <ellipse cx="14" cy="17" rx="9" ry="5" fill="#d97706" />
            <path d="M20 14 L25 7 L29 9 L24 16 Z" fill="#b45309" />
            <path d="M25 7 L23 2 M25 7 L28 2" stroke="#fde68a" strokeWidth="1.2" />
            <path d="M8 21 L4 29 M18 21 L23 28" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Lead Reindeer (Rudolph) */}
          <g transform="translate(194, 8)">
            <ellipse cx="14" cy="17" rx="9.5" ry="5" fill="#d97706" />
            <path d="M20 14 L26 6 L30 9 L24 16 Z" fill="#b45309" />
            <path d="M26 6 L24 1 M26 6 L30 1" stroke="#fde68a" strokeWidth="1.2" />
            <circle cx="31" cy="8.5" r="2" fill="#ef4444" />
            <path d="M8 21 L3 29 M19 21 L25 28" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}
