import type { CSSProperties } from 'react';
import { NovaStar } from './NovaStar';

interface SparklesProps {
  count: number;
  className?: string;
}

const frac = (n: number) => n - Math.floor(n);

/** Small twinkling Nova stars. Positions come from the index (low-discrepancy), never Math.random. */
export function Sparkles({ count, className }: SparklesProps) {
  return (
    <div className={`sparkles${className ? ` ${className}` : ''}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const left = frac(0.5 + i * 0.7548776662) * 96 + 2;
        const top = frac(0.5 + i * 0.5698402909) * 92 + 2;
        const size = 6 + ((i * 5) % 9);
        return (
          <span
            key={i}
            className="sparkle"
            style={
              {
                left: `${left.toFixed(2)}%`,
                top: `${top.toFixed(2)}%`,
                '--twinkle-dur': `${(3 + (i % 4) * 0.9).toFixed(1)}s`,
                '--twinkle-delay': `${((i * 0.73) % 4).toFixed(2)}s`,
              } as CSSProperties
            }
          >
            <NovaStar size={size} solid />
          </span>
        );
      })}
    </div>
  );
}
