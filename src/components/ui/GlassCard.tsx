import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

interface GlassCardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/** Translucent surface: blur + hairline border. */
export function GlassCard({ as: Tag = 'div', className, children, ...rest }: GlassCardProps) {
  return (
    <Tag className={`glass${className ? ` ${className}` : ''}`} {...rest}>
      {children}
    </Tag>
  );
}
