import { useEffect, useRef } from 'react';

type Flake = {
  x: number;
  y: number;
  r: number; // radius in CSS px
  speed: number; // fall speed, px per frame at 60fps
  drift: number; // horizontal sway amplitude
  phase: number; // sway phase offset
  opacity: number;
};

export type SnowfallConfig = {
  /** Number of flakes on screen. Mobile applies at or below `mobileBreakpoint` px wide. */
  flakeCount: { mobile: number; desktop: number };
  /** Fall-speed multiplier (1 = base speed). */
  speed: number;
  /** Largest flake radius in px. Smallest is fixed at 0.8px. */
  maxSize: number;
  /** Per-flake opacity is randomised within this range (0–1). */
  opacity: { min: number; max: number };
  /** Glow/shadow around each flake. */
  shadowColor: string;
  shadowBlur: number;
  mobileBreakpoint: number;
};

export const DEFAULT_SNOW_CONFIG: SnowfallConfig = {
  flakeCount: { mobile: 35, desktop: 60 },
  speed: 0.8,
  maxSize: 3.5,
  opacity: { min: 0.75, max: 1 },
  shadowColor: 'rgba(255, 255, 255, 0.9)', // white glow
  shadowBlur: 1.2,
  mobileBreakpoint: 768,
};

const MIN_SIZE = 0.8;

/**
 * Full-viewport falling snow. A single fixed <canvas> sits above the page but
 * has pointer-events:none, so every button, link and image underneath stays clickable.
 * Because it's position:fixed it covers the screen at every scroll position.
 */
export default function Snowfall(props: Partial<SnowfallConfig>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cfg: SnowfallConfig = { ...DEFAULT_SNOW_CONFIG, ...props };
  // Stable key so the effect only restarts when a setting actually changes.
  const cfgKey = JSON.stringify(cfg);

  useEffect(() => {
    // Respect users who have asked the OS to reduce motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { flakeCount, speed, maxSize, opacity, shadowColor, shadowBlur, mobileBreakpoint } =
      JSON.parse(cfgKey) as SnowfallConfig;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = performance.now();

    const makeFlake = (startAbove: boolean): Flake => {
      const r = MIN_SIZE + Math.random() * Math.max(0, maxSize - MIN_SIZE);
      return {
        x: Math.random() * width,
        y: startAbove ? -r - Math.random() * 40 : Math.random() * height,
        r,
        // Bigger flakes fall a bit faster (depth illusion), scaled by the speed setting.
        speed: (r * 0.35 + Math.random() * 0.4) * speed,
        drift: Math.random() * 0.6 + 0.2,
        phase: Math.random() * Math.PI * 2,
        opacity: opacity.min + Math.random() * (opacity.max - opacity.min),
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = width <= mobileBreakpoint ? flakeCount.mobile : flakeCount.desktop;
      if (flakes.length < target) {
        flakes.push(...Array.from({ length: target - flakes.length }, () => makeFlake(false)));
      } else {
        flakes.length = target;
      }
    };

    const tick = (now: number) => {
      // Normalise to 60fps so speed is the same on 120Hz screens; clamp after tab switches.
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.shadowColor = shadowColor;
      ctx.shadowBlur = shadowBlur;
      ctx.fillStyle = '#ffffff';

      for (const f of flakes) {
        f.phase += 0.01 * dt;
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;

        if (f.y - f.r > height) Object.assign(f, makeFlake(true));
        if (f.x > width + f.r) f.x = -f.r;
        else if (f.x < -f.r) f.x = width + f.r;

        ctx.globalAlpha = f.opacity;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(tick);
    };

    // Stop drawing while the tab is hidden to save battery.
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [cfgKey]);

  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />;
}
