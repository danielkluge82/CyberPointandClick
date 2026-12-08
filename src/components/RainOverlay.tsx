import React, { useMemo } from 'react';

interface RainOverlayProps {
  isRaining: boolean;
  variant: 'downtown' | 'hafen';
}

interface RainDrop {
  id: number;
  x: number;
  length: number;
  dx: number;
  dur: number;
  delay: number;
  opacity: number;
  stroke: string;
  width: number;
}

interface GroundSplash {
  id: number;
  x: number;
  y: number;
  rx: number;
  ry: number;
  dur: number;
  delay: number;
  stroke: string;
}

// Deterministic pseudo-random generator so SSR & re-renders stay 100% consistent
function seeded(index: number, offset: number): number {
  const val = Math.sin(index * 127.1 + offset * 311.7) * 43758.5453;
  return val - Math.floor(val);
}

const DOWNTOWN_SPLASH_POINTS: Array<{ x: number; y: number; color: string }> = [
  { x: 145, y: 718, color: '#ff3da5' },
  { x: 240, y: 735, color: '#00f2ff' },
  { x: 350, y: 690, color: '#00f2ff' },
  { x: 430, y: 585, color: '#ff8a33' },
  { x: 475, y: 745, color: '#00f2ff' },
  { x: 525, y: 640, color: '#00f2ff' },
  { x: 590, y: 710, color: '#00f2ff' },
  { x: 635, y: 550, color: '#7ceeff' },
  { x: 695, y: 665, color: '#00f2ff' },
  { x: 755, y: 530, color: '#00f2ff' },
  { x: 815, y: 605, color: '#ff3da5' },
  { x: 880, y: 470, color: '#00f2ff' },
  { x: 325, y: 545, color: '#ff8a33' },
  { x: 615, y: 615, color: '#7ceeff' },
];

const HARBOR_SPLASH_POINTS: Array<{ x: number; y: number; color: string }> = [
  { x: 575, y: 448, color: '#00f2ff' },
  { x: 645, y: 452, color: '#00f2ff' },
  { x: 715, y: 438, color: '#00f2ff' },
  { x: 775, y: 472, color: '#00f2ff' },
  { x: 835, y: 446, color: '#7ceeff' },
  { x: 895, y: 462, color: '#ff3da5' },
  { x: 965, y: 446, color: '#ff3da5' },
  { x: 1045, y: 438, color: '#00f2ff' },
  { x: 910, y: 492, color: '#00f2ff' },
  { x: 740, y: 495, color: '#7ceeff' },
];

