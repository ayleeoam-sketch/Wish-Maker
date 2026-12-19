import { useEffect, useRef } from 'react';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface FireworksCanvasProps {
  ambientActive: boolean;
  burstTrigger: number;
}

const FIREWORK_COLORS = [
  '#fde047', // Champagne Gold
  '#f5c451', // Warm Gold
  '#fb7185', // Festive Rose Crimson
  '#34d399', // Emerald
  '#60a5fa', // Midnight Ice Blue
  '#faf7f2', // Silver White
];

export function FireworksCanvas({
  ambientActive,
  burstTrigger,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const activeRef = useRef(ambientActive);
  activeRef.current = ambientActive;

  const launchRocket = (width: number, height: number, customX?: number) => {
    const startX = customX ?? width * (0.14 + Math.random() * 0.72);
    const targetY = height * (0.14 + Math.random() * 0.28);
    const color =
      FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

    rocketsRef.current.push({
      x: startX,
      y: height * 0.88,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(6.5 + Math.random() * 2.5),
      targetY,
      color,
    });
  };

  useEffect(() => {
    if (burstTrigger <= 0) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const offsets = [0.22, 0.4, 0.6, 0.78];
    offsets.forEach((ratio, idx) => {
      window.setTimeout(() => {
        launchRocket(w, h, w * ratio);
      }, idx * 140);
    });
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastAmbientTime = 0;

    const explode = (rocket: Rocket) => {
      const count = width < 768 ? 28 : 42;
      const secondaryColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 4.4;
        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          color: i % 3 === 0 ? secondaryColor : rocket.color,
          size: 1.5 + Math.random() * 2,
        });
      }
    };

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (activeRef.current && now - lastAmbientTime > 2100) {
        lastAmbientTime = now;
        if (rocketsRef.current.length < 3) {
          launchRocket(width, height);
        }
      }

      // Update rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
        const r = rocketsRef.current[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.06;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const s = sparksRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
