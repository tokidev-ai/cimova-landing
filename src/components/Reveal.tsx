import type { CSSProperties, ElementType, ReactNode, ComponentPropsWithoutRef } from 'react';
import { useReveal } from '../motion';

type Props<T extends ElementType> = {
  as?: T;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'style' | 'children'>;

/** Fades and slides its content up when it first enters the viewport. */
export function Reveal<T extends ElementType = 'div'>({ as, delay = 0, className, style, children, ...rest }: Props<T>) {
  const ref = useReveal<HTMLElement>();
  const Tag = (as ?? 'div') as ElementType;
  return (
    <Tag
      ref={ref}
      className={className ? `rv ${className}` : 'rv'}
      style={delay ? ({ ...style, '--rv-delay': `${delay}ms` } as CSSProperties) : style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
