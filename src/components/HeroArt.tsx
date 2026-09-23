import { memo, type RefObject } from 'react';
import { STAR_PATH } from '../motion';

const Grad = ({ id, a, b }: { id: string; a: string; b: string }) => (
  <linearGradient id={id} x1={0} y1={0} x2={0} y2={1}>
    <stop offset={0} stopColor={a} />
    <stop offset={1} stopColor={b} />
  </linearGradient>
);

/** Layered mountain range with the rising, orbiting star on the highest peak. */
export const HeroArt = memo(function HeroArt({ m1, m2 }: { m1: RefObject<SVGGElement | null>; m2: RefObject<SVGGElement | null> }) {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="hero-art-svg">
        <defs>
          <Grad id="cmM1" a="#2A1A58" b="#0A0714" />
          <Grad id="cmM2" a="#241650" b="#0A0714" />
          <Grad id="cmM3" a="#1C1240" b="#0A0714" />
          <linearGradient id="cmRidge" x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor="#5EEAD4" stopOpacity={0} />
            <stop offset={0.5} stopColor="#C4A6FF" />
            <stop offset={1} stopColor="#5EEAD4" stopOpacity={0} />
          </linearGradient>
        </defs>
        <g ref={m1}>
          <polygon
            points="0,560 0,250 120,200 260,235 420,150 560,215 700,170 840,120 980,200 1120,160 1280,225 1440,180 1440,560"
            fill="url(#cmM1)"
            opacity={0.8}
          />
        </g>
        <g ref={m2}>
          <polygon
            points="0,560 0,300 180,230 360,290 540,210 640,250 760,300 900,220 1080,280 1260,210 1440,280 1440,560"
            fill="url(#cmM2)"
          />
        </g>
        <polygon points="0,560 0,360 200,300 420,350 720,150 1020,350 1240,300 1440,360 1440,560" fill="url(#cmM3)" />
        <polygon points="720,150 880,560 1020,350" fill="rgba(155,107,255,.07)" />
        <polyline
          className="hero-ridge"
          points="0,360 200,300 420,350 720,150 1020,350 1240,300 1440,360"
          fill="none"
          stroke="url(#cmRidge)"
          strokeWidth={1.6}
          vectorEffect="non-scaling-stroke"
          pathLength={1}
        />
      </svg>
      <div className="hero-star">
        <div className="hero-star-glow" />
        <div className="hero-star-rise">
          <div className="hero-star-float">
            <svg viewBox="-20 -20 140 140" className="hero-star-svg">
              <defs>
                <radialGradient id="cmStarG">
                  <stop offset={0} stopColor="#FFFFFF" />
                  <stop offset={0.55} stopColor="#E9DEFF" />
                  <stop offset={1} stopColor="#8FF0E0" />
                </radialGradient>
              </defs>
              <g className="hero-orbit">
                <ellipse cx={50} cy={50} rx={66} ry={22} fill="none" stroke="rgba(94,234,212,.55)" strokeWidth={1} strokeDasharray="120 40" />
              </g>
              <path d={STAR_PATH} fill="url(#cmStarG)" className="hero-star-path" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
});
