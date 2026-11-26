import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';

interface IconProps {
  icon: IconSvgElement;
  size?: number;
  className?: string;
}

/** Hugeicons, Stroke style. Decorative: pair with a text label for meaning. */
export function Icon({ icon, size = 24, className }: IconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={1.6}
      className={`icon${className ? ` ${className}` : ''}`}
      aria-hidden="true"
      focusable="false"
    />
  );
}
