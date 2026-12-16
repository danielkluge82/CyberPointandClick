import React from 'react';
import { CyberPendulum } from './CyberPendulum';

export type CafeHotspotId =
  | 'cafe-exit'
  | 'cafe-window'
  | 'cafe-datapad'
  | 'cafe-counter'
  | 'cafe-pendulum'
  | 'cafe-holo-menu'
  | 'cafe-barkeeper'
  | 'cafe-npc'
  | 'cafe-drink';

export interface CafeHotspotDef {
  id: CafeHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const CAFE_HOTSPOTS: CafeHotspotDef[] = [
  {
    id: 'cafe-exit',
    label: 'Ausgang (Zurück nach Downtown)',
    standPoint: { x: 245, y: 690 },
    faceDirection: 'left',
    markerPos: { x: 35, y: 345 },
  },
  {
    id: 'cafe-window',
    label: 'Panoramafenster (Sektor 7)',
    standPoint: { x: 335, y: 552 },
    faceDirection: 'left',
    markerPos: { x: 310, y: 315 },
  },
  {
    id: 'cafe-datapad',
    label: 'Holo-Datenpad (Tisch)',
    standPoint: { x: 248, y: 595 },
    faceDirection: 'left',
    markerPos: { x: 96, y: 523 },
  },
  {
    id: 'cafe-counter',
    label: 'Cyber-Theke & Espresso-Terminal',
    standPoint: { x: 475, y: 636 },
    faceDirection: 'right',
    markerPos: { x: 561, y: 492 },
  },
  {
    id: 'cafe-pendulum',
    label: 'Cyber-Pendel (Theke)',
    standPoint: { x: 560, y: 656 },
    faceDirection: 'right',
    markerPos: { x: 632, y: 496 },
  },
  {
    id: 'cafe-holo-menu',
    label: 'Holo-Menütafel',
    standPoint: { x: 545, y: 666 },
    faceDirection: 'right',
    markerPos: { x: 620, y: 270 },
  },
  {
    id: 'cafe-barkeeper',
    label: 'Barkeeper (Jax)',
    standPoint: { x: 540, y: 668 },
    faceDirection: 'right',
    markerPos: { x: 635, y: 404 },
  },
  {
    id: 'cafe-npc',
    label: 'Stammgast (Neon-Lounge)',
    standPoint: { x: 256, y: 696 },
    faceDirection: 'left',
    markerPos: { x: 180, y: 608 },
  },
  {
    id: 'cafe-drink',
    label: 'Neon-Drink (Grid-Tonic)',
    standPoint: { x: 252, y: 702 },
    faceDirection: 'left',
    markerPos: { x: 118, y: 644 },
  },
];

interface CafeSceneProps {
  isRaining: boolean;
  isCoffeeBrewed: boolean;
  isPendulumBoosted?: boolean;
  isCafeDrugsMode?: boolean;
  hasReadContactPad: boolean;
  showHotspots: boolean;
  hoveredHotspot: CafeHotspotId | null;
  onHotspotHover: (id: CafeHotspotId | null) => void;
  onHotspotClick: (id: CafeHotspotId) => void;
  onHotspotContextMenu: (id: CafeHotspotId) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

export const CafeScene: React.FC<CafeSceneProps> = ({
  isRaining,
  isCoffeeBrewed,
  isPendulumBoosted = false,
  isCafeDrugsMode = false,
  hasReadContactPad,
  showHotspots,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const rightNeon = isCafeDrugsMode ? '#39ff14' : '#ff00aa';
  const hotspotProps = (id: CafeHotspotId) => ({
    className: 'cursor-pointer',
    onMouseEnter: () => onHotspotHover(id),
    onMouseLeave: () => onHotspotHover(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onHotspotClick(id);
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onHotspotContextMenu(id);
    },
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 800 800"
      className="w-full h-full block select-none bg-[#06090f]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes cafe-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes cafe-steam-rise {
            0% { transform: translateY(0px); opacity: 0; }
            25% { opacity: 0.65; }
            100% { transform: translateY(-22px); opacity: 0; }
          }
          @keyframes cafe-win-rain {
            0% { transform: translate3d(0px, -60px, 0); opacity: 0; }
            15% { opacity: 0.48; }
            85% { opacity: 0.48; }
            100% { transform: translate3d(-45px, 390px, 0); opacity: 0; }
          }
          @keyframes cafe-pad-pulse {
            0%, 100% { opacity: 0.65; }
            50% { opacity: 1; }
          }
          @keyframes cafe-barkeeper-idle {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-1.8px); }
          }
          .cafe-walk-target-ring {
            animation: cafe-target-ping 0.75s ease-out forwards;
          }
          .cafe-steam-1 {
            animation: cafe-steam-rise 2.4s ease-out infinite;
          }
          .cafe-steam-2 {
            animation: cafe-steam-rise 2.4s ease-out 1.1s infinite;
          }
          .cafe-pad-glow {
            animation: cafe-pad-pulse 2s ease-in-out infinite;
          }
          .cafe-barkeeper-bob {
            animation: cafe-barkeeper-idle 3.6s ease-in-out infinite;
          }
        `}</style>
        <filter id="cafe-int-glow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="cafe-npc-neon-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="cafe-int-floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#080c14" />
          <stop offset="100%" stopColor="#141c2e" />
        </linearGradient>
        <linearGradient id="cafe-int-windowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0a1c33" />
          <stop offset="50%" stopColor="#184266" />
          <stop offset="100%" stopColor="#0d2642" />
        </linearGradient>
        <radialGradient id="cafe-int-floorGlowCyan" cx="65%" cy="75%" r="40%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#00f3ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cafe-int-floorGlowPink" cx="28%" cy="72%" r="38%">
          <stop offset="0%" stopColor="#ff00aa" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff00aa" stopOpacity="0" />
        </radialGradient>
        {/* Gradients & Filters for Barkeeper (#barkeeper-true-3-4) */}
        <filter id="cafe-bk-cyan-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" result="blur1" />
          <feGaussianBlur stdDeviation="5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="cafe-bk-orange-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="blur1" />
          <feGaussianBlur stdDeviation="4.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="cafe-bk-shirt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e283a" />
          <stop offset="100%" stopColor="#0d131f" />
        </linearGradient>
        <linearGradient id="cafe-bk-apron-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#141c2b" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
        <linearGradient id="cafe-bk-skin-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d8b29c" />
          <stop offset="100%" stopColor="#af8772" />
        </linearGradient>
        <linearGradient id="cafe-bk-cyberarm-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#243044" />
          <stop offset="50%" stopColor="#111827" />
          <stop offset="100%" stopColor="#080c12" />
        </linearGradient>
        <linearGradient id="cafe-bk-hair-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1c222e" />
          <stop offset="100%" stopColor="#0d111a" />
        </linearGradient>
        <clipPath id="cafe-int-window-clip">
          <path d="M 80,145 Q 310,190 540,145 L 540,475 Q 310,505 80,475 Z" />
        </clipPath>
      </defs>

      {/* Room Shell & Floor */}
      <rect width="800" height="800" fill="#06090f" />
      <polygon points="540,145 800,70 800,680 540,475" fill="#0a0e17" />
      <polygon points="0,475 540,475 800,680 800,800 0,800" fill="url(#cafe-int-floorGrad)" />
      <rect width="800" height="800" fill="url(#cafe-int-floorGlowCyan)" className="pointer-events-none" />
      <rect width="800" height="800" fill="url(#cafe-int-floorGlowPink)" className="pointer-events-none" />

      {/* Curved Panoramic Window Hotspot */}
      <g id="curved-window" {...hotspotProps('cafe-window')}>
        <path
          d="M 80,145 Q 310,190 540,145 L 540,475 Q 310,505 80,475 Z"
          fill="url(#cafe-int-windowGrad)"
        />
        <g fill="#07101e" opacity="0.85">
          <rect x="105" y="210" width="40" height="268" />
          <rect x="165" y="185" width="55" height="298" />
          <rect x="240" y="230" width="45" height="258" />
          <rect x="305" y="180" width="65" height="308" />
          <rect x="390" y="215" width="50" height="270" />
          <rect x="460" y="195" width="55" height="285" />
        </g>
        <g opacity="0.75">
          <rect x="255" y="195" width="6" height="140" fill="#ff00aa" filter="url(#cafe-int-glow)" />
          <rect
            x="332"
            y="220"
            width="16"
            height="85"
            rx="2"
            fill="#00f3ff"
            fillOpacity="0.2"
            stroke="#00f3ff"
            strokeWidth="1.5"
          />
          <line x1="340" y1="230" x2="340" y2="295" stroke="#ffffff" strokeWidth="2" strokeDasharray="6,4" />
          <path
            d="M 180,210 H 205 M 180,230 H 205 M 180,250 H 205 M 475,220 H 500 M 475,245 H 500"
            stroke="#00f3ff"
            strokeWidth="2"
            strokeDasharray="4,6"
          />
          <ellipse cx="290" cy="315" rx="14" ry="3" fill="#ffffff" filter="url(#cafe-int-glow)" />
          <line x1="250" y1="315" x2="280" y2="315" stroke="#00f3ff" strokeWidth="1.5" opacity="0.6" />
        </g>

        {/* Window rain visible outside when raining */}
        {isRaining && (
          <g clipPath="url(#cafe-int-window-clip)" stroke="#8cf2ff" strokeLinecap="round" className="pointer-events-none">
            {[115, 165, 220, 275, 330, 385, 445, 505, 145, 250, 360, 470].map((xPos, idx) => (
              <g key={idx} transform={`translate(${xPos}, 135)`}>
                <line
                  x1="0"
                  y1="0"
                  x2="-4"
                  y2="24"
                  strokeWidth="1.1"
                  opacity="0.5"
                  style={{
                    animation: `cafe-win-rain ${0.8 + (idx % 4) * 0.18}s linear ${-(idx * 0.23)}s infinite`,
                  }}
                />
              </g>
            ))}
          </g>
        )}

        <g stroke="#8be9fd" strokeWidth="1" opacity="0.25" strokeDasharray="12,18">
          <line x1="140" y1="165" x2="140" y2="470" />
          <line x1="230" y1="175" x2="230" y2="485" />
          <line x1="360" y1="175" x2="360" y2="485" />
          <line x1="480" y1="160" x2="480" y2="475" />
        </g>
        <g
          stroke={hoveredHotspot === 'cafe-window' ? '#ffffff' : '#00f3ff'}
          strokeWidth={hoveredHotspot === 'cafe-window' ? '2.6' : '2'}
          fill="none"
          opacity="0.85"
        >
          <path d="M 80,145 Q 310,190 540,145" filter="url(#cafe-int-glow)" />
          <path d="M 80,475 Q 310,505 540,475" />
          <path d="M 80,315 Q 310,350 540,315" opacity="0.35" />
          <line x1="80" y1="145" x2="80" y2="475" />
          <line x1="195" y1="163" x2="195" y2="487" />
          <line x1="310" y1="168" x2="310" y2="490" />
          <line x1="425" y1="163" x2="425" y2="487" />
          <line x1="540" y1="145" x2="540" y2="475" />
        </g>
      </g>

      {/* Ceiling Beams & Neon Strip */}
      <g stroke="#182030" strokeWidth="7" fill="none" className="pointer-events-none">
        <path d="M 0,55 L 310,135 L 310,168" />
        <path d="M 650,25 L 380,120" />
        <line x1="140" y1="90" x2="480" y2="90" strokeWidth="4" />
      </g>
      <line x1="530" y1="130" x2="785" y2="45" stroke={rightNeon} strokeWidth="5" filter="url(#cafe-int-glow)" />
      <line x1="530" y1="130" x2="785" y2="45" stroke="#ffffff" strokeWidth="2" />

      {/* Hanging Pendant Lamps */}
      <g stroke="#00f3ff" strokeWidth="1" fill="#0d131f" className="pointer-events-none">
        <line x1="45" y1="0" x2="45" y2="215" />
        <path d="M 20,240 Q 45,205 70,240 Z" />
        <line x1="95" y1="0" x2="95" y2="265" />
        <path d="M 75,285 Q 95,255 115,285 Z" />
        <line x1="135" y1="0" x2="135" y2="300" />
        <path d="M 120,315 Q 135,290 150,315 Z" />
      </g>

      {/* Left Entrance Doorway / Neon Light Bar Hotspot (Exit back to Downtown) */}
      <g id="cafe-exit-hotspot" {...hotspotProps('cafe-exit')}>
        <rect x="0" y="160" width="66" height="335" fill="transparent" />
        <line
          x1="25"
          y1="180"
          x2="25"
          y2="490"
          stroke={hoveredHotspot === 'cafe-exit' ? '#ffffff' : '#ff00aa'}
          strokeWidth={hoveredHotspot === 'cafe-exit' ? '4.5' : '3'}
          filter="url(#cafe-int-glow)"
        />
        <rect
          x="10"
          y="330"
          width="32"
          height="16"
          rx="3"
          fill="#090f1c"
          stroke={hoveredHotspot === 'cafe-exit' ? '#ffffff' : '#00f3ff'}
          strokeWidth="1.2"
        />
        <text
          x="26"
          y="341"
          textAnchor="middle"
          fontFamily="'Courier New', Courier, monospace"
          fontSize="8.5"
          fontWeight="bold"
          fill={hoveredHotspot === 'cafe-exit' ? '#ffffff' : '#00f3ff'}
        >
          EXIT
        </text>
      </g>

      {/* Right Wall Shelf & Boards + Holo-Menu Hotspot */}
      <g id="right-wall-boards" {...hotspotProps('cafe-holo-menu')}>
        <polygon
          points="695,215 795,180 795,305 695,325"
          fill="#0d131f"
          stroke={hoveredHotspot === 'cafe-holo-menu' ? '#ffffff' : rightNeon}
          strokeWidth={hoveredHotspot === 'cafe-holo-menu' ? '2.2' : '1.5'}
        />
        <g stroke="#ffffff" strokeWidth="1.5" opacity="0.7">
          <line x1="708" y1="235" x2="782" y2="212" />
          <line x1="708" y1="255" x2="765" y2="238" />
          <line x1="708" y1="275" x2="782" y2="254" />
          <line x1="708" y1="295" x2="755" y2="282" />
        </g>
        <line x1="560" y1="365" x2="795" y2="355" stroke={rightNeon} strokeWidth="3" filter="url(#cafe-int-glow)" />
        <rect x="650" y="340" width="14" height="23" fill="#1e293b" stroke="#00f3ff" strokeWidth="1" />
        <rect x="672" y="338" width="14" height="24" fill="#1e293b" stroke="#00f3ff" strokeWidth="1" />
        <rect x="720" y="335" width="18" height="25" fill="#1e293b" stroke={rightNeon} strokeWidth="1" />

        <g id="holo-menu" filter="url(#cafe-int-glow)">
          <polygon
            points="555,235 685,195 685,320 555,342"
            fill="#00f3ff"
            fillOpacity={hoveredHotspot === 'cafe-holo-menu' ? '0.24' : '0.14'}
            stroke={hoveredHotspot === 'cafe-holo-menu' ? '#ffffff' : '#00f3ff'}
            strokeWidth={hoveredHotspot === 'cafe-holo-menu' ? '2.6' : '2'}
          />
          <rect x="568" y="255" width="24" height="42" rx="3" fill="none" stroke={rightNeon} strokeWidth="1.5" />
          <rect x="600" y="248" width="22" height="38" rx="3" fill="none" stroke="#00f3ff" strokeWidth="1.5" />
          <line x1="632" y1="235" x2="675" y2="222" stroke="#00f3ff" strokeWidth="2.5" />
          <line x1="632" y1="255" x2="670" y2="244" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
          <line x1="632" y1="275" x2="675" y2="262" stroke={rightNeon} strokeWidth="2" />
          <line x1="568" y1="315" x2="675" y2="292" stroke="#00f3ff" strokeWidth="1.5" opacity="0.6" />
        </g>
      </g>

      {/* Back-Bar Sockel hinter dem Barkeeper */}
      <polygon points="545,455 800,485 800,580 545,515" fill="#0c111b" className="pointer-events-none" />

      {/* Barkeeper Jax hinter der Synth-Bar (User-SVG barkeeper-true-3-4, 2.5D hinter der Theke) */}
      <g
        id="cafe-barkeeper"
        style={{
          filter:
            hoveredHotspot === 'cafe-barkeeper'
              ? 'drop-shadow(0 0 7px rgba(0, 243, 255, 0.9))'
              : undefined,
        }}
        {...hotspotProps('cafe-barkeeper')}
      >
        {/* Großzügige Klickfläche über dem sichtbaren Oberkörper & Kopf */}
        <rect x="602" y="362" width="76" height="130" fill="transparent" />

        <g className="cafe-barkeeper-bob">
          <g id="barkeeper-true-3-4" transform="translate(565, 357) scale(0.265)">
            {/* 1. TORSO IN TRUE 3/4 PERSPECTIVE */}
            <g id="torso-3-4">
              <path
                d="M 192 262 C 175 275, 168 320, 164 380 L 160 610 L 385 610 L 392 310 C 392 268, 370 248, 330 242 C 280 236, 222 246, 192 262 Z"
                fill="url(#cafe-bk-shirt-grad)"
                stroke="#070a12"
                strokeWidth="1.3"
              />
              {/* Shaded Right Lateral Torso Side */}
              <path
                d="M 308 244 C 345 250, 385 268, 392 310 L 385 610 L 302 610 L 305 320 Z"
                fill="#070a12"
                opacity="0.72"
              />
              {/* Shirt Collar in 3/4 */}
              <path
                d="M 218 246 L 192 262 L 210 296 L 238 282 Z"
                fill="#222e42"
                stroke="#090d16"
                strokeWidth="1.2"
              />
              <path
                d="M 296 240 L 330 246 L 304 288 L 260 280 Z"
                fill="#222e42"
                stroke="#090d16"
                strokeWidth="1.2"
              />
              <path d="M 238 282 L 248 294 L 260 280 L 248 332 Z" fill="#0d131f" />
            </g>

            {/* 2. TRON CYBERPUNK APRON IN 3/4 VIEW */}
            <g id="tron-apron-3-4">
              {/* Shoulder Straps */}
              <path
                d="M 204 264 L 192 344 L 208 346 L 218 268 Z"
                fill="#0e1420"
                stroke="#070a12"
                strokeWidth="1.2"
              />
              <path
                d="M 308 248 L 314 334 L 296 336 L 292 252 Z"
                fill="#0e1420"
                stroke="#070a12"
                strokeWidth="1.2"
              />

              {/* Buckles */}
              <rect x="190" y="335" width="20" height="14" rx="3" fill="none" stroke="#7c90ab" strokeWidth="2.8" />
              <circle cx="200" cy="353" r="4" fill="#7c90ab" />
              <rect x="294" y="325" width="20" height="14" rx="3" fill="none" stroke="#7c90ab" strokeWidth="2.8" />
              <circle cx="304" cy="343" r="4" fill="#7c90ab" />

              {/* Front Apron Bib */}
              <path
                d="M 186 352 L 316 340 L 328 610 L 172 610 Z"
                fill="url(#cafe-bk-apron-grad)"
                stroke="#070a12"
                strokeWidth="1.6"
              />
              {/* Side Waist Tie */}
              <path
                d="M 316 395 L 388 415 L 387 438 L 318 420 Z"
                fill="#0c121d"
                stroke="#070a12"
                strokeWidth="1.2"
              />

              {/* Bib Pocket */}
              <path
                d="M 204 388 L 284 380 L 282 454 L 205 462 Z"
                fill="#111827"
                stroke="#273549"
                strokeWidth="1.4"
              />
              <line x1="205" y1="402" x2="283" y2="394" stroke="#273549" strokeWidth="1.4" />

              {/* Neon Cyan Circuit Lines */}
              <g
                fill="none"
                stroke="#00f3ff"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#cafe-bk-cyan-glow)"
              >
                <polyline points="191,362 184,440 198,462 190,530 182,605" />
                <polyline points="310,350 318,428 304,450 312,518 320,605" />
                <polyline points="210,395 277,388 275,448 258,470 258,548 272,570 272,605" />
              </g>

              {/* Neon Orange Circuit Accents */}
              <g
                fill="none"
                stroke="#ff7b00"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#cafe-bk-orange-glow)"
              >
                <polyline points="200,374 200,472 224,494 224,568 214,590 214,605" />
                <polyline points="238,424 254,422 262,434" />
                <circle cx="238" cy="424" r="2.5" fill="#ff7b00" />
                <polyline points="292,478 284,496 284,538" />
                <circle cx="292" cy="478" r="2.5" fill="#ff7b00" />
              </g>
            </g>

            {/* 3. RIGHT ARM (CYBERNETIC GAUNTLET) */}
            <g id="near-right-cyberarm">
              <path
                d="M 332 254 C 378 265, 398 325, 392 396 L 352 402 C 355 358, 344 322, 326 296 Z"
                fill="url(#cafe-bk-shirt-grad)"
                stroke="#070a12"
                strokeWidth="1.3"
              />
              <path
                d="M 395 390 L 348 396 L 351 414 L 398 408 Z"
                fill="#222e42"
                stroke="#070a12"
                strokeWidth="1.3"
              />
              <path
                d="M 394 409 C 392 452, 368 492, 336 525 L 308 505 C 332 475, 348 442, 351 413 Z"
                fill="url(#cafe-bk-cyberarm-grad)"
                stroke="#05070d"
                strokeWidth="1.3"
              />
              <path
                d="M 366 420 L 382 424 L 358 492 L 342 486 Z"
                fill="#1a2436"
                stroke="#33435c"
                strokeWidth="1"
              />
              <polyline
                points="373,428 364,458 349,488"
                fill="none"
                stroke="#00f3ff"
                strokeWidth="2.4"
                filter="url(#cafe-bk-cyan-glow)"
                strokeLinecap="round"
              />
            </g>

            {/* 4. TRUE 3/4 HEAD & NECK */}
            <g id="head-3-4">
              {/* Neck */}
              <path d="M 228 202 L 222 260 C 246 278, 282 276, 304 256 L 296 198 Z" fill="url(#cafe-bk-skin-grad)" />
              <path
                d="M 228 202 C 244 234, 278 234, 296 198 L 293 218 C 276 240, 248 240, 230 220 Z"
                fill="#8f6753"
                opacity="0.65"
              />

              {/* Head Contour */}
              <path
                d="M 206 105 C 208 62, 326 62, 328 112 C 330 156, 316 194, 282 212 C 262 222, 240 220, 224 206 C 210 192, 206 172, 208 156 C 203 148, 203 136, 207 128 C 203 120, 204 112, 206 105 Z"
                fill="url(#cafe-bk-skin-grad)"
                stroke="#8f6753"
                strokeWidth="0.9"
              />
              {/* Cel-shaded lateral cheek/jaw shadow matching Kai & NpcWoman */}
              <path
                d="M 278 78 C 312 82, 326 100, 327 116 C 328 156, 315 192, 282 210 C 296 184, 298 148, 290 118 C 286 102, 282 90, 278 78 Z"
                fill="#966c58"
                opacity="0.32"
              />

              {/* Ear */}
              <path
                d="M 304 132 C 320 128, 324 166, 305 174 C 299 176, 296 168, 298 156 Z"
                fill="#c29780"
                stroke="#8f6753"
                strokeWidth="0.9"
              />
              <path d="M 306 142 C 313 142, 314 158, 306 162" fill="none" stroke="#8f6753" strokeWidth="1" />
              {/* Cyberpunk Neon Earring */}
              <circle
                cx="312"
                cy="172"
                r="3.5"
                fill="none"
                stroke="#00f3ff"
                strokeWidth="1.9"
                filter="url(#cafe-bk-cyan-glow)"
              />

              {/* Beard & Mustache */}
              <g id="beard-3-4" fill="#111622" opacity="0.95">
                <path d="M 298 134 L 304 134 C 306 175, 292 214, 254 220 C 232 222, 214 210, 208 190 C 206 182, 208 176, 212 176 C 216 192, 228 204, 244 204 L 244 191 L 226 191 L 226 202 C 254 202, 286 184, 294 150 Z" />
                <path d="M 231 185 L 241 185 L 238 197 L 233 197 Z" />
                <path d="M 212 177 C 218 169, 228 169, 234 173 C 242 169, 258 170, 268 180 C 261 184, 246 178, 234 177 C 224 177, 216 181, 212 177 Z" />
              </g>

              {/* Mouth */}
              <path d="M 220 182 Q 235 187 254 183" fill="none" stroke="#7a4e40" strokeWidth="1.6" strokeLinecap="round" />

              {/* Nose */}
              <path
                d="M 232 122 L 217 154 C 215 159, 221 163, 230 160 L 236 157"
                fill="url(#cafe-bk-skin-grad)"
                stroke="#8f6753"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Eyebrows */}
              <path d="M 207 118 Q 216 112 226 118" fill="none" stroke="#111622" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M 248 119 Q 266 112 286 118" fill="none" stroke="#111622" strokeWidth="3.8" strokeLinecap="round" />

              {/* Eyes */}
              <g id="eyes-3-4">
                <path d="M 209 129 Q 217 124 225 129 Q 217 134 209 129 Z" fill="#e8eef5" />
                <circle cx="215" cy="130" r="3.2" fill="#18202c" />
                <path d="M 208 129 Q 217 123 226 129" fill="none" stroke="#111622" strokeWidth="2" strokeLinecap="round" />
                <path d="M 250 129 Q 265 124 280 129 Q 265 134 250 129 Z" fill="#e8eef5" />
                <circle cx="261" cy="130" r="3.8" fill="#18202c" />
                <path d="M 249 129 Q 265 123 281 129" fill="none" stroke="#111622" strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Hair */}
              <g id="hair-3-4">
                <path
                  d="M 205 104 C 204 62, 240 42, 282 44 C 318 46, 336 72, 332 114 L 324 146 L 314 134 L 304 134 C 302 104, 286 86, 258 84 C 236 82, 216 88, 205 104 Z"
                  fill="url(#cafe-bk-hair-grad)"
                />
                <path
                  d="M 196 92 C 196 54, 242 32, 292 40 C 322 45, 338 68, 332 94 C 312 72, 276 68, 242 78 C 218 84, 204 90, 196 92 Z"
                  fill="#1a2130"
                  stroke="#0b0f17"
                  strokeWidth="1.1"
                />

                {/* Cyberpunk Neon Hair Streaks */}
                <line
                  x1="286"
                  y1="88"
                  x2="314"
                  y2="80"
                  stroke="#00f3ff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  filter="url(#cafe-bk-cyan-glow)"
                />
                <line
                  x1="290"
                  y1="97"
                  x2="318"
                  y2="89"
                  stroke="#ff7b00"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  filter="url(#cafe-bk-orange-glow)"
                />
                <line
                  x1="293"
                  y1="106"
                  x2="320"
                  y2="98"
                  stroke="#ff00aa"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  filter="url(#cafe-npc-neon-glow)"
                />
              </g>
            </g>
          </g>
        </g>
      </g>

      {/* Counter & Espresso Terminal Hotspot */}
      <g id="counter" {...hotspotProps('cafe-counter')}>
        {/* Espresso / Synth-Brew Machine */}
        <rect
          x="705"
          y="405"
          width="58"
          height="62"
          rx="4"
          fill="#151e2e"
          stroke={hoveredHotspot === 'cafe-counter' ? '#ffffff' : '#00f3ff'}
          strokeWidth={hoveredHotspot === 'cafe-counter' ? '2.2' : '1.5'}
        />
        <rect x="715" y="425" width="38" height="22" fill="#080c14" />
        <line x1="725" y1="435" x2="725" y2="445" stroke="#ffffff" strokeWidth="2" />
        <line x1="742" y1="435" x2="742" y2="445" stroke="#ffffff" strokeWidth="2" />
        <circle cx="734" cy="415" r="2.2" fill={isCoffeeBrewed ? '#00ff88' : rightNeon} />

        {/* Main Bar Counter */}
        <polygon points="415,490 645,535 645,680 415,575" fill="#080c13" stroke="#1e293b" strokeWidth="2" />
        <polygon points="645,535 785,510 785,645 645,680" fill="#05070b" />
        <polygon
          points="405,485 540,468 790,505 645,535"
          fill="#131c2e"
          stroke={hoveredHotspot === 'cafe-counter' ? '#ffffff' : '#00f3ff'}
          strokeWidth={hoveredHotspot === 'cafe-counter' ? '2.3' : '1.5'}
        />

        {/* Neon Cup on Counter (+ gentle steam when brewed) */}
        <polygon points="555,485 567,485 565,503 557,503" fill="#ffffff" stroke="#00f3ff" strokeWidth="1" />
        <ellipse cx="561" cy="485" rx="7" ry="2" fill={isCoffeeBrewed ? '#00ffaa' : '#00f3ff'} />
        {isCoffeeBrewed && (
          <g stroke="#8cf2ff" strokeWidth="1.4" fill="none" strokeLinecap="round" className="pointer-events-none">
            <path d="M558,480 Q555,472 560,466" className="cafe-steam-1" />
            <path d="M564,480 Q568,471 563,465" className="cafe-steam-2" />
          </g>
        )}

        {/* Front Counter Holo Display */}
        <polygon
          points="440,515 620,552 620,632 440,568"
          fill="#00f3ff"
          fillOpacity={hoveredHotspot === 'cafe-counter' ? '0.25' : '0.18'}
          stroke={hoveredHotspot === 'cafe-counter' ? '#ffffff' : '#00f3ff'}
          strokeWidth="2"
          filter="url(#cafe-int-glow)"
        />
        <rect x="455" y="532" width="32" height="24" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.8" />
        <line x1="498" y1="540" x2="600" y2="562" stroke="#00f3ff" strokeWidth="2.5" />
        <line x1="498" y1="555" x2="575" y2="572" stroke="#ffffff" strokeWidth="1.5" opacity="0.7" />
        <polyline points="455,565 495,575 535,572 575,595 605,592" fill="none" stroke={rightNeon} strokeWidth="2" />
        <polyline points="415,575 645,680 785,645" fill="none" stroke="#ffffff" strokeWidth="3.5" filter="url(#cafe-int-glow)" />
      </g>

      {/* Cyber-Pendel (Newton's Cradle) on the Café Counter */}
      <g
        id="cafe-pendulum-hotspot"
        transform="translate(596, 469)"
        {...hotspotProps('cafe-pendulum')}
      >
        <rect x="-4" y="-4" width="82" height="68" fill="transparent" />
        <svg x="0" y="0" width="74" height="60" viewBox="25 0 545 445" className="overflow-visible">
          <CyberPendulum
            idPrefix="cafe-counter-pendulum"
            isHovered={hoveredHotspot === 'cafe-pendulum'}
            isBoosted={isPendulumBoosted}
            isDrugsMode={isCafeDrugsMode}
          />
        </svg>
      </g>

      {/* Left Seating Area */}
      <g id="seating-left">
        <polygon points="245,465 335,465 325,475 235,475" fill="#131c2e" stroke="#00f3ff" strokeWidth="1.5" />
        <polyline points="250,475 250,530 M 320,475 320,530" stroke="#ffffff" strokeWidth="2" filter="url(#cafe-int-glow)" />
        <rect x="270" y="495" width="40" height="40" fill="#080c13" stroke="#00f3ff" strokeWidth="1.5" />
        <polygon points="45,515 160,515 140,535 25,535" fill="#131c2e" stroke="#00f3ff" strokeWidth="1.5" />
        <polyline points="140,535 140,620 105,620" fill="none" stroke="#ffffff" strokeWidth="2.5" filter="url(#cafe-int-glow)" />
        <polygon points="150,540 210,540 210,610 150,610" fill="#080c13" stroke="#ffffff" strokeWidth="1.5" />
        <polygon points="134.32,660.26 214.32,660.26 214.32,760.26 134.32,760.26" fill="#080c13" stroke="#ffffff" strokeWidth="2" />
      </g>

      {/* Interactive Holo-DataPad left by Kai's contact on the middle table */}
      <g id="cafe-datapad-hotspot" {...hotspotProps('cafe-datapad')}>
        <rect x="66" y="505" width="58" height="34" fill="transparent" />
        <polygon
          points="78,522 114,518 106,529 70,533"
          fill="#09192b"
          stroke={hoveredHotspot === 'cafe-datapad' ? '#ffffff' : hasReadContactPad ? '#00f3ff' : '#ffaa00'}
          strokeWidth={hoveredHotspot === 'cafe-datapad' ? '2' : '1.4'}
        />
        <line
          x1="81"
          y1="525"
          x2="103"
          y2="522"
          stroke={hasReadContactPad ? '#00f3ff' : '#ffcf4d'}
          strokeWidth="2"
          className="cafe-pad-glow"
        />
      </g>

      {/* Foreground Table */}
      <polygon points="33.24,638.79 148.24,638.79 128.24,658.79 13.24,658.79" fill="#131c2e" stroke="#00f3ff" strokeWidth="1.5" />
      <polyline points="78.66,660.99 78.66,745.99 43.66,745.99" fill="none" stroke="#ffffff" strokeWidth="2.5" filter="url(#cafe-int-glow)" />

      {/* Sitzender Cyber-Stammgast am vorderen Tisch (aus NPC1Cafe_1f55903c.svg) */}
      <g
        id="cafe-npc-sitting"
        transform="translate(131, 549)"
        style={{
          filter:
            hoveredHotspot === 'cafe-npc'
              ? 'drop-shadow(0 0 6px rgba(0, 243, 255, 0.85))'
              : undefined,
        }}
        {...hotspotProps('cafe-npc')}
      >
        {/* Großzügige Klickfläche über dem sitzenden Gast */}
        <rect x="-4" y="4" width="82" height="182" fill="transparent" />

        {/* Hinterer Arm (stützt sich leicht auf dem Oberschenkel ab) */}
        <path
          d="M 42 66 L 28 96 L 16 116"
          fill="none"
          stroke="#111622"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 42 66 L 28 96 L 16 116"
          fill="none"
          stroke="#ff00aa"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.5"
        />

        {/* Hinteres Bein (angewinkelt sitzend) */}
        <path
          d="M 44 124 L 16 126 L 12 174 L 1 177"
          fill="none"
          stroke="#0f141f"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Hinterer Stiefel */}
        <path d="M 14 166 L 12 177 L -2 179 L -2 174 L 7 171 L 8 166 Z" fill="#171e2e" />
        <line x1="12" y1="178" x2="-2" y2="179" stroke="#00f0ff" strokeWidth="1.8" opacity="0.6" />

        {/* Oberkörper / Cyberpunk-Jacke mit leicht vorgebeugter Haltung */}
        <path
          d="M 38 56 L 64 58 L 69 125 L 35 125 Z"
          fill="#161d2b"
          stroke={hoveredHotspot === 'cafe-npc' ? '#ffffff' : '#2c374d'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Tech-Shirt darunter (V-Ausschnitt vorne links) */}
        <polygon points="38,56 47,56 41,82" fill="#0d111a" />
        <line x1="41" y1="62" x2="43" y2="75" stroke="#00f0ff" strokeWidth="1.5" opacity="0.8" />

        {/* Hochgeschlossener Stehkragen der Jacke */}
        <path
          d="M 41 46 L 63 48 L 64 59 L 44 58 Z"
          fill="#1c2536"
          stroke="#36445e"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line
          x1="43"
          y1="48"
          x2="62"
          y2="50"
          stroke="#ff00aa"
          strokeWidth="1.8"
          filter="url(#cafe-npc-neon-glow)"
        />

        {/* Neon-Rückenlinie & Schulter-Akzent der Jacke */}
        <path
          d="M 64 58 L 68 123"
          fill="none"
          stroke="#ff00aa"
          strokeWidth="2.2"
          strokeLinecap="round"
          filter="url(#cafe-npc-neon-glow)"
        />
        <path
          d="M 48 63 L 60 65 L 62 92 L 51 92 Z"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="1.2"
          opacity="0.7"
        />

        {/* Gürtel mit Tech-Schnalle */}
        <rect x="35" y="116" width="33" height="6" rx="1" fill="#0d111a" />
        <rect x="38" y="117" width="6" height="4" fill="#00f0ff" filter="url(#cafe-npc-neon-glow)" />

        {/* Vorderes Bein (sitzt auf dem Hocker) */}
        <path
          d="M 50 122 L 15 125 L 11 177"
          fill="none"
          stroke="#1b2333"
          strokeWidth="12.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Knie-Segment & Neon-Hosenstreifen */}
        <path
          d="M 50 122 L 15 125 L 11 175"
          fill="none"
          stroke="#ff00aa"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="18" y1="121" x2="13" y2="131" stroke="#36445e" strokeWidth="2" />

        {/* Vorderer Cyber-Stiefel */}
        <path
          d="M 16 164 L 16 180 L -4 182 L -4 176 L 6 172 L 7 164 Z"
          fill="#121722"
          stroke="#2c374d"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Leuchtende Sohle & Stiefel-Schnalle */}
        <line
          x1="16"
          y1="181"
          x2="-4"
          y2="182"
          stroke="#00f0ff"
          strokeWidth="2.5"
          strokeLinecap="round"
          filter="url(#cafe-npc-neon-glow)"
        />
        <line x1="7" y1="169" x2="15" y2="169" stroke="#ff00aa" strokeWidth="1.5" />

        {/* Hals mit Cyber-Implantat-Linie */}
        <rect x="45" y="40" width="9" height="10" fill="#cf9c80" />
        <line x1="51" y1="41" x2="51" y2="48" stroke="#00f0ff" strokeWidth="1" opacity="0.8" />

        {/* Kantiger Kopf (im Profil/Halbprofil nach links) */}
        <path d="M 38 15 C 38 9, 59 9, 59 18 L 59 35 L 52 43 L 40 43 L 38 36 Z" fill="#e0b196" />
        <path d="M 40 36 L 52 36 L 59 28 L 59 35 L 52 43 L 40 43 Z" fill="#cfa085" opacity="0.6" />
        <line x1="38" y1="36" x2="43" y2="35.5" stroke="#8c5c45" strokeWidth="1.3" strokeLinecap="round" />

        {/* Frisur: Asymmetrischer Cyberpunk-Sidecut mit Neon-Strähne */}
        <path d="M 37 17 C 37 6, 61 6, 61 22 L 61 33 L 55 25 L 48 21 L 36 20 Z" fill="#10141c" />
        <path
          d="M 36 18 C 40 8, 54 8, 60 17"
          fill="none"
          stroke="#ff00aa"
          strokeWidth="2.6"
          strokeLinecap="round"
          filter="url(#cafe-npc-neon-glow)"
        />
        <path d="M 36 19 L 33 24" fill="none" stroke="#ff00aa" strokeWidth="2" strokeLinecap="round" />

        {/* Cyber-Visor (leuchtende Brille) + Headset mit Mikrofon */}
        <rect
          x="35"
          y="22"
          width="13"
          height="5.5"
          rx="1.5"
          fill="#00f0ff"
          stroke="#ffffff"
          strokeWidth="0.7"
          filter="url(#cafe-npc-neon-glow)"
        />
        <line x1="48" y1="24.5" x2="55" y2="24.5" stroke="#00f0ff" strokeWidth="1.8" />
        <rect x="53" y="21" width="5" height="7" rx="1.5" fill="#1c2536" stroke="#00f0ff" strokeWidth="1" />
        <path d="M 54 27 L 45 34 L 40 34" fill="none" stroke="#7a8ba8" strokeWidth="1" />
        <circle cx="40" cy="34" r="1.2" fill="#ff00aa" />

        {/* Vorderer Arm (angewinkelt, liegt locker auf dem Tisch) */}
        <path
          d="M 53 65 L 45 96 L 14 94"
          fill="none"
          stroke="#212b3d"
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 53 65 L 45 96 L 18 94"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="20" y1="90" x2="20" y2="98" stroke="#ff00aa" strokeWidth="2.5" />

        {/* Hand auf dem Tisch */}
        <path d="M 14 91 L 6 91 C 4 91, 4 96, 7 96 L 14 96 Z" fill="#e0b196" />
      </g>

      {/* Eigenständiger interaktiver Neon-Drink direkt vor dem Gast auf der Tischplatte */}
      <g
        id="cafe-npc-drink"
        transform="translate(112, 636)"
        {...hotspotProps('cafe-drink')}
      >
        <rect x="-10" y="-10" width="32" height="34" fill="transparent" />
        <ellipse cx="6" cy="14" rx="6.5" ry="2" fill="#00f0ff" opacity="0.28" filter="url(#cafe-npc-neon-glow)" />
        <polygon
          points="1.5,0 10.5,0 9.2,14 2.8,14"
          fill="#00f0ff"
          opacity={hoveredHotspot === 'cafe-drink' ? '1' : '0.88'}
          stroke={hoveredHotspot === 'cafe-drink' ? '#ffffff' : undefined}
          strokeWidth={hoveredHotspot === 'cafe-drink' ? '1.1' : undefined}
          filter="url(#cafe-npc-neon-glow)"
        />
        <line x1="0.5" y1="0" x2="11.5" y2="0" stroke="#ffffff" strokeWidth="1.3" />
      </g>

      {/* Walk Target Feedback Ring */}
      {walkTarget && (
        <g key={walkTarget.key} transform={`translate(${walkTarget.x}, ${walkTarget.y})`} className="pointer-events-none">
          <ellipse cx="0" cy="0" rx="18" ry="8" fill="none" stroke="#00f3ff" strokeWidth="2" className="cafe-walk-target-ring" />
          <circle cx="0" cy="0" r="3" fill="#00f3ff" opacity="0.85" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        CAFE_HOTSPOTS.map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 18 : 13}
                fill="rgba(0, 242, 255, 0.12)"
                stroke={isHovered ? '#ffffff' : '#00f2ff'}
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle r="4" fill={isHovered ? '#ff0077' : '#00f2ff'} />
            </g>
          );
        })}
    </svg>
  );
};