export const RainOverlay: React.FC<RainOverlayProps> = ({ isRaining, variant }) => {
  const width = variant === 'hafen' ? 1200 : 1000;
  const height = variant === 'hafen' ? 675 : 850;

  const drops = useMemo<RainDrop[]>(() => {
    const count = variant === 'hafen' ? 58 : 54;
    return Array.from({ length: count }, (_, i) => {
      const r1 = seeded(i, 1);
      const r2 = seeded(i, 2);
      const r3 = seeded(i, 3);
      const r4 = seeded(i, 4);
      const r5 = seeded(i, 5);

      const x = -40 + r1 * (width + 180);
      const length = 24 + r2 * 26;
      const dx = -(length * 0.17);
      const dur = 0.78 + r3 * 0.55;
      const delay = -(r4 * dur * 1.4);
      const opacity = 0.22 + r5 * 0.34;
      const widthPx = r2 > 0.72 ? 1.45 : 1.0;

      let stroke = '#8cf2ff';
      if (r5 > 0.87) {
        stroke = '#ff4da6';
      } else if (r5 < 0.1) {
        stroke = '#ff9a3c';
      }

      return { id: i, x, length, dx, dur, delay, opacity, stroke, width: widthPx };
    });
  }, [variant, width]);

  const splashes = useMemo<GroundSplash[]>(() => {
    const pts = variant === 'hafen' ? HARBOR_SPLASH_POINTS : DOWNTOWN_SPLASH_POINTS;
    return pts.map((pt, i) => ({
      id: i,
      x: pt.x,
      y: pt.y,
      rx: variant === 'hafen' ? 7 + seeded(i, 7) * 4 : 8 + seeded(i, 7) * 5,
      ry: variant === 'hafen' ? 2.4 + seeded(i, 8) * 1.4 : 3 + seeded(i, 8) * 1.8,
      dur: 1.15 + seeded(i, 9) * 0.8,
      delay: -(seeded(i, 10) * 1.8),
      stroke: pt.color,
    }));
  }, [variant]);

  const fallDistanceY = height + 140;
  const fallDistanceX = -Math.round(fallDistanceY * 0.17);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-[22] overflow-hidden select-none"
      style={{
        opacity: isRaining ? 1 : 0,
        transition: 'opacity 1500ms ease',
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full block"
      >
        <defs>
          <style>{`
            @keyframes br-rain-fall-${variant} {
              0% {
                transform: translate3d(0px, -90px, 0);
                opacity: 0;
              }
              10% {
                opacity: var(--br-drop-op, 0.42);
              }
              88% {
                opacity: var(--br-drop-op, 0.42);
              }
              100% {
                transform: translate3d(${fallDistanceX}px, ${fallDistanceY}px, 0);
                opacity: 0;
              }
            }
            @keyframes br-splash-pulse {
              0% {
                transform: scale(0.25);
                opacity: 0.68;
              }
              75% {
                transform: scale(1.25);
                opacity: 0.15;
              }
              100% {
                transform: scale(1.45);
                opacity: 0;
              }
            }
          `}</style>
          <radialGradient id={`br-wet-cyan-${variant}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#00f2ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`br-wet-pink-${variant}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff0077" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ff0077" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`br-wet-amber-${variant}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff7b00" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle wet-asphalt neon reflections */}
        {variant === 'downtown' ? (
          <g>
            <ellipse cx="175" cy="706" rx="165" ry="40" fill={`url(#br-wet-pink-${variant})`} />
            <ellipse cx="555" cy="615" rx="230" ry="68" fill={`url(#br-wet-cyan-${variant})`} />
            <ellipse cx="388" cy="522" rx="95" ry="26" fill={`url(#br-wet-amber-${variant})`} />
          </g>
        ) : (
          <g>
            <ellipse cx="775" cy="466" rx="285" ry="38" fill={`url(#br-wet-cyan-${variant})`} />
            <ellipse cx="964" cy="442" rx="92" ry="22" fill={`url(#br-wet-pink-${variant})`} />
          </g>
        )}

        {/* Isometric ground raindrop splashes */}
        <g>
          {splashes.map((splash) => (
            <g key={splash.id} transform={`translate(${splash.x}, ${splash.y})`}>
              <ellipse
                cx="0"
                cy="0"
                rx={splash.rx}
                ry={splash.ry}
                fill="none"
                stroke={splash.stroke}
                strokeWidth="1.1"
                style={{
                  animation: `br-splash-pulse ${splash.dur}s ease-out ${splash.delay}s infinite`,
                  animationPlayState: isRaining ? 'running' : 'paused',
                }}
              />
            </g>
          ))}
        </g>

        {/* Diagonal Blade Runner neon rain streaks */}
        <g strokeLinecap="round">
          {drops.map((drop) => (
            <g key={drop.id} transform={`translate(${drop.x}, 0)`}>
              <line
                x1="0"
                y1="0"
                x2={drop.dx}
                y2={drop.length}
                stroke={drop.stroke}
                strokeWidth={drop.width}
                style={
                  {
                    '--br-drop-op': drop.opacity,
                    animation: `br-rain-fall-${variant} ${drop.dur}s linear ${drop.delay}s infinite`,
                    animationPlayState: isRaining ? 'running' : 'paused',
                  } as React.CSSProperties
                }
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};
