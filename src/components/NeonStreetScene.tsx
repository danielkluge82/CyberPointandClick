import React from 'react';

export type SceneHotspotId =
  | 'cafe-door'
  | 'shop-window'
  | 'shop-note'
  | 'parking-barrier'
  | 'streetlamp-front'
  | 'streetlamp-switch'
  | 'right-kiosk'
  | 'top-left-complex'
  | 'taxi-stand'
  | 'taxi-map'
  | 'alley-entrance'
  | 'trash-bin'
  | 'kai-apartment-door'
  | 'manhole-cover';

export interface SceneHotspotDef {
  id: SceneHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const SCENE_HOTSPOTS: SceneHotspotDef[] = [
  {
    id: 'cafe-door',
    label: 'Cyber-Café Eingang',
    standPoint: { x: 175, y: 722 },
    faceDirection: 'left',
    markerPos: { x: 150, y: 590 },
  },
  {
    id: 'shop-window',
    label: 'Elektro-Schaufenster',
    standPoint: { x: 585, y: 520 },
    faceDirection: 'left',
    markerPos: { x: 558, y: 410 },
  },
  {
    id: 'shop-note',
    label: 'Gelbe Notiz (Schaufenster)',
    standPoint: { x: 585, y: 520 },
    faceDirection: 'left',
    markerPos: { x: 599, y: 419 },
  },
  {
    id: 'parking-barrier',
    label: 'Parkhaus-Schranke',
    standPoint: { x: 745, y: 472 },
    faceDirection: 'right',
    markerPos: { x: 755, y: 385 },
  },
  {
    id: 'streetlamp-front',
    label: 'Straßenlaterne',
    standPoint: { x: 588, y: 556 },
    faceDirection: 'right',
    markerPos: { x: 644, y: 406 },
  },
  {
    id: 'streetlamp-switch',
    label: 'Gelber Laternen-Schalter',
    standPoint: { x: 588, y: 556 },
    faceDirection: 'right',
    markerPos: { x: 622, y: 514 },
  },
  {
    id: 'right-kiosk',
    label: 'Nacht-Kiosk Terminal',
    standPoint: { x: 905, y: 412 },
    faceDirection: 'right',
    markerPos: { x: 923, y: 330 },
  },
  {
    id: 'top-left-complex',
    label: 'Wohnblock „ROOMS“',
    standPoint: { x: 165, y: 325 },
    faceDirection: 'left',
    markerPos: { x: 286, y: 260 },
  },
  {
    id: 'kai-apartment-door',
    label: 'Haustür (Kais Wohnung)',
    standPoint: { x: 112, y: 264 },
    faceDirection: 'left',
    markerPos: { x: 108, y: 225 },
  },
  {
    id: 'taxi-stand',
    label: 'Cyber-Taxistand',
    standPoint: { x: 412, y: 502 },
    faceDirection: 'right',
    markerPos: { x: 446, y: 418 },
  },
  {
    id: 'taxi-map',
    label: 'Stadt-Karte (Taxistand)',
    standPoint: { x: 412, y: 502 },
    faceDirection: 'right',
    markerPos: { x: 411, y: 383 },
  },
  {
    id: 'alley-entrance',
    label: 'Seitengasse (Sektor 7)',
    standPoint: { x: 308, y: 398 },
    faceDirection: 'right',
    markerPos: { x: 326, y: 371 },
  },
  {
    id: 'trash-bin',
    label: 'Neon-Mülleimer',
    standPoint: { x: 824, y: 714 },
    faceDirection: 'right',
    markerPos: { x: 878, y: 698 },
  },
  {
    id: 'manhole-cover',
    label: 'Gullideckel',
    standPoint: { x: 526, y: 649 },
    faceDirection: 'right',
    markerPos: { x: 569, y: 637 },
  },
];

interface NeonStreetSceneProps {
  isBarrierOpen: boolean;
  isCafeDoorOpen: boolean;
  isApartmentDoorOpen?: boolean;
  isManholeOpen: boolean;
  hasLampCable: boolean;
  isStreetlampOn: boolean;
  isDrugsGlitchActive?: boolean;
  showHotspots: boolean;
  renderCafeInScene?: boolean;
  hoveredHotspot: SceneHotspotId | null;
  onHotspotHover: (id: SceneHotspotId | null) => void;
  onHotspotClick: (id: SceneHotspotId, e: React.MouseEvent) => void;
  onHotspotContextMenu: (id: SceneHotspotId, e: React.MouseEvent) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

export const NeonStreetScene: React.FC<NeonStreetSceneProps> = ({
  isBarrierOpen,
  isCafeDoorOpen,
  isApartmentDoorOpen = false,
  isManholeOpen,
  hasLampCable,
  isStreetlampOn,
  isDrugsGlitchActive = false,
  showHotspots,
  renderCafeInScene = true,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const hotspotProps = (id: SceneHotspotId) => ({
    className: 'cursor-pointer',
    onMouseEnter: () => onHotspotHover(id),
    onMouseLeave: () => onHotspotHover(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onHotspotClick(id, e);
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onHotspotContextMenu(id, e);
    },
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 850"
      className="w-full h-full block select-none"
    >
      <defs>
        <style>{`
          .scene-bg { fill: #05070f; }
          .scene-cyan-neon { stroke: #00f2ff; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; fill: none; filter: url(#glow-c); }
          .scene-cyan-fine { stroke: #00f2ff; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; fill: none; opacity: 0.8; filter: url(#glow-c); }
          .scene-building-face { fill: #0b0f19; stroke: #00f2ff; stroke-width: 2; stroke-linejoin: round; filter: url(#glow-c); }
          .scene-building-dark { fill: #070a12; stroke: #00f2ff; stroke-width: 2; stroke-linejoin: round; filter: url(#glow-c); }
          .scene-shop-light { fill: #00f2ff; fill-opacity: 0.15; stroke: #00f2ff; stroke-width: 2.5; filter: url(#glow-c); }
          .scene-sign-text { fill: #ff0077; font-family: 'Courier New', Courier, monospace; font-weight: bold; font-size: 38px; text-anchor: middle; filter: url(#glow-p); }
          .scene-food-text { fill: #ff0077; font-family: 'Courier New', Courier, monospace; font-weight: bold; font-size: 52px; letter-spacing: 8px; text-anchor: middle; filter: url(#glow-p); }
          .scene-sidewalk { fill: #0e1326; stroke: #00f2ff; stroke-width: 2.5; stroke-linejoin: round; filter: url(#glow-c); }
          @keyframes cafe-flicker {
            0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { opacity: 1; }
            20%, 24%, 55% { opacity: 0.65; }
          }
          .cafe-neon-flicker {
            animation: cafe-flicker 5.5s infinite;
          }
          @keyframes target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          .walk-target-ring {
            animation: target-ping 0.75s ease-out forwards;
          }
        `}</style>
        <filter id="glow-c" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="glow-p" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="glow-warm" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="windowGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#53fbff" stopOpacity=".32" />
          <stop offset="1" stopColor="#00bfff" stopOpacity=".08" />
        </linearGradient>
        <linearGradient id="cyberGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00f2ff" stopOpacity="0.72" />
          <stop offset="0.52" stopColor="#22d3ee" stopOpacity="0.38" />
          <stop offset="1" stopColor="#ff0077" stopOpacity="0.88" />
        </linearGradient>
        <radialGradient id="poolGlow">
          <stop offset="0" stopColor="#00f2ff" stopOpacity=".28" />
          <stop offset="1" stopColor="#00f2ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lampConeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8cffff" stopOpacity="0.28" />
          <stop offset="0.55" stopColor="#00f2ff" stopOpacity="0.11" />
          <stop offset="1" stopColor="#00f2ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cafeInteriorOpenGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09382e" />
          <stop offset="55%" stopColor="#041f20" />
          <stop offset="100%" stopColor="#0e4a3d" />
        </linearGradient>
        <linearGradient id="cafeSpillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00ffaa" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#00ffaa" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="apartmentInteriorOpenGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c2f4a" />
          <stop offset="55%" stopColor="#143c59" />
          <stop offset="100%" stopColor="#261438" />
        </linearGradient>
        <linearGradient id="apartmentSpillGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#ff0077" stopOpacity="0" />
        </linearGradient>
        <clipPath id="cafe-door-clip">
          <path d="M130,550 Q150,556 170,550 L170,637 Q150,643 130,637 Z" />
        </clipPath>
        <clipPath id="apartment-door-clip">
          <polygon points="100,198 115,205 115,253 100,246" />
        </clipPath>
        <pattern id="isoGridL" width="18" height="22" patternUnits="userSpaceOnUse" patternTransform="skewY(23.5)">
          <rect x="2" y="2" width="11" height="12" fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.2" />
        </pattern>
        <pattern id="isoGridR" width="18" height="22" patternUnits="userSpaceOnUse" patternTransform="skewY(-23.5)">
          <rect x="2" y="2" width="11" height="12" fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.2" />
        </pattern>
        <filter id="taxi-glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="taxi-glow-orange" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="taxi-glass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0051ff" stopOpacity="0.04" />
        </linearGradient>
        <filter id="bin-glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur1" />
          <feGaussianBlur stdDeviation="9" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="bin-glow-pink" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Base Background & Street Polygons */}
      <rect width="1000" height="850" className="scene-bg" />
      <polygon points="360,625 550,555 450,490 320,401 220,445 285,535" fill="#080d19" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
      <polygon points="550,555 740,485 960,565 770,635" fill="#080d19" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
      <polygon points="360,625 550,555 770,635 580,705" fill="#080d19" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
      <polygon points="740,485 930,415 1150,495 960,565" fill="#080d19" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
      <polygon points="360,625 220,445 185,465 325,645" className="scene-sidewalk" />
      <line x1="360" y1="625" x2="220" y2="445" className="scene-cyan-neon" />

      {/* Foreground road extension so bottom street feels seamless */}
      <polygon points="100,720 360,625 580,705 770,635 960,565 1020,860 -20,860" fill="#060a14" opacity="0.65" />

      {/* Street Manhole Cover (569, 637) - Closed & Open States */}
      <g
        id="manhole-cover-hotspot"
        transform="translate(569, 637)"
        {...hotspotProps('manhole-cover')}
      >
        <defs>
          <clipPath id="manhole-pit-clip">
            <ellipse cx="0" cy="0" rx="23.5" ry="10.2" />
          </clipPath>
        </defs>

        {/* Generous invisible hit area covering pit + displaced lid */}
        <ellipse cx={isManholeOpen ? 12 : 0} cy={isManholeOpen ? -3 : 0} rx={isManholeOpen ? 48 : 34} ry={isManholeOpen ? 22 : 17} fill="transparent" />

        {/* Outer steel collar embedded in road */}
        <ellipse
          cx="0"
          cy="0"
          rx="28"
          ry="12.5"
          fill="#050a14"
          stroke={hoveredHotspot === 'manhole-cover' ? '#ffffff' : '#00f2ff'}
          strokeWidth={hoveredHotspot === 'manhole-cover' ? '2.2' : '1.5'}
          opacity="0.95"
        />

        {isManholeOpen ? (
          <>
            {/* Open round shaft opening */}
            <ellipse
              cx="0"
              cy="0"
              rx="23.5"
              ry="10.2"
              fill="#010206"
              stroke={hoveredHotspot === 'manhole-cover' ? '#ffffff' : '#00aacc'}
              strokeWidth="1.2"
            />
            <g clipPath="url(#manhole-pit-clip)">
              {/* Inner curved concrete/steel shaft wall */}
              <path
                d="M -23.5,0 A 23.5,10.2 0 0 1 23.5,0 L 23.5,5.5 A 23.5,10.2 0 0 0 -23.5,5.5 Z"
                fill="#0b172b"
              />
              {/* Faint depth glow & ladder rungs leading down */}
              <ellipse cx="0" cy="7" rx="16" ry="6" fill="#00b8d4" opacity="0.09" />
              <line x1="-6" y1="-4" x2="-6" y2="10" stroke="#184f69" strokeWidth="1.4" />
              <line x1="6" y1="-4" x2="6" y2="10" stroke="#184f69" strokeWidth="1.4" />
              <line x1="-6" y1="0" x2="6" y2="0" stroke="#2684a6" strokeWidth="1.4" />
              <line x1="-6" y1="4.8" x2="6" y2="4.8" stroke="#1b617a" strokeWidth="1.3" />
            </g>

            {/* Displaced lid resting slightly beside the round opening */}
            <g transform="translate(33, -9) rotate(-5)">
              <ellipse cx="1.5" cy="2.5" rx="24.5" ry="10.8" fill="#010207" opacity="0.78" />
              <path
                d="M -23.5,0 A 23.5,10.2 0 0 0 23.5,0 L 23.5,2.8 A 23.5,10.2 0 0 1 -23.5,2.8 Z"
                fill="#070d18"
                stroke="#0088aa"
                strokeWidth="0.9"
              />
              <ellipse
                cx="0"
                cy="0"
                rx="23.5"
                ry="10.2"
                fill="#0c1526"
                stroke={hoveredHotspot === 'manhole-cover' ? '#ffffff' : '#00f2ff'}
                strokeWidth={hoveredHotspot === 'manhole-cover' ? '2' : '1.3'}
              />
              <ellipse cx="0" cy="0" rx="15" ry="6.5" fill="none" stroke="#00f2ff" strokeWidth="0.9" opacity="0.6" />
              <ellipse cx="0" cy="0" rx="5.5" ry="2.4" fill="#070d19" stroke="#00f2ff" strokeWidth="0.8" opacity="0.75" />
              <g stroke="#1b6782" strokeWidth="1" opacity="0.85">
                <line x1="-18" y1="-3.5" x2="-9" y2="-1.8" />
                <line x1="9" y1="1.8" x2="18" y2="3.5" />
                <line x1="-18" y1="3.5" x2="-9" y2="1.8" />
                <line x1="9" y1="-1.8" x2="18" y2="-3.5" />
              </g>
              <rect x="-21.5" y="-1" width="4.5" height="2" rx="0.6" fill="#ff0077" opacity="0.8" />
            </g>
          </>
        ) : (
          /* Closed manhole cover flush with asphalt */
          <g>
            <ellipse
              cx="0"
              cy="0"
              rx="23.5"
              ry="10.2"
              fill="#0c1526"
              stroke={hoveredHotspot === 'manhole-cover' ? '#ffffff' : '#00b8d4'}
              strokeWidth={hoveredHotspot === 'manhole-cover' ? '1.9' : '1.3'}
            />
            <ellipse cx="0" cy="0" rx="15" ry="6.5" fill="none" stroke="#00f2ff" strokeWidth="0.9" opacity="0.6" />
            <ellipse cx="0" cy="0" rx="5.5" ry="2.4" fill="#070d19" stroke="#00f2ff" strokeWidth="0.8" opacity="0.75" />
            <g stroke="#1b6782" strokeWidth="1" opacity="0.85">
              <line x1="-18" y1="-3.5" x2="-9" y2="-1.8" />
              <line x1="9" y1="1.8" x2="18" y2="3.5" />
              <line x1="-18" y1="3.5" x2="-9" y2="1.8" />
              <line x1="9" y1="-1.8" x2="18" y2="-3.5" />
            </g>
            {/* Dark vent slots & crowbar pry-notch */}
            <ellipse cx="0" cy="-4.6" rx="2.6" ry="0.9" fill="#03060e" />
            <ellipse cx="0" cy="4.6" rx="2.6" ry="0.9" fill="#03060e" />
            <rect x="-21.5" y="-1" width="4.5" height="2" rx="0.6" fill="#ff0077" opacity="0.8" />
          </g>
        )}
      </g>

      {/* Top-Left Complex (Interactive Hotspot) */}
      <g id="top-left-complex" {...hotspotProps('top-left-complex')}>
        <g id="tl-back-tower">
          <polygon points="180,68 232,48 284,68 232,88" className="scene-building-dark" />
          <polygon points="180,68 232,88 232,148 180,128" fill="url(#cyberGrad)" stroke="#00f2ff" strokeWidth="2" filter="url(#glow-c)" />
          <polygon points="232,88 284,68 284,128 232,148" className="scene-building-dark" />
          <g className="scene-cyan-fine" opacity="0.7">
            <line x1="193" y1="73" x2="193" y2="133" /><line x1="206" y1="78" x2="206" y2="138" />
            <line x1="219" y1="83" x2="219" y2="143" /><line x1="245" y1="83" x2="245" y2="143" />
            <line x1="258" y1="78" x2="258" y2="138" /><line x1="271" y1="73" x2="271" y2="133" />
          </g>
        </g>

        <g id="tl-left-block">
          <polygon points="104,32 156,10 212,34 160,56" className="scene-building-dark" />
          <polygon points="104,32 160,56 160,80 104,56" className="scene-building-face" />
          <polygon points="160,56 212,34 212,58 160,80" className="scene-building-dark" />
          <polygon points="82,50 104,41 160,65 160,80 186,69 186,104 150,120 82,90" className="scene-building-dark" />
          <polygon points="82,50 150,80 150,268 82,238" className="scene-building-face" />
          <polygon points="150,80 186,64 186,252 150,268" className="scene-building-dark" />
          <polygon points="64,126 78,132 78,188 64,182" fill="#030512" stroke="#ff0077" strokeWidth="2" filter="url(#glow-p)" />
          <g
            fill="#ff0077"
            fontFamily="'Courier New', Courier, monospace"
            fontWeight="bold"
            fontSize="8.5"
            textAnchor="middle"
            filter="url(#glow-p)"
          >
            <text x="71" y="140">R</text>
            <text x="71" y="150">O</text>
            <text x="71" y="160">O</text>
            <text x="71" y="170">M</text>
            <text x="71" y="180">S</text>
          </g>
          <polygon points="88,66 145,91 145,208 88,183" fill="url(#isoGridL)" filter="url(#glow-c)" />
          {/* Left door: Kais Wohnungs-Eingang (Interactive Hotspot mit Hover & Öffnungsanimation) */}
          <g
            id="kai-apartment-door-hotspot"
            className="cursor-pointer"
            onMouseEnter={(e) => {
              e.stopPropagation();
              onHotspotHover('kai-apartment-door');
            }}
            onMouseLeave={(e) => {
              e.stopPropagation();
              onHotspotHover('top-left-complex');
            }}
            onClick={(e) => {
              e.stopPropagation();
              onHotspotClick('kai-apartment-door', e);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onHotspotContextMenu('kai-apartment-door', e);
            }}
          >
            <polygon points="95,192 119,202 119,258 95,248" fill="transparent" />
            {/* Light spill onto sidewalk when apartment entrance door is open */}
            <polygon
              points="100,246 115,253 103,267 86,258"
              fill="url(#apartmentSpillGrad)"
              style={{
                opacity: isApartmentDoorOpen ? 1 : 0,
                transition: 'opacity 450ms ease',
              }}
            />
            {/* Glowing Lobby doorway visible behind the opened door */}
            <polygon
              points="100,198 115,205 115,253 100,246"
              fill="url(#apartmentInteriorOpenGrad)"
              stroke={
                hoveredHotspot === 'kai-apartment-door'
                  ? '#ffffff'
                  : isApartmentDoorOpen
                  ? '#00ff88'
                  : '#00f2ff'
              }
              strokeWidth={hoveredHotspot === 'kai-apartment-door' ? '2.4' : '1.5'}
              filter="url(#glow-c)"
            />
            <g clipPath="url(#apartment-door-clip)">
              {/* Interior lobby strip light visible when open */}
              <line
                x1="106"
                y1="205"
                x2="112"
                y2="208"
                stroke="#ff0077"
                strokeWidth="2.2"
                opacity={isApartmentDoorOpen ? 0.95 : 0}
              />
              <line
                x1="109"
                y1="212"
                x2="109"
                y2="246"
                stroke="#00f2ff"
                strokeWidth="1.2"
                opacity={isApartmentDoorOpen ? 0.75 : 0}
              />
              {/* Swinging door wing */}
              <g
                style={{
                  transformOrigin: '100px 222px',
                  transform: isApartmentDoorOpen ? 'scaleX(0.24) skewY(-18deg)' : 'scaleX(1)',
                  transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <polygon
                  points="100,198 115,205 115,253 100,246"
                  fill={hoveredHotspot === 'kai-apartment-door' ? '#00f2ff' : 'url(#windowGlow)'}
                  fillOpacity={hoveredHotspot === 'kai-apartment-door' ? '0.45' : '0.88'}
                  stroke={hoveredHotspot === 'kai-apartment-door' ? '#ffffff' : '#00f2ff'}
                  strokeWidth={hoveredHotspot === 'kai-apartment-door' ? '2.2' : '1.4'}
                />
                <circle
                  cx="111"
                  cy="228"
                  r="1.3"
                  fill={hoveredHotspot === 'kai-apartment-door' ? '#ffffff' : '#ff0077'}
                />
              </g>
            </g>
          </g>
          <polygon points="121,207 136,214 136,262 121,255" fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.5" filter="url(#glow-c)" />
        </g>

        <g id="tl-mid-connector">
          <polygon points="150,132 186,116 242,140 206,156" className="scene-building-dark" />
          <polygon points="150,132 206,156 206,276 150,252" fill="url(#cyberGrad)" stroke="#00f2ff" strokeWidth="2" filter="url(#glow-c)" />
          <line x1="150" y1="194" x2="206" y2="218" className="scene-cyan-fine" />
        </g>

        <g id="tl-right-wing">
          <polygon points="315,78 360,58 412,82 367,102" className="scene-building-dark" />
          <polygon points="315,78 367,102 367,242 315,218" className="scene-building-face" />
          <polygon points="367,102 412,82 412,222 367,242" className="scene-building-dark" />
          <polygon points="325,78 360,63 402,82 367,97" fill="none" stroke="#00f2ff" strokeWidth="1.5" opacity="0.85" />
          <polygon points="374,116 392,108 392,186 374,194" fill="#030512" stroke="#ff0077" strokeWidth="2" filter="url(#glow-p)" />
          <polygon points="402,142 442,125 442,195 402,212" className="scene-building-dark" />
          <polygon points="410,152 434,142 434,174 410,184" fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.5" filter="url(#glow-c)" />
        </g>

        <g id="tl-front-block">
          <polygon points="206,162 286,128 366,164 286,198" className="scene-building-dark" />
          <polygon points="206,162 286,198 286,356 206,320" className="scene-building-face" />
          <polygon points="286,198 366,164 366,322 286,356" className="scene-building-dark" />
          <polygon points="212,175 280,205 280,338 212,308" fill="url(#isoGridL)" filter="url(#glow-c)" />
          <polygon points="292,205 360,175 360,308 292,338" fill="url(#isoGridR)" filter="url(#glow-c)" />
        </g>

        <g id="tl-central-spire">
          <polygon points="234,34 286,12 338,34 286,56" className="scene-building-dark" />
          <polygon points="244,34 286,17 328,34 286,51" fill="none" stroke="#00f2ff" strokeWidth="1.5" opacity="0.85" />
          <polygon points="234,34 286,56 286,176 234,154" fill="url(#cyberGrad)" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
          <polygon points="286,56 338,34 338,154 286,176" fill="url(#cyberGrad)" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
          <g className="scene-cyan-fine" opacity="0.65">
            <line x1="251" y1="41" x2="251" y2="161" /><line x1="269" y1="49" x2="269" y2="169" />
            <line x1="303" y1="49" x2="303" y2="169" /><line x1="321" y1="41" x2="321" y2="161" />
          </g>
        </g>
      </g>

      {/* Center Building */}
      <polygon points="510,130 510,500 430,445 430,175" className="scene-building-face" />
      <polygon points="430,175 430,445 350,390 350,220" className="scene-building-face" />
      <polygon points="510,130 510,500 680,450 680,150" className="scene-building-face" />
      <g fill="url(#windowGlow)" filter="url(#glow-c)">
        <polygon points="530,178 660,198 660,230 530,210" />
        <polygon points="530,228 660,248 660,280 530,260" />
        <polygon points="530,278 660,298 660,330 530,310" />
      </g>
      <g fill="#00f2ff" opacity=".7" filter="url(#glow-warm)">
        <circle cx="547" cy="194" r="3" /><circle cx="647" cy="214" r="3" />
        <circle cx="548" cy="244" r="3" /><circle cx="648" cy="264" r="3" />
        <circle cx="548" cy="294" r="3" /><circle cx="648" cy="314" r="3" />
      </g>
      <g className="scene-cyan-fine">
        <polygon points="530,178 660,198 660,230 530,210" />
        <polygon points="530,228 660,248 660,280 530,260" />
        <polygon points="530,278 660,298 660,330 530,310" />
        <line x1="570" y1="184" x2="570" y2="319" />
        <line x1="615" y1="191" x2="615" y2="326" />
      </g>

      {/* Shop Window Hotspot */}
      <g id="shop-window-hotspot" {...hotspotProps('shop-window')}>
        <polygon
          points="530,335 660,355 660,443 530,485"
          className="scene-shop-light"
          stroke={hoveredHotspot === 'shop-window' ? '#ffffff' : undefined}
        />
        <g opacity=".55" fill="#b9ffff" filter="url(#glow-c)">
          <polygon points="536,342 576,348 576,469 536,482" />
          <polygon points="586,350 654,360 654,425 586,445" />
        </g>
        <g className="scene-cyan-fine"><line x1="580" y1="343" x2="580" y2="467" /></g>
        <circle cx="569" cy="408" r="3" fill="#fff6ae" filter="url(#glow-warm)" />
        {/* Interactive yellow note taped to shop window */}
        <g
          id="shop-note-hotspot"
          className="cursor-pointer"
          onMouseEnter={(e) => {
            e.stopPropagation();
            onHotspotHover('shop-note');
          }}
          onMouseLeave={(e) => {
            e.stopPropagation();
            onHotspotHover('shop-window');
          }}
          onClick={(e) => {
            e.stopPropagation();
            onHotspotClick('shop-note', e);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onHotspotContextMenu('shop-note', e);
          }}
        >
          <rect x="583" y="401" width="30" height="36" fill="transparent" />
          <polygon
            points="589,414 605,409 609,424 593,429"
            fill={hoveredHotspot === 'shop-note' ? '#fff36b' : '#ffeb3b'}
            stroke={hoveredHotspot === 'shop-note' ? '#ffffff' : '#00f2ff'}
            strokeWidth={hoveredHotspot === 'shop-note' ? '1.6' : '0.8'}
            opacity="0.96"
          />
          <line x1="592" y1="417" x2="603" y2="414" stroke="#1b1404" strokeWidth="1" opacity="0.7" />
          <line x1="593" y1="421" x2="604" y2="418" stroke="#a8004f" strokeWidth="1" opacity="0.8" />
        </g>
      </g>

      {/* Parking Building */}
      <polygon points="680,450 680,40 850,0 850,400" className="scene-building-face" />
      <g fill="url(#windowGlow)" filter="url(#glow-c)">
        <polygon points="700,105 830,75 830,105 700,135" />
        <polygon points="700,155 830,125 830,155 700,185" />
        <polygon points="700,205 830,175 830,205 700,235" />
        <polygon points="700,255 830,225 830,255 700,285" />
      </g>
      <g fill="#00f2ff" opacity=".7" filter="url(#glow-warm)">
        <circle cx="715" cy="120" r="3" /><circle cx="815" cy="90" r="3" />
        <circle cx="715" cy="170" r="3" /><circle cx="815" cy="140" r="3" />
        <circle cx="715" cy="220" r="3" /><circle cx="815" cy="190" r="3" />
        <circle cx="715" cy="270" r="3" /><circle cx="815" cy="240" r="3" />
      </g>
      <g className="scene-cyan-fine">
        <polygon points="700,105 830,75 830,105 700,135" />
        <polygon points="700,155 830,125 830,155 700,185" />
        <polygon points="700,205 830,175 830,205 700,235" />
        <polygon points="700,255 830,225 830,255 700,285" />
        <line x1="740" y1="116" x2="740" y2="266" />
        <line x1="785" y1="106" x2="785" y2="256" />
      </g>

      {/* Parking Entrance & Animated Barrier Hotspot */}
      <g id="parking-entrance" {...hotspotProps('parking-barrier')}>
        <polygon
          points="700,315 830,285 830,406 700,444"
          fill="#03050c"
          stroke={hoveredHotspot === 'parking-barrier' ? '#ffffff' : '#00f2ff'}
          strokeWidth="3"
          filter="url(#glow-c)"
        />
        <polygon points="700,315 830,285 812,306 700,332" fill="#0a1226" stroke="#00f2ff" strokeWidth="1.5" opacity="0.8" />
        <polygon points="830,285 830,406 812,396 812,306" fill="#070d1c" stroke="#00f2ff" strokeWidth="1.5" opacity="0.8" />
        <g stroke="#00f2ff" strokeWidth="1.5" opacity="0.65" filter="url(#glow-c)">
          <line x1="702" y1="323" x2="828" y2="294" />
          <line x1="702" y1="331" x2="828" y2="302" />
          <line x1="702" y1="339" x2="828" y2="310" />
        </g>
        <g
          fill="none"
          stroke={isBarrierOpen ? '#00ff88' : '#ff0077'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow-p)"
        >
          <polyline points="755,365 768,354 780,358" />
          <polyline points="755,378 768,367 780,371" />
        </g>
        {/* Scanner post */}
        <polygon points="706,396 716,393 716,439 706,442" fill="#0b0f19" stroke="#00f2ff" strokeWidth="2" filter="url(#glow-c)" />
        <circle cx="711" cy="402" r="2.8" fill={isBarrierOpen ? '#00ff88' : '#ff0077'} filter="url(#glow-p)" />
        {/* Animated Barrier Arm pivoting at (716, 402) */}
        <g
          style={{
            transformOrigin: '716px 402px',
            transform: isBarrierOpen ? 'rotate(-68deg)' : 'rotate(0deg)',
            transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <line x1="716" y1="402" x2="778" y2="384" stroke={isBarrierOpen ? '#00ff88' : '#ff0077'} strokeWidth="3.5" strokeLinecap="round" filter="url(#glow-p)" />
          <line x1="728" y1="398.5" x2="740" y2="395" stroke="#ffffff" strokeWidth="3.5" />
          <line x1="752" y1="391.5" x2="764" y2="388" stroke="#ffffff" strokeWidth="3.5" />
        </g>
      </g>

      {/* Right Building (Hotspot) */}
      <g id="right-building" {...hotspotProps('right-kiosk')}>
        <polygon points="885,95 945,112 975,103 915,86" className="scene-building-dark" />
        <polygon points="885,95 945,112 945,165 885,148" className="scene-building-face" />
        <polygon points="945,112 975,103 975,156 945,165" className="scene-building-dark" />
        <polygon points="895,112 935,124 935,146 895,134" fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.5" filter="url(#glow-c)" />
        <polygon points="850,140 885,130 885,148 945,165 975,156 995,162 995,358 850,400" className="scene-building-face" />
        <polygon points="995,162 1020,175 1020,365 995,358" className="scene-building-dark" />
        <g fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.5" filter="url(#glow-c)">
          <polygon points="892,188 920,180 920,222 892,230" />
          <polygon points="928,178 956,170 956,212 928,220" />
        </g>
        <g className="scene-cyan-fine">
          <line x1="906" y1="184" x2="906" y2="226" />
          <line x1="942" y1="174" x2="942" y2="216" />
        </g>
        <g stroke="#ff0077" strokeWidth="2" fill="#030512" filter="url(#glow-p)">
          <polygon points="860,185 882,179 882,235 860,241" />
          <polygon points="965,172 987,166 987,212 965,218" />
        </g>
        <g stroke="#ff0077" strokeWidth="1.5" fill="none" filter="url(#glow-p)" opacity="0.85">
          <path d="M866,198 L876,195 M866,208 L874,206 M868,218 L876,222" />
          <path d="M971,182 L981,179 M971,192 L979,190 M971,202 L981,199" />
        </g>
        <path d="M 852,262 L 992,222 L 1006,246 Q 930,275 864,288 Z" fill="#0d1324" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
        <path d="M 864,288 Q 876,296 888,281 Q 902,289 916,273 Q 932,281 946,265 Q 962,273 976,256 Q 992,263 1006,246" fill="none" stroke="#00f2ff" strokeWidth="2" filter="url(#glow-c)" />
        <polygon points="865,305 898,295 898,358 865,368" className="scene-shop-light" />
        <polygon points="948,281 984,270 984,332 948,343" className="scene-shop-light" />
        <polygon
          points="908,292 938,283 938,374 908,383"
          fill="#070a12"
          stroke={hoveredHotspot === 'right-kiosk' ? '#ffffff' : '#ff0077'}
          strokeWidth="2"
          filter="url(#glow-p)"
        />
        <polygon points="913,298 933,292 933,332 913,338" fill="url(#windowGlow)" stroke="#00f2ff" strokeWidth="1.5" filter="url(#glow-c)" />
      </g>

      {/* Ground Light Pools & Building Neon Strips */}
      <ellipse cx="455" cy="500" rx="100" ry="28" fill="url(#poolGlow)" />
      <ellipse cx="638" cy="490" rx="115" ry="30" fill="url(#poolGlow)" />
      <g filter="url(#glow-c)" stroke="#8cffff" strokeWidth="4" strokeLinecap="round">
        <line x1="522" y1="153" x2="570" y2="160" />
        <line x1="622" y1="168" x2="665" y2="175" />
      </g>
      <g filter="url(#glow-p)" stroke="#ff0077" strokeWidth="3" strokeLinecap="round">
        <line x1="350" y1="236" x2="350" y2="268" />
        <line x1="430" y1="188" x2="430" y2="220" />
      </g>

      {/* Main Sidewalk */}
      <polygon points="350,390 430,445 510,500 680,450 850,400 995,358 1060,370 930,415 740,485 550,555 450,490 320,401" className="scene-sidewalk" />
      <g className="scene-cyan-fine" opacity="0.85">
        <line x1="704" y1="443" x2="765" y2="476" />
        <line x1="826" y1="407" x2="885" y2="432" />
      </g>
      <line x1="320" y1="401" x2="450" y2="490" className="scene-cyan-neon" />
      <line x1="450" y1="490" x2="550" y2="555" className="scene-cyan-neon" />
      <line x1="550" y1="555" x2="740" y2="485" className="scene-cyan-neon" />
      <line x1="740" y1="485" x2="930" y2="415" className="scene-cyan-neon" />
      <line x1="930" y1="415" x2="1060" y2="370" className="scene-cyan-neon" />

      {/* Taxi Stand (mittig an der linken Wand des mittleren Gebäudes, an die Gebäude-Isometrie & Bordsteinkante angepasst) */}
      <g
        id="taxi-stand"
        transform="translate(278, 289) scale(0.36, 0.427)"
        {...hotspotProps('taxi-stand')}
      >
        {/* Plattform / Bordstein */}
        <polygon
          points="140,270 540,501 620,481 220,250"
          fill="#131b2e"
          stroke={hoveredHotspot === 'taxi-stand' ? '#ffffff' : '#00f3ff'}
          strokeWidth="2.5"
          filter="url(#taxi-glow-cyan)"
        />
        <line
          x1="140"
          y1="270"
          x2="540"
          y2="501"
          stroke="#ff6a00"
          strokeWidth="2"
          strokeDasharray="12,8"
          filter="url(#taxi-glow-orange)"
        />

        {/* Rückwand */}
        <polygon
          points="220,30 520,203 520,463 220,290"
          fill="url(#taxi-glass-grad)"
          stroke="#00f3ff"
          strokeWidth="2"
          opacity="0.85"
        />

        {/* Vertikalstreben der Rückwand */}
        <line x1="320" y1="88" x2="320" y2="348" stroke="#00f3ff" strokeWidth="2" opacity="0.7" />
        <line x1="420" y1="145" x2="420" y2="405" stroke="#00f3ff" strokeWidth="2" opacity="0.7" />

        {/* Digitales Info-Display / Stadt-Karte in der Rückwand (hebt sich bei Hover leicht ab) */}
        <g
          id="taxi-map-display"
          className="cursor-pointer"
          style={{
            transform: hoveredHotspot === 'taxi-map' ? 'translate(-4px, -6px)' : 'translate(0px, 0px)',
            transition: 'transform 0.18s ease-out',
          }}
          onMouseEnter={(e) => {
            e.stopPropagation();
            onHotspotHover('taxi-map');
          }}
          onMouseLeave={(e) => {
            e.stopPropagation();
            onHotspotHover('taxi-stand');
          }}
          onClick={(e) => {
            e.stopPropagation();
            onHotspotClick('taxi-map', e);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onHotspotContextMenu('taxi-map', e);
          }}
        >
          {/* Großzügigere Hitbox für leichteres Zielen */}
          <polygon points="328,136 412,184 412,302 328,254" fill="transparent" />
          <polygon
            points="335,145 405,185 405,295 335,255"
            fill={hoveredHotspot === 'taxi-map' ? '#132845' : '#0d192b'}
            stroke={hoveredHotspot === 'taxi-map' ? '#ffffff' : '#00f3ff'}
            strokeWidth={hoveredHotspot === 'taxi-map' ? '2.8' : '1.5'}
            filter="url(#taxi-glow-cyan)"
          />
          <line x1="345" y1="168" x2="395" y2="197" stroke="#ff6a00" strokeWidth="3" />
          <line x1="345" y1="185" x2="395" y2="214" stroke="#00f3ff" strokeWidth="2" opacity="0.85" />
          <line x1="345" y1="200" x2="380" y2="220" stroke="#00f3ff" strokeWidth="2" opacity="0.85" />
          <ellipse
            cx="385"
            cy="252"
            rx="7"
            ry="11"
            transform="rotate(30 385 252)"
            fill="none"
            stroke="#ff6a00"
            strokeWidth="2"
          />
        </g>

        {/* Sitzbank */}
        <g id="bench">
          <polygon points="255,275 265,281 265,311 255,305" fill="#1b263b" stroke="#00f3ff" strokeWidth="1.5" />
          <polygon points="475,402 485,408 485,438 475,432" fill="#1b263b" stroke="#00f3ff" strokeWidth="1.5" />
          <polygon
            points="235,263 505,419 475,427 205,271"
            fill="#111927"
            stroke="#00f3ff"
            strokeWidth="2"
            filter="url(#taxi-glow-cyan)"
          />
          <line x1="205" y1="271" x2="475" y2="427" stroke="#ff6a00" strokeWidth="2" />
        </g>

        {/* Hinterer linker Pfosten */}
        <polygon
          points="205,21 220,30 220,290 205,281"
          fill="#0f172a"
          stroke="#00f3ff"
          strokeWidth="2.5"
          filter="url(#taxi-glow-cyan)"
        />

        {/* Vorderer rechter Hauptpfosten */}
        <polygon
          points="520,203 555,223 555,483 520,463"
          fill="#0f172a"
          stroke="#00f3ff"
          strokeWidth="3"
          filter="url(#taxi-glow-cyan)"
        />
        <polygon
          points="555,223 595,213 595,473 555,483"
          fill="#090f1d"
          stroke="#00f3ff"
          strokeWidth="2.5"
          filter="url(#taxi-glow-cyan)"
        />
        <line
          x1="537"
          y1="225"
          x2="537"
          y2="460"
          stroke="#ff6a00"
          strokeWidth="3"
          filter="url(#taxi-glow-orange)"
        />

        {/* Schräges Cyberpunk-Dach */}
        <polygon
          points="135,55 435,228 595,188 295,15"
          fill="#0b1320"
          stroke="#ff6a00"
          strokeWidth="3"
          filter="url(#taxi-glow-orange)"
        />
        <polygon points="435,228 595,188 595,213 435,253" fill="#131e33" stroke="#ff6a00" strokeWidth="2.5" />
        <polyline
          points="135,75 435,248 595,208"
          fill="none"
          stroke="#00f3ff"
          strokeWidth="3"
          filter="url(#taxi-glow-cyan)"
        />

        {/* Leiterbahn-Muster auf dem Dach */}
        <polyline points="210,70 300,122 330,120 420,172" fill="none" stroke="#00f3ff" strokeWidth="2" opacity="0.85" />
        <circle cx="420" cy="172" r="3.5" fill="#00f3ff" />
        <polyline points="250,55 340,107 370,105 460,157" fill="none" stroke="#ff6a00" strokeWidth="2" opacity="0.85" />
        <circle cx="460" cy="157" r="3.5" fill="#ff6a00" />

        {/* TAXI-Schild umgeklappt nach links am Hauptpfosten (parallel zur rechten Achse, Steigung -0.25) */}
        <g id="taxi-sign">
          <line x1="520" y1="262" x2="500" y2="267" stroke="#00f3ff" strokeWidth="3" />
          <line x1="520" y1="312" x2="500" y2="317" stroke="#00f3ff" strokeWidth="3" />
          <polygon
            points="390,280 400,270 490,247.5 500,252.5 500,327.5 490,337.5 400,360 390,355"
            fill="#090d16"
            stroke={hoveredHotspot === 'taxi-stand' ? '#ffffff' : '#00f3ff'}
            strokeWidth="2.5"
            filter="url(#taxi-glow-cyan)"
          />
          <polygon
            points="395,284 403,275 486,254 494,258 494,323 486,332 403,352 395,348"
            fill="none"
            stroke="#ff6a00"
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="0"
            transform="matrix(0.97, -0.2425, 0, 1.05, 445, 315)"
            fontFamily="'Courier New', Courier, monospace"
            fontSize="31"
            fontWeight="bold"
            fill="#ff6a00"
            textAnchor="middle"
            letterSpacing="2"
            filter="url(#taxi-glow-orange)"
          >
            TAXI
          </text>
        </g>
      </g>

      {/* Upper-Left Street & Sidewalk Segments */}
      <polygon points="220,445 320,401 190,312 90,356" fill="#080d19" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
      <line x1="220" y1="445" x2="90" y2="356" className="scene-cyan-neon" />
      <line x1="320" y1="401" x2="190" y2="312" className="scene-cyan-neon" />
      <line x1="190" y1="312" x2="90" y2="356" className="scene-cyan-neon" />
      <polygon points="220,445 185,465 45,371 90,356" className="scene-sidewalk" />
      <line x1="220" y1="445" x2="90" y2="356" className="scene-cyan-neon" />
      <polygon points="90,356 190,312 60,223 -40,267" fill="#080d19" stroke="#00f2ff" strokeWidth="2.5" strokeLinejoin="round" filter="url(#glow-c)" />
      <line x1="90" y1="356" x2="-40" y2="267" className="scene-cyan-neon" />
      <line x1="190" y1="312" x2="60" y2="223" className="scene-cyan-neon" />
      <line x1="60" y1="223" x2="-40" y2="267" className="scene-cyan-neon" />
      <polygon points="90,356 45,371 -95,277 -40,267" className="scene-sidewalk" />
      <line x1="90" y1="356" x2="-40" y2="267" className="scene-cyan-neon" />

      {/* Alleyway Entrance & Directional Neon Arrow at ~(311, 395) leading NE into Gasse */}
      <g id="alley-entrance-hotspot" {...hotspotProps('alley-entrance')}>
        {/* Subtle alley recess glow between Top-Left Complex and Center Building */}
        <polygon
          points="286,356 346,332 346,386 320,401"
          fill="#030712"
          opacity="0.88"
        />
        <line
          x1="296"
          y1="364"
          x2="342"
          y2="345"
          stroke={hoveredHotspot === 'alley-entrance' ? '#ffffff' : '#00f2ff'}
          strokeWidth="1.3"
          opacity={hoveredHotspot === 'alley-entrance' ? 0.95 : 0.45}
          filter="url(#glow-c)"
        />
        <line
          x1="316"
          y1="396"
          x2="344"
          y2="383"
          stroke={hoveredHotspot === 'alley-entrance' ? '#ffffff' : '#ff0077'}
          strokeWidth="1.3"
          opacity={hoveredHotspot === 'alley-entrance' ? 0.95 : 0.55}
          filter="url(#glow-p)"
        />
        {/* Generous clickable hit target at (311, 395) alley entrance */}
        <polygon points="282,350 348,326 350,396 312,414 282,394" fill="transparent" />

        {/* Pulsing cyberpunk directional chevrons pointing NE into the alley */}
        <g transform="translate(324, 372) rotate(-25)" filter="url(#glow-c)">
          <path
            d="M -6,-7 L 2,0 L -6,7"
            fill="none"
            stroke={hoveredHotspot === 'alley-entrance' ? '#ffffff' : '#00f2ff'}
            strokeWidth={hoveredHotspot === 'alley-entrance' ? '2.6' : '2'}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 2,-7 L 10,0 L 2,7"
            fill="none"
            stroke={hoveredHotspot === 'alley-entrance' ? '#ffffff' : '#ff0077'}
            strokeWidth={hoveredHotspot === 'alley-entrance' ? '2.6' : '2'}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.92"
          />
        </g>
      </g>

      {/* Streetlamps (Lamp 1 is interactive hotspot with toggleable yellow switch) */}
      <g filter="url(#glow-warm)" className="pointer-events-none">
        <ellipse
          cx="628"
          cy="538"
          rx="42"
          ry="13"
          fill="#00f2ff"
          style={{
            opacity: isStreetlampOn ? 0.2 : 0,
            transition: 'opacity 260ms ease',
          }}
        />
        <polygon
          points="634,409 654,409 688,539 596,539"
          fill="url(#lampConeGrad)"
          style={{
            opacity: isStreetlampOn ? 1 : 0,
            transition: 'opacity 260ms ease',
          }}
        />
        <ellipse cx="945" cy="408" rx="20" ry="6" fill="#00f2ff" opacity=".11" />
      </g>
      <g id="streetlamp-front-hotspot" {...hotspotProps('streetlamp-front')}>
        {/* Generous invisible hit area for easy clicking on the lamp post/head without overlapping shop-note */}
        <rect x="614" y="395" width="46" height="155" fill="transparent" />
        <g
          fill="none"
          stroke={
            hoveredHotspot === 'streetlamp-front'
              ? '#ffffff'
              : isStreetlampOn
              ? '#8cffff'
              : '#2b5e73'
          }
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={isStreetlampOn ? 'url(#glow-c)' : undefined}
        >
          <path d="M622 538 L622 421 Q622 408 635 408 L646 408" />
        </g>

        {/* Cable maintenance hatch below the yellow switch */}
        <rect
          x="619"
          y="526"
          width="6"
          height="9"
          rx="1"
          fill={hasLampCable ? '#030812' : '#0b2236'}
          stroke={hasLampCable ? '#1e4a5f' : '#00f2ff'}
          strokeWidth="1"
        />

        {/* Lamp hood & bulb */}
        <g
          fill={isStreetlampOn ? '#cfffff' : '#0b1424'}
          stroke={
            hoveredHotspot === 'streetlamp-front'
              ? '#ffffff'
              : isStreetlampOn
              ? '#00f2ff'
              : '#2b5e73'
          }
          strokeWidth="2.5"
          filter={isStreetlampOn ? 'url(#glow-c)' : undefined}
        >
          <path d="M635 403 L652 403 L656 409 L632 409 Z" />
        </g>
        <g
          fill={isStreetlampOn ? '#d9ffff' : '#122236'}
          opacity={isStreetlampOn ? 0.92 : 0.65}
          filter={isStreetlampOn ? 'url(#glow-warm)' : undefined}
        >
          <circle cx="644" cy="406" r={isStreetlampOn ? 4 : 2.8} />
        </g>

        {/* Interactive Yellow Switch on the lamp pole */}
        <g
          id="streetlamp-switch-hotspot"
          className="cursor-pointer"
          onMouseEnter={(e) => {
            e.stopPropagation();
            onHotspotHover('streetlamp-switch');
          }}
          onMouseLeave={(e) => {
            e.stopPropagation();
            onHotspotHover('streetlamp-front');
          }}
          onClick={(e) => {
            e.stopPropagation();
            onHotspotClick('streetlamp-switch', e);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onHotspotContextMenu('streetlamp-switch', e);
          }}
        >
          {/* Generous hit target around the yellow switch */}
          <rect x="607" y="497" width="30" height="32" fill="transparent" />
          <rect
            x="617"
            y="506"
            width="10"
            height="16"
            rx="1.5"
            fill={isStreetlampOn ? '#ffbb00' : '#9c6b00'}
            stroke={hoveredHotspot === 'streetlamp-switch' ? '#ffffff' : '#00f2ff'}
            strokeWidth={hoveredHotspot === 'streetlamp-switch' ? '1.8' : '1.2'}
          />
          {/* Rocker position indicator (up = ON, down = OFF) */}
          <rect
            x="619"
            y={isStreetlampOn ? 508 : 515}
            width="6"
            height="5"
            rx="0.8"
            fill={isStreetlampOn ? '#fff7b2' : '#ffcf4d'}
            opacity={isStreetlampOn ? 0.95 : 0.75}
          />
        </g>
      </g>

      {/* Lamp 2 (right) */}
      <g fill="none" stroke="#8cffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow-c)">
        <path d="M945 408 L945 304 Q945 293 956 293 L965 293" />
      </g>
      <g fill="#cfffff" stroke="#00f2ff" strokeWidth="2.5" filter="url(#glow-c)">
        <path d="M956 288 L972 288 L976 294 L953 294 Z" />
      </g>
      <g fill="#00f2ff" opacity=".75" filter="url(#glow-warm)">
        <circle cx="964" cy="291" r="3" />
      </g>

      {/* Vertical PARKING Sign */}
      <g transform="translate(690, 160)">
        <polygon points="0,0 60,10 60,300 0,290" fill="#030512" stroke="#ff0077" strokeWidth="3" filter="url(#glow-p)" />
        <g className="scene-sign-text">
          <text x="30" y="45">P</text><text x="30" y="85">A</text><text x="30" y="125">R</text>
          <text x="30" y="165">K</text><text x="30" y="205">I</text><text x="30" y="245">N</text>
          <text x="30" y="282">G</text>
        </g>
      </g>

      {/* Ground Pool Glow under Cafe always stays on ground */}
      <ellipse cx="150" cy="692" rx="155" ry="32" fill="url(#poolGlow)" />

      {/* Foreground Left Building: CAFE (renders here when player is in front, or hit-area only when player is behind) */}
      <g id="food-building" {...hotspotProps('cafe-door')}>
        {renderCafeInScene ? (
          <>
            <path d="M 5,632 Q 150,678 295,632 L 295,678 Q 150,724 5,678 Z" className="scene-building-dark" />
            <path d="M 5,655 Q 150,701 295,655" className="scene-cyan-fine" opacity="0.55" />
            <path d="M 11,495 Q 150,539 289,495 L 289,632 Q 150,676 11,632 Z" className="scene-building-face" />
            <path
              d="M 17,504 Q 150,546 283,504 L 283,623 Q 150,665 17,623 Z"
              fill={isCafeDoorOpen ? '#00ffaa' : 'url(#windowGlow)'}
              fillOpacity={isCafeDoorOpen ? '0.24' : undefined}
              stroke="#00f2ff"
              strokeWidth="2"
              filter="url(#glow-c)"
            />
            <g className="scene-cyan-fine">
              <line x1="65" y1="518" x2="65" y2="637" /><line x1="120" y1="524" x2="120" y2="643" />
              <line x1="180" y1="524" x2="180" y2="643" /><line x1="235" y1="518" x2="235" y2="637" />
              <path d="M 17,564 Q 150,606 283,564" />
            </g>
            <g fill="#00f2ff" opacity=".7" filter="url(#glow-warm)">
              <circle cx="40" cy="540" r="2.5" /><circle cx="150" cy="552" r="3" /><circle cx="260" cy="540" r="2.5" />
              <circle cx="92" cy="608" r="2.5" /><circle cx="208" cy="608" r="2.5" />
            </g>
            <path d="M 16,408 Q 150,450 284,408 L 284,495 Q 150,537 16,495 Z" className="scene-building-dark" />
            <path d="M 16,408 Q 150,374 284,408" fill="#0d1324" stroke="#00f2ff" strokeWidth="2" filter="url(#glow-c)" />
            <g className="scene-cyan-fine" opacity="0.45">
              <line x1="80" y1="424" x2="80" y2="511" /><line x1="150" y1="429" x2="150" y2="516" /><line x1="220" y1="424" x2="220" y2="511" />
            </g>
            <g id="food-sign" className="cafe-neon-flicker">
              <line x1="54" y1="396" x2="54" y2="414" stroke="#00f2ff" strokeWidth="3" filter="url(#glow-c)" />
              <line x1="246" y1="396" x2="246" y2="414" stroke="#00f2ff" strokeWidth="3" filter="url(#glow-c)" />
              <path
                d="M 36,346 Q 150,376 264,346 L 264,398 Q 150,428 36,398 Z"
                fill={isDrugsGlitchActive ? '#061409' : '#030512'}
                stroke={isDrugsGlitchActive ? '#39ff14' : '#ff0077'}
                strokeWidth="3"
                filter="url(#glow-p)"
              />
              {isDrugsGlitchActive ? (
                <g transform="translate(2, -1) skewX(-6)">
                  <text
                    x="151"
                    y="392"
                    className="scene-food-text"
                    style={{
                      fill: '#39ff14',
                      fontSize: '37px',
                      letterSpacing: '2.5px',
                    }}
                  >
                    DRUGS
                  </text>
                </g>
              ) : (
                <text
                  x="154"
                  y="394"
                  className="scene-food-text"
                  style={{ fontSize: '44px', letterSpacing: '7px' }}
                >
                  CAFE
                </text>
              )}
            </g>
            <g id="cafe-door" filter="url(#glow-c)">
              {/* Warm light spill onto sidewalk when door stands open */}
              <polygon
                points="126,645 174,645 198,676 102,676"
                fill="url(#cafeSpillGrad)"
                style={{
                  opacity: isCafeDoorOpen ? 1 : 0,
                  transition: 'opacity 450ms ease',
                }}
              />
              <path
                d="M124,544 Q150,552 176,544 L176,644 Q150,652 124,644 Z"
                fill="#030916"
                fillOpacity=".92"
                stroke={hoveredHotspot === 'cafe-door' ? '#ffffff' : isCafeDoorOpen ? '#00ff88' : '#00f2ff'}
                strokeWidth="2.5"
              />
              <g clipPath="url(#cafe-door-clip)">
                {/* Glowing interior visible behind sliding doors */}
                <path
                  d="M130,550 Q150,556 170,550 L170,637 Q150,643 130,637 Z"
                  fill="url(#cafeInteriorOpenGrad)"
                />
                <rect x="135" y="562" width="30" height="3" rx="1" fill="#00ffaa" opacity={isCafeDoorOpen ? 0.9 : 0.25} />
                <line x1="142" y1="572" x2="142" y2="636" stroke="#00f2ff" strokeWidth="1" opacity={isCafeDoorOpen ? 0.45 : 0.15} />
                <line x1="158" y1="572" x2="158" y2="636" stroke="#ff0077" strokeWidth="1" opacity={isCafeDoorOpen ? 0.55 : 0.15} />
                <ellipse cx="150" cy="616" rx="14" ry="18" fill="#00ffaa" opacity={isCafeDoorOpen ? 0.22 : 0.04} />

                {/* Left sliding door wing */}
                <g
                  style={{
                    transform: isCafeDoorOpen ? 'translateX(-17px)' : 'translateX(0px)',
                    transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <path
                    d="M130,550 Q140,553 150,553 L150,640 Q140,640 130,637 Z"
                    fill={isCafeDoorOpen ? '#00ffaa' : 'url(#windowGlow)'}
                    fillOpacity={isCafeDoorOpen ? '.42' : '.58'}
                    stroke="#00bfff"
                    strokeWidth="1.5"
                  />
                  <line x1="146" y1="588" x2="146" y2="606" stroke="#8cffff" strokeWidth="1.8" strokeLinecap="round" />
                </g>

                {/* Right sliding door wing */}
                <g
                  style={{
                    transform: isCafeDoorOpen ? 'translateX(17px)' : 'translateX(0px)',
                    transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <path
                    d="M150,553 Q160,553 170,550 L170,637 Q160,640 150,640 Z"
                    fill={isCafeDoorOpen ? '#00ffaa' : 'url(#windowGlow)'}
                    fillOpacity={isCafeDoorOpen ? '.42' : '.58'}
                    stroke="#00bfff"
                    strokeWidth="1.5"
                  />
                  <line x1="154" y1="588" x2="154" y2="606" stroke="#8cffff" strokeWidth="1.8" strokeLinecap="round" />
                </g>
              </g>
              {/* Automatic door sensor mounted on the right door frame */}
              <circle
                cx="175"
                cy="596"
                r="3.2"
                fill="#00ff88"
                stroke="#030916"
                strokeWidth="1"
              />
              <path d="M121,646 Q150,654 179,646" fill="none" stroke={isCafeDoorOpen ? '#00ff88' : '#00f2ff'} strokeWidth="2" />
            </g>
          </>
        ) : (
          /* Invisible click hit-target when Cafe visual is in foreground overlay layer */
          <path d="M 5,344 L 295,344 L 295,678 Q 150,724 5,678 Z" fill="transparent" />
        )}
      </g>

      {/* Foreground Right: Neon Trash Bin Hotspot (from M_lleimer_b3321aed.svg) */}
      <g
        id="trash-bin-hotspot"
        transform="translate(841, 648) scale(0.185)"
        {...hotspotProps('trash-bin')}
      >
        <rect x="92" y="105" width="216" height="330" fill="transparent" />
        <ellipse cx="200" cy="404" rx="102" ry="42" fill="#02040a" opacity="0.72" />
        <ellipse cx="200" cy="402" rx="92" ry="36" fill="#00f3ff" opacity={hoveredHotspot === 'trash-bin' ? 0.2 : 0.08} />
        <g
          stroke={hoveredHotspot === 'trash-bin' ? '#ffffff' : '#00f3ff'}
          strokeWidth={hoveredHotspot === 'trash-bin' ? '3.2' : '2.5'}
          fill="#06080d"
          filter="url(#bin-glow-cyan)"
          strokeLinejoin="round"
        >
          <path d="M 118 375 A 82 41 0 0 0 282 375 L 282 388 A 82 41 0 0 1 118 388 Z" />
          <path d="M 122 195 L 122 375 A 78 39 0 0 0 278 375 L 278 195 Z" />
          <line x1="138" y1="215" x2="138" y2="389" strokeWidth="1.8" />
          <line x1="165" y1="227" x2="165" y2="404" strokeWidth="1.8" />
          <line x1="200" y1="233" x2="200" y2="412" strokeWidth="1.8" />
          <line x1="235" y1="227" x2="235" y2="404" strokeWidth="1.8" />
          <line x1="262" y1="215" x2="262" y2="389" strokeWidth="1.8" />
          <path d="M 114 190 A 86 43 0 0 0 286 190 L 286 202 A 86 43 0 0 1 114 202 Z" />
          <ellipse cx="200" cy="190" rx="86" ry="43" />
          <path d="M 122 185 C 122 105, 278 105, 278 185 A 78 39 0 0 1 122 185 Z" />
          <path d="M 145 142 A 62 26 0 0 1 255 142" fill="none" strokeWidth="1.8" opacity="0.8" />
        </g>
        <g
          stroke={hoveredHotspot === 'trash-bin' ? '#ff55aa' : '#ff007f'}
          strokeWidth="2.5"
          fill="#06080d"
          filter="url(#bin-glow-pink)"
          strokeLinejoin="round"
        >
          <path d="M 122 185 A 78 39 0 0 0 278 185" fill="none" strokeWidth="3" />
          <path d="M 162 156 A 55 24 0 0 0 238 156 L 238 184 A 55 24 0 0 1 162 184 Z" />
          <path d="M 172 170 A 45 18 0 0 0 228 170" fill="none" strokeWidth="3" strokeLinecap="round" />
          <polyline points="193,134 200,142 207,134" fill="none" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>

      {/* Walk Target Feedback Ring */}
      {walkTarget && (
        <g key={walkTarget.key} transform={`translate(${walkTarget.x}, ${walkTarget.y})`} className="pointer-events-none">
          <ellipse cx="0" cy="0" rx="18" ry="8" fill="none" stroke="#00f2ff" strokeWidth="2" className="walk-target-ring" />
          <circle cx="0" cy="0" r="3" fill="#00f2ff" opacity="0.85" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        SCENE_HOTSPOTS.map((spot) => {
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

interface CafeForegroundOverlayProps {
  isCafeDoorOpen: boolean;
  isDrugsGlitchActive?: boolean;
  isHovered: boolean;
  showHotspots: boolean;
}

/**
 * Self-contained foreground SVG overlay for the Cafe building when the protagonist
 * walks behind it (y < cafeBaseY). Keeps pointer-events-none so clicks pass cleanly.
 */
export const CafeForegroundOverlay: React.FC<CafeForegroundOverlayProps> = ({
  isCafeDoorOpen,
  isDrugsGlitchActive = false,
  isHovered,
  showHotspots,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 850"
      className="absolute inset-0 w-full h-full pointer-events-none z-20 select-none"
    >
      <defs>
        <style>{`
          .cafe-fg-face { fill: #0b0f19; stroke: #00f2ff; stroke-width: 2; stroke-linejoin: round; filter: url(#cafe-fg-glow-c); }
          .cafe-fg-dark { fill: #070a12; stroke: #00f2ff; stroke-width: 2; stroke-linejoin: round; filter: url(#cafe-fg-glow-c); }
          .cafe-fg-fine { stroke: #00f2ff; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; fill: none; opacity: 0.8; filter: url(#cafe-fg-glow-c); }
          .cafe-fg-text { fill: #ff0077; font-family: 'Courier New', Courier, monospace; font-weight: bold; font-size: 52px; letter-spacing: 8px; text-anchor: middle; filter: url(#cafe-fg-glow-p); }
        `}</style>
        <filter id="cafe-fg-glow-c" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="cafe-fg-glow-p" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="cafe-fg-glow-warm" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="cafeFgWindowGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#53fbff" stopOpacity=".32" />
          <stop offset="1" stopColor="#00bfff" stopOpacity=".08" />
        </linearGradient>
        <linearGradient id="cafeFgInteriorOpenGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09382e" />
          <stop offset="55%" stopColor="#041f20" />
          <stop offset="100%" stopColor="#0e4a3d" />
        </linearGradient>
        <linearGradient id="cafeFgSpillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00ffaa" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#00ffaa" stopOpacity="0" />
        </linearGradient>
        <clipPath id="cafe-fg-door-clip">
          <path d="M130,550 Q150,556 170,550 L170,637 Q150,643 130,637 Z" />
        </clipPath>
      </defs>

      <g id="food-building-overlay">
        <path d="M 5,632 Q 150,678 295,632 L 295,678 Q 150,724 5,678 Z" className="cafe-fg-dark" />
        <path d="M 5,655 Q 150,701 295,655" className="cafe-fg-fine" opacity="0.55" />
        <path d="M 11,495 Q 150,539 289,495 L 289,632 Q 150,676 11,632 Z" className="cafe-fg-face" />
        <path
          d="M 17,504 Q 150,546 283,504 L 283,623 Q 150,665 17,623 Z"
          fill={isCafeDoorOpen ? '#00ffaa' : 'url(#cafeFgWindowGlow)'}
          fillOpacity={isCafeDoorOpen ? '0.24' : undefined}
          stroke="#00f2ff"
          strokeWidth="2"
          filter="url(#cafe-fg-glow-c)"
        />
        <g className="cafe-fg-fine">
          <line x1="65" y1="518" x2="65" y2="637" /><line x1="120" y1="524" x2="120" y2="643" />
          <line x1="180" y1="524" x2="180" y2="643" /><line x1="235" y1="518" x2="235" y2="637" />
          <path d="M 17,564 Q 150,606 283,564" />
        </g>
        <g fill="#00f2ff" opacity=".7" filter="url(#cafe-fg-glow-warm)">
          <circle cx="40" cy="540" r="2.5" /><circle cx="150" cy="552" r="3" /><circle cx="260" cy="540" r="2.5" />
          <circle cx="92" cy="608" r="2.5" /><circle cx="208" cy="608" r="2.5" />
        </g>
        <path d="M 16,408 Q 150,450 284,408 L 284,495 Q 150,537 16,495 Z" className="cafe-fg-dark" />
        <path d="M 16,408 Q 150,374 284,408" fill="#0d1324" stroke="#00f2ff" strokeWidth="2" filter="url(#cafe-fg-glow-c)" />
        <g className="cafe-fg-fine" opacity="0.45">
          <line x1="80" y1="424" x2="80" y2="511" /><line x1="150" y1="429" x2="150" y2="516" /><line x1="220" y1="424" x2="220" y2="511" />
        </g>
        <g>
          <line x1="54" y1="396" x2="54" y2="414" stroke="#00f2ff" strokeWidth="3" filter="url(#cafe-fg-glow-c)" />
          <line x1="246" y1="396" x2="246" y2="414" stroke="#00f2ff" strokeWidth="3" filter="url(#cafe-fg-glow-c)" />
          <path
            d="M 36,346 Q 150,376 264,346 L 264,398 Q 150,428 36,398 Z"
            fill={isDrugsGlitchActive ? '#061409' : '#030512'}
            stroke={isDrugsGlitchActive ? '#39ff14' : '#ff0077'}
            strokeWidth="3"
            filter="url(#cafe-fg-glow-p)"
          />
          {isDrugsGlitchActive ? (
            <g transform="translate(2, -1) skewX(-6)">
              <text
                x="151"
                y="392"
                className="cafe-fg-text"
                style={{
                  fill: '#39ff14',
                  fontSize: '37px',
                  letterSpacing: '2.5px',
                }}
              >
                DRUGS
              </text>
            </g>
          ) : (
            <text
              x="154"
              y="394"
              className="cafe-fg-text"
              style={{ fontSize: '44px', letterSpacing: '7px' }}
            >
              CAFE
            </text>
          )}
        </g>
        <g filter="url(#cafe-fg-glow-c)">
          <polygon
            points="126,645 174,645 198,676 102,676"
            fill="url(#cafeFgSpillGrad)"
            style={{
              opacity: isCafeDoorOpen ? 1 : 0,
              transition: 'opacity 450ms ease',
            }}
          />
          <path
            d="M124,544 Q150,552 176,544 L176,644 Q150,652 124,644 Z"
            fill="#030916"
            fillOpacity=".92"
            stroke={isHovered ? '#ffffff' : isCafeDoorOpen ? '#00ff88' : '#00f2ff'}
            strokeWidth="2.5"
          />
          <g clipPath="url(#cafe-fg-door-clip)">
            <path
              d="M130,550 Q150,556 170,550 L170,637 Q150,643 130,637 Z"
              fill="url(#cafeFgInteriorOpenGrad)"
            />
            <rect x="135" y="562" width="30" height="3" rx="1" fill="#00ffaa" opacity={isCafeDoorOpen ? 0.9 : 0.25} />
            <g
              style={{
                transform: isCafeDoorOpen ? 'translateX(-17px)' : 'translateX(0px)',
                transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M130,550 Q140,553 150,553 L150,640 Q140,640 130,637 Z"
                fill={isCafeDoorOpen ? '#00ffaa' : 'url(#cafeFgWindowGlow)'}
                fillOpacity={isCafeDoorOpen ? '.42' : '.58'}
                stroke="#00bfff"
                strokeWidth="1.5"
              />
              <line x1="146" y1="588" x2="146" y2="606" stroke="#8cffff" strokeWidth="1.8" strokeLinecap="round" />
            </g>
            <g
              style={{
                transform: isCafeDoorOpen ? 'translateX(17px)' : 'translateX(0px)',
                transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M150,553 Q160,553 170,550 L170,637 Q160,640 150,640 Z"
                fill={isCafeDoorOpen ? '#00ffaa' : 'url(#cafeFgWindowGlow)'}
                fillOpacity={isCafeDoorOpen ? '.42' : '.58'}
                stroke="#00bfff"
                strokeWidth="1.5"
              />
              <line x1="154" y1="588" x2="154" y2="606" stroke="#8cffff" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </g>
          <circle
            cx="175"
            cy="596"
            r="3.2"
            fill="#00ff88"
            stroke="#030916"
            strokeWidth="1"
          />
          <path d="M121,646 Q150,654 179,646" fill="none" stroke={isCafeDoorOpen ? '#00ff88' : '#00f2ff'} strokeWidth="2" />
        </g>
      </g>

      {showHotspots && (
        <g transform="translate(150, 590)">
          <circle
            r={isHovered ? 18 : 13}
            fill="rgba(0, 242, 255, 0.12)"
            stroke={isHovered ? '#ffffff' : '#00f2ff'}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle r="4" fill={isHovered ? '#ff0077' : '#00f2ff'} />
        </g>
      )}
    </svg>
  );
};
