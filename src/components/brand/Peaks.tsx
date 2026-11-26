import { useId } from 'react';

interface PeaksProps {
  className?: string;
}

/**
 * "Cimas en capas": three overlapping mountain silhouettes, lavender fading into Noche.
 * `preserveAspectRatio="none"`: the whole silhouette always fits its box (full width, never cropped at the
 * peaks or the sides); strokes use non-scaling-stroke so the stretch does not distort the outlines.
 */
export function Peaks({ className }: PeaksProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const back = `peak-back-${uid}`;
  const mid = `peak-mid-${uid}`;
  const front = `peak-front-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={`peaks${className ? ` ${className}` : ''}`}
    >
      <defs>
        <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C4A6FF" stopOpacity="0.5" />
          <stop offset="0.7" stopColor="#C4A6FF" stopOpacity="0.08" />
          <stop offset="1" stopColor="#C4A6FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={mid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8F86E8" stopOpacity="0.55" />
          <stop offset="0.65" stopColor="#5EEAD4" stopOpacity="0.1" />
          <stop offset="1" stopColor="#0A0714" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A2150" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#140E2A" stopOpacity="1" />
          <stop offset="1" stopColor="#0A0714" stopOpacity="1" />
        </linearGradient>
      </defs>
      <g data-peak-layer="back">
        <path
          d="M-20 520V318L170 176L322 292L548 96L790 280L992 150L1206 270L1346 188L1460 252V520Z"
          fill={`url(#${back})`}
          stroke={`url(#${back})`}
          strokeWidth="10"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g data-peak-layer="mid">
        <path
          d="M-20 520V372L120 262L286 360L488 196L690 346L884 230L1088 352L1262 244L1460 360V520Z"
          fill={`url(#${mid})`}
          stroke={`url(#${mid})`}
          strokeWidth="10"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g data-peak-layer="front">
        <path
          d="M-20 520V430L96 352L238 424L402 318L560 416L742 330L918 424L1090 346L1260 428L1460 338V520Z"
          fill={`url(#${front})`}
          stroke="#3A2F6E"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}
