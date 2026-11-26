import type { ReactNode } from 'react';
import { NovaStar } from '../brand/NovaStar';

interface KickerProps {
  children: ReactNode;
  className?: string;
}

export function Kicker({ children, className }: KickerProps) {
  return (
    <span className={`kicker${className ? ` ${className}` : ''}`}>
      <NovaStar size={14} glow />
      <span>{children}</span>
    </span>
  );
}
