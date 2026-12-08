import React from 'react';

export type GasseHotspotId =
  | 'gasse-exit'
  | 'gasse-door-left'
  | 'gasse-door-right'
  | 'gasse-ladder'
  | 'gasse-vent'
  | 'gasse-karton-npc';

export interface GasseHotspotDef {
  id: GasseHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const GASSE_HOTSPOTS: GasseHotspotDef[] = [
  {
    id: 'gasse-exit',
    label: 'Ausgang (Zurück nach Downtown)',
    standPoint: { x: 500, y: 544 },
    faceDirection: 'left',
    markerPos: { x: 500, y: 536 },
  },
  {
    id: 'gasse-door-left',
    label: 'Doppeltür & Terminal (Links)',
    standPoint: { x: 138, y: 526 },
    faceDirection: 'left',
    markerPos: { x: 92, y: 392 },
  },
  {
    id: 'gasse-door-right',
    label: 'Seitentür (Rechts)',
    standPoint: { x: 830, y: 486 },
    faceDirection: 'right',
    markerPos: { x: 898, y: 395 },
  },
  {
    id: 'gasse-ladder',
    label: 'Dach-Leiter (Rechts)',
    standPoint: { x: 755, y: 454 },
    faceDirection: 'right',
    markerPos: { x: 807, y: 295 },
  },
  {
    id: 'gasse-vent',
    label: 'Lüftungsschacht (Sackgasse)',
    standPoint: { x: 405, y: 432 },
    faceDirection: 'left',
    markerPos: { x: 394, y: 300 },
  },
  {
    id: 'gasse-karton-npc',
    label: 'Karton-Unterschlupf (Obdachloser)',
    standPoint: { x: 298, y: 526 },
    faceDirection: 'left',
    markerPos: { x: 232, y: 472 },
  },
];

interface GasseSceneProps {
  isRaining: boolean;
  showHotspots: boolean;
  renderKartonInScene?: boolean;
  hoveredHotspot: GasseHotspotId | null;
  onHotspotHover: (id: GasseHotspotId | null) => void;
  onHotspotClick: (id: GasseHotspotId) => void;
  onHotspotContextMenu: (id: GasseHotspotId) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

const renderKartonBoxGroup = (
  isHovered: boolean,
  prefix: 'gasse-karton' | 'gasse-karton-fg',
  hotspotAttrs: React.SVGProps<SVGGElement>
) => (
  <g
    id={`${prefix}-npc-hotspot`}
    transform="translate(222, 517) scale(-0.275, 0.275) translate(-415, -585)"
    {...hotspotAttrs}
  >
    {/* Großzügige Klick-Fläche rund um den Karton */}
    <polygon points="175,215 600,215 600,660 175,660" fill="transparent" />

    {/* Boden-Glow unter dem Karton */}
    <polygon
      points="400,720 660,570 400,420 140,570"
      fill={`url(#${prefix}-floor-glow)`}
      className="pointer-events-none"
    />

    <g>
      <polygon points="430,220 590,312 590,512 430,420" fill="#03050a" />
      <polygon points="240,330 430,220 430,420 240,530" fill="#020306" />
      <polygon points="240,530 430,420 590,512 400,622" fill="#04070e" />
      <line x1="430" y1="220" x2="430" y2="420" stroke="#00f3ff" strokeWidth="1" strokeOpacity="0.2" />
      <polygon
        points="430,220 590,312 400,422 240,330"
        fill="#101a29"
        stroke={isHovered ? '#ffffff' : '#00f3ff'}
        strokeWidth={isHovered ? '3.4' : '2.5'}
        strokeLinejoin="round"
        filter={`url(#${prefix}-neon-cyan)`}
      />
      <polygon
        points="400,422 590,312 590,512 400,622"
        fill="#0c1420"
        stroke={isHovered ? '#ffffff' : '#00f3ff'}
        strokeWidth={isHovered ? '3.4' : '2.5'}
        strokeLinejoin="round"
        filter={`url(#${prefix}-neon-cyan)`}
      />
      <polyline
        points="430,255 495,292 435,327 460,342"
        fill="none"
        stroke="#ff007f"
        strokeWidth="1.8"
        filter={`url(#${prefix}-neon-magenta)`}
      />
      <circle cx="460" cy="342" r="3" fill="#ff007f" filter={`url(#${prefix}-neon-magenta)`} />
      <polyline points="325,315 385,350 355,368" fill="none" stroke="#00f3ff" strokeWidth="1.5" opacity="0.75" />
      <polyline
        points="565,365 510,397 510,475 465,501"
        fill="none"
        stroke="#00f3ff"
        strokeWidth="1.8"
        filter={`url(#${prefix}-neon-cyan)`}
      />
      <circle cx="465" cy="501" r="3.2" fill="#00f3ff" filter={`url(#${prefix}-neon-cyan)`} />
      <polyline points="565,480 520,506 520,545" fill="none" stroke="#ff007f" strokeWidth="1.5" opacity="0.75" />
      <line x1="425" y1="585" x2="465" y2="562" stroke="#ff007f" strokeWidth="2" filter={`url(#${prefix}-neon-magenta)`} />
      <line x1="475" y1="556" x2="490" y2="547" stroke="#ff007f" strokeWidth="2" filter={`url(#${prefix}-neon-magenta)`} />
      <g className="gasse-karton-eyes" filter={`url(#${prefix}-eye-glow)`}>
        <path d="M 326,454 Q 337,449 346,458 Q 336,462 326,454 Z" fill="#00f3ff" transform="translate(-3.3, 7.71)" />
        <circle cx="335" cy="464" r="1.9" fill="#ffffff" />
        <path d="M 358,472 Q 369,467 378,476 Q 368,480 358,472 Z" fill="#00f3ff" />
        <circle cx="368" cy="473" r="1.9" fill="#ffffff" />
      </g>
      <polygon
        points="240,330 400,422 375,355 215,263"
        fill="#132033"
        stroke={isHovered ? '#ffffff' : '#00f3ff'}
        strokeWidth={isHovered ? '3.4' : '2.5'}
        strokeLinejoin="round"
        filter={`url(#${prefix}-neon-cyan)`}
      />
      <polygon
        points="400,422 400,622 455,645 455,445"
        fill="#0f1928"
        stroke={isHovered ? '#ffffff' : '#00f3ff'}
        strokeWidth={isHovered ? '3.4' : '2.5'}
        strokeLinejoin="round"
        filter={`url(#${prefix}-neon-cyan)`}
      />
      <polygon
        points="240,330 240,530 185,508 185,308"
        fill="#0a111a"
        stroke={isHovered ? '#ffffff' : '#00f3ff'}
        strokeWidth={isHovered ? '3.4' : '2.5'}
        strokeLinejoin="round"
        filter={`url(#${prefix}-neon-cyan)`}
      />
      <polygon
        points="240,530 400,622 345,655 185,563"
        fill="#101a29"
        stroke={isHovered ? '#ffffff' : '#00f3ff'}
        strokeWidth={isHovered ? '3.4' : '2.5'}
        strokeLinejoin="round"
        filter={`url(#${prefix}-neon-cyan)`}
      />
    </g>
  </g>
);

export const GasseScene: React.FC<GasseSceneProps> = ({
  isRaining,
  showHotspots,
  renderKartonInScene = true,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const hotspotProps = (id: GasseHotspotId) => ({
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
      viewBox="0 0 1000 562"
      className="w-full h-full block select-none bg-[#02050c]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes gasse-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes gasse-rain-fall {
            0% { transform: translate3d(0px, -40px, 0); opacity: 0; }
            15% { opacity: 0.45; }
            85% { opacity: 0.45; }
            100% { transform: translate3d(-55px, 590px, 0); opacity: 0; }
          }
          @keyframes gasse-karton-blink {
            0%, 92%, 96%, 100% { transform: scaleY(1); }
            94% { transform: scaleY(0.12); }
          }
          .gasse-walk-target-ring {
            animation: gasse-target-ping 0.75s ease-out forwards;
          }
          .gasse-karton-eyes {
            transform-box: fill-box;
            transform-origin: center;
            animation: gasse-karton-blink 5.2s ease-in-out infinite;
          }
        `}</style>

        {/* Farbverläufe für Tiefe */}
        <linearGradient id="gasse-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#02050c" />
          <stop offset="100%" stopColor="#0b1d36" />
        </linearGradient>
        <linearGradient id="gasse-wallL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#030711" />
          <stop offset="100%" stopColor="#0a1526" />
        </linearGradient>
        <linearGradient id="gasse-wallR" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0a1526" />
          <stop offset="100%" stopColor="#030711" />
        </linearGradient>
        <linearGradient id="gasse-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#040812" />
          <stop offset="100%" stopColor="#070e1c" />
        </linearGradient>
        <linearGradient id="gasse-ladderGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00f3ff" />
          <stop offset="55%" stopColor="#00f3ff" />
          <stop offset="100%" stopColor="#ff9d00" />
        </linearGradient>
        <radialGradient id="gasse-mist" cx="50%" cy="62%" r="45%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#ff007f" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#02050c" stopOpacity="0" />
        </radialGradient>

        {/* Neon-Glow-Filter */}
        <filter id="gasse-glow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Filter & Boden-Glow für den Karton-NPC */}
        <filter id="gasse-karton-neon-cyan" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur1" />
          <feGaussianBlur stdDeviation="9" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="gasse-karton-neon-magenta" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur1" />
          <feGaussianBlur stdDeviation="7" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="gasse-karton-eye-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur1" />
          <feGaussianBlur stdDeviation="14" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="gasse-karton-floor-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#00f3ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 1. Nachthimmel */}
      <rect width="1000" height="562" fill="url(#gasse-sky)" />

      {/* 2. Skyline im Hintergrund */}
      <g fill="#050b17" strokeWidth="1.2" filter="url(#gasse-glow)">
        <polygon points="325,195 325,45 385,45 385,25 415,25 415,195" stroke="#00f3ff" opacity="0.6" />
        <line x1="400" y1="5" x2="400" y2="25" stroke="#ff007f" strokeWidth="1.5" />
        <path d="M340,65 V175 M355,65 V175 M370,65 V175" stroke="#00f3ff" opacity="0.3" />

        <polygon points="435,195 435,15 535,38 535,195" stroke="#ff007f" opacity="0.6" />
        <rect x="452" y="45" width="22" height="40" stroke="#ff9d00" opacity="0.85" />
        <path d="M452,100 H515 M452,115 H515 M452,130 H515" stroke="#ff007f" opacity="0.35" />

        <rect x="555" y="30" width="75" height="165" stroke="#00f3ff" opacity="0.55" />
        <line x1="575" y1="45" x2="575" y2="180" stroke="#ff9d00" opacity="0.7" />

        <rect x="655" y="10" width="90" height="185" stroke="#ff007f" opacity="0.4" />
        <line x1="680" y1="30" x2="680" y2="140" stroke="#00f3ff" opacity="0.4" />
      </g>

      {/* 3. Sackgassen-Mauer hinten */}
      <rect x="300" y="195" width="400" height="225" fill="#07101f" stroke="#00f3ff" strokeWidth="2" />
      <path
        d="M300,182 H700 M330,182 V195 M370,182 V195 M410,182 V195 M450,182 V195 M490,182 V195 M530,182 V195 M570,182 V195 M610,182 V195 M650,182 V195"
        stroke="#00f3ff"
        strokeWidth="1.5"
        opacity="0.7"
        filter="url(#gasse-glow)"
      />

      {/* Lüftungsschacht an der Rückwand (Hotspot) */}
      <g id="gasse-vent-hotspot" {...hotspotProps('gasse-vent')}>
        <rect x="345" y="265" width="108" height="70" fill="transparent" />
        <g
          stroke={hoveredHotspot === 'gasse-vent' ? '#ffffff' : '#1b365d'}
          strokeWidth={hoveredHotspot === 'gasse-vent' ? '2.4' : '2'}
          fill="#040812"
        >
          <rect x="355" y="275" width="75" height="50" />
          <path d="M362,288 H423 M362,300 H423 M362,312 H423" />
          <circle cx="442" cy="285" r="3" fill="#ff9d00" stroke="none" filter="url(#gasse-glow)" />
        </g>
      </g>

      {/* 4. Boden mit dezenten perspektivischen Linien */}
      <polygon points="0,562 300,420 700,420 1000,562" fill="url(#gasse-ground)" />
      <polygon points="0,562 300,420 322,420 75,562" fill="#091324" />
      <polygon points="1000,562 700,420 678,420 925,562" fill="#091324" />
      <path d="M75,562 L322,420 M925,562 L678,420" stroke="#00f3ff" strokeWidth="1" opacity="0.45" />
      <path
        d="M280,562 L410,420 M500,562 V420 M720,562 L590,420 M240,450 H760 M160,490 H840 M60,535 H940"
        stroke="#00f3ff"
        strokeWidth="1"
        opacity="0.22"
      />

      {/* Dezenter Nebel-Glow */}
      <rect x="200" y="180" width="600" height="320" fill="url(#gasse-mist)" className="pointer-events-none" />

      {/* 5. Linke Häuserwand (hoch) */}
      <polygon points="0,0 300,130 300,420 0,562" fill="url(#gasse-wallL)" />
      <g fill="none" strokeWidth="2" filter="url(#gasse-glow)">
        <path d="M0,45 L110,92 V145 L205,185 V155 L300,195" stroke="#00f3ff" />
        <path d="M0,105 L75,137 V205 L165,242" stroke="#00f3ff" opacity="0.65" />
        <path d="M25,245 L130,282 V360 L235,392" stroke="#ff007f" />

        {/* Doppeltür links (Hotspot) */}
        <g id="gasse-door-left-hotspot" {...hotspotProps('gasse-door-left')}>
          <polygon points="32,512 32,288 178,324 178,468" fill="transparent" stroke="none" />
          <polygon
            points="40,505 40,295 135,325 135,460"
            fill="#02050b"
            stroke={hoveredHotspot === 'gasse-door-left' ? '#ffffff' : '#00f3ff'}
            strokeWidth={hoveredHotspot === 'gasse-door-left' ? '2.8' : '2'}
          />
          <line
            x1="87"
            y1="310"
            x2="87"
            y2="482"
            stroke={hoveredHotspot === 'gasse-door-left' ? '#ffffff' : '#00f3ff'}
            strokeWidth="1.5"
          />
          <rect
            x="150"
            y="365"
            width="20"
            height="34"
            fill="#050b16"
            stroke={hoveredHotspot === 'gasse-door-left' ? '#ffffff' : '#ff9d00'}
          />
        </g>

        {/* Magenta Neonschild */}
        <polygon points="185,235 265,262 265,298 185,271" fill="#170412" stroke="#ff007f" />
        <path d="M198,253 L252,271" stroke="#ff007f" strokeWidth="3" strokeLinecap="round" />
        <path d="M198,263 L235,275" stroke="#00f3ff" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* 6. Rechte Häuserwand (niedriger, mit sichtbarer Dachkante) */}
      <polygon points="1000,75 700,175 700,420 1000,562" fill="url(#gasse-wallR)" />

      {/* Dachkante & Dachgeländer rechts */}
      <g fill="none" filter="url(#gasse-glow)">
        <line x1="1000" y1="75" x2="700" y2="175" stroke="#00f3ff" strokeWidth="2.5" />
        <path d="M700,158 L785,130 M830,115 L1000,58" stroke="#00f3ff" strokeWidth="1.5" opacity="0.8" />
        <path
          d="M725,150 V167 M755,140 V157 M785,130 V147 M830,115 V132 M865,103 V120 M900,92 V109 M935,80 V97 M970,68 V85"
          stroke="#00f3ff"
          strokeWidth="1.2"
          opacity="0.7"
        />
      </g>

      {/* Details an der rechten Häuserwand */}
      <g fill="none" strokeWidth="2" filter="url(#gasse-glow)">
        <path d="M1000,130 L885,168 V215 L770,252 V222 L700,245" stroke="#00f3ff" />
        <path d="M1000,200 L915,228 V290 L820,322" stroke="#ff9d00" />

        {/* Tür rechts (Hotspot) */}
        <g id="gasse-door-right-hotspot" {...hotspotProps('gasse-door-right')}>
          <polygon
            points="945,495 945,305 855,332 855,455"
            fill="#02050b"
            stroke={hoveredHotspot === 'gasse-door-right' ? '#ffffff' : '#00f3ff'}
            strokeWidth={hoveredHotspot === 'gasse-door-right' ? '2.8' : '2'}
          />
        </g>

        {/* Orange Neonschild */}
        <polygon points="810,260 735,285 735,318 810,293" fill="#1a0e03" stroke="#ff9d00" />
        <path d="M798,278 L748,295" stroke="#ff9d00" strokeWidth="3" strokeLinecap="round" />
        <path d="M798,288 L762,300" stroke="#ff007f" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path d="M1000,385 L700,360 M1000,396 L700,368" stroke="#132642" strokeWidth="5" />

      {/* 7. Durchgehende Leiter rechts (Hotspot) */}
      <g
        id="gasse-ladder-hotspot"
        fill="none"
        strokeLinecap="round"
        filter="url(#gasse-glow)"
        {...hotspotProps('gasse-ladder')}
      >
        <rect x="780" y="96" width="60" height="355" fill="transparent" stroke="none" />
        <path
          d="M792,165 H805 M792,265 H805 M792,365 H805 M822,165 H835 M822,265 H835 M822,365 H835"
          stroke={hoveredHotspot === 'gasse-ladder' ? '#ffffff' : '#00f3ff'}
          strokeWidth="1.5"
          opacity="0.55"
        />
        <path
          d="M792,115 V445 M822,115 V445"
          stroke={hoveredHotspot === 'gasse-ladder' ? '#ffffff' : 'url(#gasse-ladderGrad)'}
          strokeWidth={hoveredHotspot === 'gasse-ladder' ? '3.2' : '2.5'}
        />
        <path
          d="M792,115 Q792,102 805,98 M822,115 Q822,102 835,98"
          stroke={hoveredHotspot === 'gasse-ladder' ? '#ffffff' : '#00f3ff'}
          strokeWidth="2.5"
        />
        <path
          d="M792,135 H822 M792,160 H822 M792,185 H822 M792,210 H822 M792,235 H822 M792,260 H822 M792,285 H822 M792,310 H822 M792,335 H822 M792,360 H822 M792,385 H822 M792,410 H822 M792,435 H822"
          stroke={hoveredHotspot === 'gasse-ladder' ? '#ffffff' : 'url(#gasse-ladderGrad)'}
          strokeWidth="2"
        />
      </g>

      {/* 7b. Obdachloser NPC im Neon-Karton bei 222/517 (sofern vor dem Spieler) */}
      {renderKartonInScene &&
        renderKartonBoxGroup(
          hoveredHotspot === 'gasse-karton-npc',
          'gasse-karton',
          hotspotProps('gasse-karton-npc')
        )}

      {/* 8. Unterer Straßen-Ausgang zurück nach Downtown (Hotspot) */}
      <g id="gasse-exit-hotspot" {...hotspotProps('gasse-exit')}>
        <rect x="380" y="516" width="240" height="46" fill="transparent" />
        <path
          d="M482,535 L500,549 L518,535"
          fill="none"
          stroke={hoveredHotspot === 'gasse-exit' ? '#ffffff' : '#00f3ff'}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#gasse-glow)"
        />
        <path
          d="M488,526 L500,536 L512,526"
          fill="none"
          stroke={hoveredHotspot === 'gasse-exit' ? '#ffffff' : '#ff007f'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
      </g>

      {/* Regen in der Gasse, falls aktiviert */}
      {isRaining && (
        <g stroke="#8cf2ff" strokeLinecap="round" className="pointer-events-none">
          {[140, 210, 295, 360, 435, 515, 595, 670, 745, 830, 905, 255, 475, 640, 790].map(
            (xPos, idx) => (
              <g key={idx} transform={`translate(${xPos}, 0)`}>
                <line
                  x1="0"
                  y1="0"
                  x2="-5"
                  y2="26"
                  strokeWidth="1.15"
                  opacity="0.45"
                  style={{
                    animation: `gasse-rain-fall ${0.82 + (idx % 4) * 0.16}s linear ${-(idx * 0.21)}s infinite`,
                  }}
                />
              </g>
            )
          )}
        </g>
      )}

      {/* Walk Target Feedback Ring */}
      {walkTarget && (
        <g
          key={walkTarget.key}
          transform={`translate(${walkTarget.x}, ${walkTarget.y})`}
          className="pointer-events-none"
        >
          <ellipse
            cx="0"
            cy="0"
            rx="18"
            ry="8"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="2"
            className="gasse-walk-target-ring"
          />
          <circle cx="0" cy="0" r="3" fill="#00f3ff" opacity="0.85" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        GASSE_HOTSPOTS.map((spot) => {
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

interface GasseKartonForegroundOverlayProps {
  showHotspots?: boolean;
  hoveredHotspot: GasseHotspotId | null;
  onHotspotHover: (id: GasseHotspotId | null) => void;
  onHotspotClick: (id: GasseHotspotId) => void;
  onHotspotContextMenu: (id: GasseHotspotId) => void;
}

export const GasseKartonForegroundOverlay: React.FC<GasseKartonForegroundOverlayProps> = ({
  showHotspots = false,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1000 562"
    className="w-full h-full block select-none pointer-events-none"
    preserveAspectRatio="xMidYMid meet"
  >
    <defs>
      <filter id="gasse-karton-fg-neon-cyan" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3.5" result="blur1" />
        <feGaussianBlur stdDeviation="9" result="blur2" />
        <feMerge>
          <feMergeNode in="blur2" />
          <feMergeNode in="blur1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="gasse-karton-fg-neon-magenta" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.5" result="blur1" />
        <feGaussianBlur stdDeviation="7" result="blur2" />
        <feMerge>
          <feMergeNode in="blur2" />
          <feMergeNode in="blur1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="gasse-karton-fg-eye-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="5" result="blur1" />
        <feGaussianBlur stdDeviation="14" result="blur2" />
        <feMerge>
          <feMergeNode in="blur2" />
          <feMergeNode in="blur1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id="gasse-karton-fg-floor-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#00f3ff" stopOpacity="0" />
      </radialGradient>
    </defs>

    {renderKartonBoxGroup(hoveredHotspot === 'gasse-karton-npc', 'gasse-karton-fg', {
      className: 'cursor-pointer pointer-events-auto',
      onMouseEnter: () => onHotspotHover('gasse-karton-npc'),
      onMouseLeave: () => onHotspotHover(null),
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        onHotspotClick('gasse-karton-npc');
      },
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onHotspotContextMenu('gasse-karton-npc');
      },
    })}

    {showHotspots && (
      <g transform="translate(232, 472)" className="pointer-events-none">
        <circle
          r={hoveredHotspot === 'gasse-karton-npc' ? 18 : 13}
          fill="rgba(0, 242, 255, 0.12)"
          stroke={hoveredHotspot === 'gasse-karton-npc' ? '#ffffff' : '#00f2ff'}
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <circle r="4" fill={hoveredHotspot === 'gasse-karton-npc' ? '#ff0077' : '#00f2ff'} />
      </g>
    )}
  </svg>
);
