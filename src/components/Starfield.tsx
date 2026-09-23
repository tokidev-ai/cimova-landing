import { useEffect, useRef, type RefObject } from 'react';
import { prefersReducedMotion } from '../motion';

type StarDot = { x: number; y: number; r: number; sp: number; ph: number; c: string };

/** Twinkling stars with occasional shooting stars; drifts against the pointer. */
export function Starfield({ host, pointer }: { host: RefObject<HTMLElement | null>; pointer: RefObject<{ x: number; y: number }> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current, h = host.current;
    if (!cv || !h) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    let W = 0, H = 0, dpr = 1, stars: StarDot[] = [];
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = h.clientWidth;
      H = h.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const n = Math.round((W * H) / 4200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H * 0.85,
        r: Math.random() * 1.3 + 0.2,
        sp: Math.random() * 1.5 + 0.3,
        ph: Math.random() * 6.28,
        c: Math.random() < 0.15 ? '94,234,212' : Math.random() < 0.3 ? '196,166,255' : '255,255,255',
      }));
    };
    size();
    addEventListener('resize', size);

    let raf = 0, cmx = 0, cmy = 0, next = 2500;
    let shoot: { x: number; y: number; l: number } | null = null;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (scrollY > H) return; // hero is off-screen
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      cmx += (pointer.current.x - cmx) * 0.05;
      cmy += (pointer.current.y - cmy) * 0.05;
      for (const s of stars) {
        const a = reduced ? 0.7 : 0.25 + 0.75 * Math.abs(Math.sin(t * 0.001 * s.sp + s.ph));
        ctx.fillStyle = `rgba(${s.c},${a})`;
        ctx.beginPath();
        ctx.arc(s.x - cmx * s.r * 14, s.y - cmy * s.r * 10, s.r, 0, 6.283);
        ctx.fill();
      }
      if (reduced) return;
      if (!shoot && t > next) shoot = { x: Math.random() * W * 0.7 + W * 0.2, y: Math.random() * H * 0.3, l: 0 };
      if (shoot) {
        shoot.l += 0.018;
        const k = shoot.l, len = 140;
        const x = shoot.x - k * 520, y = shoot.y + k * 260;
        const g = ctx.createLinearGradient(x, y, x + len, y - len / 2);
        g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - k)})`);
        g.addColorStop(1, 'rgba(196,166,255,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y - len / 2);
        ctx.stroke();
        if (k >= 1) {
          shoot = null;
          next = t + 3500 + Math.random() * 4000;
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', size);
    };
  }, [host, pointer]);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
