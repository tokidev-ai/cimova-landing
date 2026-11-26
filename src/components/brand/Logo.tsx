import { useId } from 'react';
import { ISOTYPE_SHAPES, LOGO_GRADIENTS, LOGO_VIEWBOX, WORDMARK_PATHS } from './logoPaths';

interface LogoProps {
  variant?: 'horizontal' | 'isotype';
  className?: string;
}

/**
 * The Cimova logo, inline. Never animated by parts, rotated, recolored or distorted:
 * the only effect allowed is the soft glow applied from CSS (.logo:hover).
 */
export function Logo({ variant = 'horizontal', className }: LogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gid = (key: string) => `cv-${key}-${uid}`;
  const fill = (key: string) => (key === 'currentColor' ? key : `url(#${gid(key)})`);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={LOGO_VIEWBOX[variant]}
      role="img"
      aria-label="Cimova"
      className={`logo logo--${variant}${className ? ` ${className}` : ''}`}
    >
      <defs>
        {LOGO_GRADIENTS.map((g) => (
          <linearGradient key={g.key} id={gid(g.key)} {...g.attrs}>
            {g.stops.map((s) => (
              <stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {ISOTYPE_SHAPES.map((s) => (
        <path key={s.d} d={s.d} transform={s.transform} fill={fill(s.fill)} />
      ))}
      {variant === 'horizontal' && (
        <g fill="currentColor">
          {WORDMARK_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
    </svg>
  );
}
