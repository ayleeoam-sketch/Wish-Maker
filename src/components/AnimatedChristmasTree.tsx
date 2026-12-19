import { useState } from 'react';

interface AnimatedChristmasTreeProps {
  className?: string;
  onSparkle?: () => void;
}

export function AnimatedChristmasTree({
  className = '',
  onSparkle,
}: AnimatedChristmasTreeProps) {
  const [shimmerBoost, setShimmerBoost] = useState(false);

  const handleClick = () => {
    setShimmerBoost(true);
    onSparkle?.();
    window.setTimeout(() => setShimmerBoost(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Sparkle the animated Christmas tree"
      title="Click to make the Christmas tree twinkle"
      className={`group relative inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c451] rounded-2xl transition-transform duration-300 hover:scale-[1.03] active:scale-[0.99] cursor-pointer ${className}`}
    >
      {/* Ambient aura behind tree */}
      <div
        aria-hidden="true"
        className={`absolute inset-4 rounded-full blur-2xl transition-opacity duration-500 ${
          shimmerBoost
            ? 'bg-[#f5c451]/35 opacity-100'
            : 'bg-[#f5c451]/15 opacity-75 group-hover:opacity-95'
        }`}
      />

      <svg
        viewBox="0 0 240 290"
        className="relative w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="treeTierGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b5e3a" />
            <stop offset="100%" stopColor="#0b2e1d" />
          </linearGradient>
          <linearGradient id="starGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f5c451" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5c3419" />
            <stop offset="50%" stopColor="#7c4722" />
            <stop offset="100%" stopColor="#43230f" />
          </linearGradient>
        </defs>

        {/* Snow mound base */}
        <ellipse cx="120" cy="272" rx="74" ry="12" fill="#e2e8f0" opacity="0.22" />
        <ellipse cx="120" cy="270" rx="58" ry="8" fill="#faf7f2" opacity="0.85" />

        {/* Tree trunk */}
        <rect x="106" y="226" width="28" height="40" rx="4" fill="url(#trunkGrad)" />

        {/* Bottom evergreen tier */}
        <path
          d="M120 112 L38 232 Q120 246 202 232 Z"
          fill="url(#treeTierGrad)"
          stroke="#27794d"
          strokeWidth="1.5"
        />
        {/* Snow highlights on bottom tier */}
        <path
          d="M46 226 Q72 233 94 228 M146 228 Q170 233 194 226"
          fill="none"
          stroke="#f8fafc"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Middle evergreen tier */}
        <path
          d="M120 68 L54 176 Q120 190 186 176 Z"
          fill="url(#treeTierGrad)"
          stroke="#2c8757"
          strokeWidth="1.5"
        />
        <path
          d="M62 171 Q86 177 104 173 M138 173 Q158 177 178 171"
          fill="none"
          stroke="#f8fafc"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Top evergreen tier */}
        <path
          d="M120 34 L72 122 Q120 134 168 122 Z"
          fill="url(#treeTierGrad)"
          stroke="#329963"
          strokeWidth="1.5"
        />

        {/* Golden garland ribbons */}
        <path
          d="M84 106 Q120 124 156 106"
          fill="none"
          stroke="#f5c451"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          opacity="0.85"
        />
        <path
          d="M68 158 Q120 180 172 158"
          fill="none"
          stroke="#f5c451"
          strokeWidth="2.8"
          strokeDasharray="5 4"
          opacity="0.85"
        />
        <path
          d="M52 212 Q120 236 188 212"
          fill="none"
          stroke="#f5c451"
          strokeWidth="3"
          strokeDasharray="5 5"
          opacity="0.85"
        />

        {/* Ornaments */}
        <circle cx="105" cy="96" r="5.5" fill="#dc2626" stroke="#fef2f2" strokeWidth="0.8" />
        <circle cx="136" cy="108" r="5" fill="#facc15" stroke="#fefce8" strokeWidth="0.8" />
        <circle cx="88" cy="146" r="6" fill="#facc15" stroke="#fefce8" strokeWidth="0.8" />
        <circle cx="122" cy="152" r="6.5" fill="#dc2626" stroke="#fef2f2" strokeWidth="0.8" />
        <circle cx="152" cy="148" r="5.5" fill="#38bdf8" stroke="#f0f9ff" strokeWidth="0.8" />
        <circle cx="72" cy="202" r="6.5" fill="#dc2626" stroke="#fef2f2" strokeWidth="0.8" />
        <circle cx="104" cy="210" r="6" fill="#38bdf8" stroke="#f0f9ff" strokeWidth="0.8" />
        <circle cx="138" cy="208" r="6.5" fill="#facc15" stroke="#fefce8" strokeWidth="0.8" />
        <circle cx="168" cy="200" r="6" fill="#dc2626" stroke="#fef2f2" strokeWidth="0.8" />

        {/* Twinkling fairy lights */}
        {[
          { cx: 120, cy: 74, c: '#fef08a', d: '0s' },
          { cx: 96, cy: 114, c: '#fca5a5', d: '0.4s' },
          { cx: 142, cy: 124, c: '#86efac', d: '0.8s' },
          { cx: 108, cy: 168, c: '#fef08a', d: '1.1s' },
          { cx: 146, cy: 170, c: '#93c5fd', d: '0.2s' },
          { cx: 88, cy: 222, c: '#fef08a', d: '0.6s' },
          { cx: 152, cy: 220, c: '#fca5a5', d: '1.3s' },
        ].map((light, idx) => (
          <circle
            key={idx}
            cx={light.cx}
            cy={light.cy}
            r={shimmerBoost ? 4.2 : 3}
            fill={light.c}
            className="animate-twinkle"
            style={
              {
                '--twinkle-delay': light.d,
                '--twinkle-duration': shimmerBoost ? '0.6s' : '1.9s',
              } as React.CSSProperties
            }
          />
        ))}

        {/* Radiant Star of Bethlehem */}
        <g className="animate-star-pulse">
          <circle cx="120" cy="24" r="14" fill="#f5c451" opacity="0.28" />
          <path
            d="M120 6 L124.8 18.2 L138 19 L127.6 27.2 L131 40 L120 32.6 L109 40 L112.4 27.2 L102 19 L115.2 18.2 Z"
            fill="url(#starGoldGrad)"
            stroke="#fef9c3"
            strokeWidth="1"
          />
        </g>

        {/* Surrounding floating sparkles */}
        {[
          { x: 42, y: 84, d: '0.2s' },
          { x: 196, y: 92, d: '0.9s' },
          { x: 30, y: 174, d: '1.4s' },
          { x: 208, y: 168, d: '0.5s' },
        ].map((sp, i) => (
          <path
            key={i}
            d={`M${sp.x} ${sp.y - 6} L${sp.x + 1.8} ${sp.y - 1.8} L${sp.x + 6} ${sp.y} L${sp.x + 1.8} ${sp.y + 1.8} L${sp.x} ${sp.y + 6} L${sp.x - 1.8} ${sp.y + 1.8} L${sp.x - 6} ${sp.y} L${sp.x - 1.8} ${sp.y - 1.8} Z`}
            fill="#fde68a"
            className="animate-sparkle"
            style={
              {
                '--sparkle-delay': sp.d,
                '--sparkle-duration': '2.8s',
              } as React.CSSProperties
            }
          />
        ))}
      </svg>
    </button>
  );
}
