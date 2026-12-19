import { useState } from 'react';

interface BulbSpec {
  color: string;
  glow: string;
  label: string;
}

const BULB_PALETTE: BulbSpec[] = [
  { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.85)', label: 'Crimson' },
  { color: '#22c55e', glow: 'rgba(34, 197, 94, 0.85)', label: 'Evergreen' },
  { color: '#facc15', glow: 'rgba(250, 204, 21, 0.88)', label: 'Gold' },
  { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.85)', label: 'Ice Blue' },
  { color: '#fef3c7', glow: 'rgba(254, 243, 199, 0.9)', label: 'Warm White' },
];

interface ChristmasLightsProps {
  bulbCount?: number;
  className?: string;
}

export function ChristmasLights({
  bulbCount = 18,
  className = '',
}: ChristmasLightsProps) {
  const [boostedIndex, setBoostedIndex] = useState<number | null>(null);

  const bulbs = Array.from({ length: bulbCount }, (_, i) => {
    const spec = BULB_PALETTE[i % BULB_PALETTE.length];
    const delay = `${((i % 5) * 0.42).toFixed(2)}s`;
    const duration = `${(1.8 + (i % 3) * 0.45).toFixed(2)}s`;
    const dropOffset = i % 2 === 0 ? 'translate-y-0' : 'translate-y-1.5';
    return { index: i, spec, delay, duration, dropOffset };
  });

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${className}`}
      aria-label="Interactive decorative Christmas string lights"
    >
      {/* Garland wire SVG */}
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="w-full h-5 pointer-events-none opacity-80"
        aria-hidden="true"
      >
        <path
          d="M0,4 Q75,22 150,6 T300,6 T450,6 T600,6 T750,6 T900,6 T1050,6 T1200,6"
          fill="none"
          stroke="#1e3a2f"
          strokeWidth="2.5"
        />
      </svg>

      {/* Glowing bulbs row */}
      <div className="-mt-3.5 flex items-start justify-between px-3 sm:px-6">
        {bulbs.map(({ index, spec, delay, duration, dropOffset }) => {
          const isBoosted =
            boostedIndex !== null && Math.abs(boostedIndex - index) <= 1;

          return (
            <button
              key={index}
              type="button"
              onClick={() => setBoostedIndex(index === boostedIndex ? null : index)}
              onMouseEnter={() => setBoostedIndex(index)}
              onMouseLeave={() => setBoostedIndex(null)}
              title={`${spec.label} Christmas light`}
              aria-label={`Toggle ${spec.label} light sparkle`}
              className={`group relative flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] rounded-full p-0.5 transition-transform duration-200 hover:scale-125 ${dropOffset} ${
                index > 10 ? 'hidden sm:flex' : 'flex'
              }`}
            >
              {/* Socket cap */}
              <span className="w-2 h-1.5 rounded-t-sm bg-[#1f2937] border border-white/10" />
              {/* Light bulb */}
              <span
                className="w-3 h-4 sm:w-3.5 sm:h-4.5 rounded-b-full rounded-t-md animate-twinkle transition-transform duration-200"
                style={
                  {
                    backgroundColor: spec.color,
                    boxShadow: isBoosted
                      ? `0 0 18px 5px ${spec.glow}`
                      : `0 0 10px 2px ${spec.glow}`,
                    '--twinkle-delay': delay,
                    '--twinkle-duration': duration,
                    transform: isBoosted ? 'scale(1.22)' : undefined,
                  } as React.CSSProperties
                }
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
