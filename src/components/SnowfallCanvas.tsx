import { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayPhase: number;
  swaySpeed: number;
  isCrystal: boolean;
}

interface SnowfallCanvasProps {
  intensity?: 'normal' | 'gentle';
}

export function SnowfallCanvas({ intensity = 'normal' }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setCanvasSize();

    const isMobile = width < 768;
    const baseCount = isMobile ? 36 : 78;
    const flakeCount = intensity === 'gentle' ? Math.floor(baseCount * 0.65) : baseCount;

    const createFlake = (startAtTop = false): Snowflake => {
      const depth = Math.random(); // 0 = far, 1 = close
      return {
        x: Math.random() * width,
        y: startAtTop ? -12 - Math.random() * 40 : Math.random() * height,
        radius: 1.1 + depth * 3.1,
        speedY: 0.38 + depth * 1.15,
        speedX: (Math.random() - 0.5) * 0.35,
        opacity: 0.25 + depth * 0.62,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.015,
        isCrystal: depth > 0.78 && Math.random() > 0.55,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () =>
      createFlake(false)
    );

    const drawCrystal = (x: number, y: number, r: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.9})`;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < 3; i += 1) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r * 1.35, 0);
        ctx.lineTo(r * 1.35, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];

        if (!prefersReducedMotion) {
          flake.swayPhase += flake.swaySpeed;
          flake.y += flake.speedY;
          flake.x += flake.speedX + Math.sin(flake.swayPhase) * 0.38;

          if (flake.y > height + 12) {
            flakes[i] = createFlake(true);
            continue;
          }
          if (flake.x > width + 12) flake.x = -12;
          if (flake.x < -12) flake.x = width + 12;
        }

        if (flake.isCrystal) {
          drawCrystal(flake.x, flake.y, flake.radius, flake.opacity);
        } else {
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(250, 248, 245, ${flake.opacity})`;
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const handleResize = () => {
      setCanvasSize();
      if (prefersReducedMotion) {
        renderFrame();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationId) {
        window.cancelAnimationFrame(animationId);
      }
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
