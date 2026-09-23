import { STAR_PATH } from '../motion';

/** The four-point Cimova star. */
export function Star({ size = 11, fill = 'currentColor' }: { size?: number | string; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d={STAR_PATH} fill={fill} />
    </svg>
  );
}

