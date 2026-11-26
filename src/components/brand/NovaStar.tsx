import { useId } from 'react';

interface NovaStarProps {
  size?: number;
  className?: string;
  /** Slow pulse + soft aqua glow (3 s). */
  glow?: boolean;
  /** Flat currentColor fill instead of the brand gradient (cheap; used by Sparkles). */
  solid?: boolean;
}

/** The loose 4-point Nova star (graphic element, not the logo). Decorative. */
export function NovaStar({ size = 16, className, glow = false, solid = false }: NovaStarProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gid = `nova-${uid}`;
  const cls = ['nova', glow ? 'nova--glow' : '', className ?? ''].filter(Boolean).join(' ');

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={cls}
    >
      {!solid && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5EEAD4" />
            <stop offset="1" stopColor="#C4A6FF" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M12 0C12.6 6.6 17.4 11.4 24 12C17.4 12.6 12.6 17.4 12 24C11.4 17.4 6.6 12.6 0 12C6.6 11.4 11.4 6.6 12 0Z"
        fill={solid ? 'currentColor' : `url(#${gid})`}
      />
    </svg>
  );
}
