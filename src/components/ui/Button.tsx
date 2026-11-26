import { useRef, type AriaAttributes, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { isDesktopPointer, prefersReducedMotion } from '../../anim/motion';

interface ButtonProps extends AriaAttributes {
  href?: string;
  /** Receives the click event, so in-page anchors can `preventDefault()` and scroll themselves. */
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  variant: 'primary' | 'ghost';
  size?: 'md' | 'lg';
  /** Open `href` in a new tab. */
  external?: boolean;
  /** Native button type (ignored for links). Defaults to "button". */
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

const MAGNET_MAX = 6; // px
const MAGNET_RANGE = 0.18; // fraction of the distance to the cursor

export function Button({
  href,
  onClick,
  variant,
  size = 'md',
  external = false,
  type = 'button',
  disabled,
  className,
  children,
  ...rest // id + aria-*
}: ButtonProps) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const cls = ['btn', `btn--${variant}`, size === 'lg' ? 'btn--lg' : '', className ?? ''].filter(Boolean).join(' ');

  /** Magnetic pull toward the cursor, capped at 6 px, only for desktop + fine pointer and no reduced motion. */
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || prefersReducedMotion() || !isDesktopPointer()) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const clamp = (v: number) => Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, v));
    el.style.setProperty('--mx', `${clamp(dx * MAGNET_RANGE).toFixed(2)}px`);
    el.style.setProperty('--my', `${clamp(dy * MAGNET_RANGE).toFixed(2)}px`);
  };
  const onPointerLeave = () => {
    ref.current?.style.setProperty('--mx', '0px');
    ref.current?.style.setProperty('--my', '0px');
  };

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        className={cls}
        onClick={onClick}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={cls}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      {...rest}
    >
      {children}
    </button>
  );
}
