import type { CSSProperties } from 'react';

type HaloVariant = 'hero' | 'section' | 'cta';

interface Spot {
  tone: 'aqua' | 'lav';
  left: string;
  top: string;
  size: string;
  dur: number;
  dx: string;
  dy: string;
}

const SPOTS: Record<HaloVariant, Spot[]> = {
  hero: [
    { tone: 'lav', left: '62%', top: '-12%', size: '46rem', dur: 52, dx: '-6%', dy: '8%' },
    { tone: 'aqua', left: '-10%', top: '8%', size: '38rem', dur: 44, dx: '8%', dy: '10%' },
    { tone: 'aqua', left: '70%', top: '48%', size: '28rem', dur: 58, dx: '-8%', dy: '-6%' },
  ],
  section: [
    { tone: 'lav', left: '-8%', top: '10%', size: '32rem', dur: 48, dx: '6%', dy: '8%' },
    { tone: 'aqua', left: '68%', top: '40%', size: '30rem', dur: 56, dx: '-6%', dy: '-8%' },
  ],
  cta: [
    { tone: 'lav', left: '18%', top: '8%', size: '40rem', dur: 50, dx: '8%', dy: '6%' },
    { tone: 'aqua', left: '52%', top: '24%', size: '36rem', dur: 42, dx: '-8%', dy: '8%' },
  ],
};

interface HalosProps {
  variant: HaloVariant;
}

/** Soft aqua/violet light spots that drift slowly behind content. Decorative. */
export function Halos({ variant }: HalosProps) {
  return (
    <div className="halos" aria-hidden="true">
      {SPOTS[variant].map((s, i) => (
        <span
          key={i}
          data-halo={s.tone}
          className={`halo halo--${s.tone}`}
          style={
            {
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              '--drift-dur': `${s.dur}s`,
              '--drift-x': s.dx,
              '--drift-y': s.dy,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
