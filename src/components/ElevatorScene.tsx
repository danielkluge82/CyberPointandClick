import React from 'react';

export type ElevatorFloorId = 'G' | '2' | '3';

export type ElevatorHotspotId =
  | 'elevator-door'
  | 'elevator-panel'
  | 'elevator-handrail'
  | 'elevator-lights';

export interface ElevatorHotspotDef {
  id: ElevatorHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const ELEVATOR_HOTSPOTS: ElevatorHotspotDef[] = [
  {
    id: 'elevator-door',
    label: 'Aufzugtür & Türsensor',
    standPoint: { x: 345, y: 452 },
    faceDirection: 'left',
    markerPos: { x: 345, y: 292 },
  },
  {
    id: 'elevator-panel',
    label: 'Bedienpanel (G · 2 · 3 · O/C)',
    standPoint: { x: 462, y: 438 },
    faceDirection: 'right',
    markerPos: { x: 467, y: 294 },
  },
  {
    id: 'elevator-handrail',
    label: 'Metall-Handlauf links',
    standPoint: { x: 162, y: 506 },
    faceDirection: 'left',
    markerPos: { x: 112, y: 372 },
  },
  {
    id: 'elevator-lights',
    label: 'Deckenbeleuchtung',
    standPoint: { x: 350, y: 486 },
    faceDirection: 'left',
    markerPos: { x: 365, y: 88 },
  },
];

interface ElevatorSceneProps {
  currentFloor: ElevatorFloorId;
  targetFloor: ElevatorFloorId | null;
  isDoorOpen: boolean;
  isMoving: boolean;
  isIntercomActive: boolean;
  showHotspots: boolean;
  hoveredHotspot: ElevatorHotspotId | null;
  hoveredPanelControl: ElevatorFloorId | 'O/C' | 'BUTTON' | null;
  onHotspotHover: (id: ElevatorHotspotId | null) => void;
  onHotspotClick: (id: ElevatorHotspotId) => void;
  onHotspotContextMenu: (id: ElevatorHotspotId) => void;
  onPanelControlHover: (ctrl: ElevatorFloorId | 'O/C' | 'BUTTON' | null) => void;
  onPanelControlClick: (ctrl: ElevatorFloorId | 'O/C' | 'BUTTON') => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

export const ElevatorScene: React.FC<ElevatorSceneProps> = ({
  currentFloor,
  targetFloor,
  isDoorOpen,
  isMoving,
  isIntercomActive,
  showHotspots,
  hoveredHotspot,
  hoveredPanelControl,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  onPanelControlHover,
  onPanelControlClick,
  walkTarget,
}) => {
  const hotspotProps = (id: ElevatorHotspotId) => ({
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

  const panelControlProps = (ctrl: ElevatorFloorId | 'O/C' | 'BUTTON') => ({
    className: 'cursor-pointer',
    onMouseEnter: () => {
      onHotspotHover('elevator-panel');
      onPanelControlHover(ctrl);
    },
    onMouseLeave: () => {
      onPanelControlHover(null);
      onHotspotHover(null);
    },
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onPanelControlClick(ctrl);
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onHotspotContextMenu('elevator-panel');
    },
  });

  const floorAccentColor =
    currentFloor === 'G' ? '#00F0FF' : currentFloor === '2' ? '#FF9D00' : '#39FF9C';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 800 600"
      className={`w-full h-full block select-none bg-[#070B14] ${
        isMoving ? 'elev-cabin-vibrating' : ''
      }`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes elev-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes elev-cabin-hum {
            0%, 100% { transform: translateY(0px); }
            25% { transform: translateY(-0.8px); }
            50% { transform: translateY(0.6px); }
            75% { transform: translateY(-0.5px); }
          }
          .elev-walk-target-ring {
            animation: elev-target-ping 0.75s ease-out forwards;
          }
          .elev-cabin-vibrating {
            animation: elev-cabin-hum 0.24s linear infinite;
          }
        `}</style>

        {/* Neon-Glow-Filter */}
        <filter id="elev-glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="elev-glow-orange" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur1" />
          <feGaussianBlur stdDeviation="2" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="elev-glow-white" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Farbverläufe für Raumtiefe und matte Oberflächen */}
        <linearGradient id="elev-wall-back" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#131C2E" />
          <stop offset="50%" stopColor="#0D1422" />
          <stop offset="100%" stopColor="#090E18" />
        </linearGradient>

        <linearGradient id="elev-wall-left" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0A101D" />
          <stop offset="100%" stopColor="#162238" />
        </linearGradient>

        <linearGradient id="elev-wall-right" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#162238" />
          <stop offset="100%" stopColor="#090E1A" />
        </linearGradient>

        <linearGradient id="elev-ceiling-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1B2842" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        <linearGradient id="elev-floor-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0B1220" />
          <stop offset="100%" stopColor="#16233B" />
        </linearGradient>

        <linearGradient id="elev-door-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1A263D" />
          <stop offset="50%" stopColor="#11192A" />
          <stop offset="100%" stopColor="#0B101B" />
        </linearGradient>

        <linearGradient id="elev-handrail-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="40%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        {/* Clip-Pfad für die sich öffnenden Aufzugtüren */}
        <clipPath id="elev-door-clip">
          <polygon points="258.24,426.37 258.24,176.9 286,153.5 408.5,166 432.5,187.5 432.55,401.32" />
        </clipPath>
      </defs>

      {/* 1. RAUM-FÜLLUNGEN (Wände, Decke, Boden) */}
      <rect width="800" height="600" fill="#070B14" />

      {/* Decke */}
      <polygon
        points="0,0 800,0 747.39,65.77 491.38,172.5 457,132 227.73,106 176.53,148.5 129.69,69.04 0,0"
        fill="url(#elev-ceiling-grad)"
      />

      {/* Linke Seitenwand */}
      <polygon
        points="0,0 129.69,69.04 176.53,148.5 185,441 171.08,484.11 0,600"
        fill="url(#elev-wall-left)"
      />

      {/* Rückwand */}
      <polygon
        points="176.53,148.5 227.73,106 457,132 491.38,172.5 492.5,405 185,441"
        fill="url(#elev-wall-back)"
      />

      {/* Rechte Seitenwand */}
      <polygon
        points="491.38,172.5 747.39,65.77 800,0 800,600 634.09,481.93 492.5,405"
        fill="url(#elev-wall-right)"
      />

      {/* Boden */}
      <polygon
        points="0,600 171.08,484.11 185,441 492.5,405 634.09,481.93 800,600"
        fill="url(#elev-floor-grad)"
      />

      {/* AUFZUGTÜR & DURCHBLICK BEI GEÖFFNETER TÜR */}
      <g id="elev-door-hotspot" {...hotspotProps('elevator-door')}>
        <g clipPath="url(#elev-door-clip)">
          {/* Außenflur hinter den Türen (sichtbar beim Öffnen) */}
          <rect x="252" y="148" width="188" height="284" fill="#050b16" />

          {currentFloor === 'G' ? (
            <g>
              {/* Blick hinaus in die ROOMS Lobby */}
              <polygon points="258,426 258,177 286,154 408,166 433,188 433,401" fill="#101d22" />
              <polygon points="258,426 300,368 395,356 433,401" fill="#182628" />
              <line x1="292" y1="210" x2="395" y2="215" stroke="#00F0FF" strokeWidth="2.5" opacity="0.85" />
              <rect x="306" y="255" width="72" height="86" fill="#0b151a" stroke="#6ef7ff" strokeOpacity="0.45" />
              <text
                x="342"
                y="246"
                fill="#00F0FF"
                fontFamily="monospace"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
              >
                LOBBY · G
              </text>
            </g>
          ) : currentFloor === '2' ? (
            <g>
              {/* Blick auf Etage 2 (gedimmter Flur) */}
              <polygon points="258,426 258,177 286,154 408,166 433,188 433,401" fill="#0d111a" />
              <polygon points="258,426 304,372 390,362 433,401" fill="#141822" />
              <rect x="298" y="220" width="90" height="145" fill="#080c14" stroke="#FF9D00" strokeOpacity="0.55" />
              <line x1="312" y1="196" x2="378" y2="202" stroke="#FF9D00" strokeWidth="2" opacity="0.7" />
              <text
                x="343"
                y="246"
                fill="#FF9D00"
                fontFamily="monospace"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
              >
                ETAGE 2
              </text>
            </g>
          ) : (
            <g>
              {/* Blick auf Etage 3 (Kais Wohnkapsel-Flur) */}
              <polygon points="258,426 258,177 286,154 408,166 433,188 433,401" fill="#0a191a" />
              <polygon points="258,426 304,372 390,362 433,401" fill="#102526" />
              <rect x="300" y="218" width="88" height="146" fill="#091518" stroke="#39FF9C" strokeWidth="1.6" />
              <line x1="314" y1="202" x2="376" y2="208" stroke="#39FF9C" strokeWidth="2.4" />
              <text
                x="344"
                y="252"
                fill="#39FF9C"
                fontFamily="monospace"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
              >
                ETAGE 3 · 3B
              </text>
            </g>
          )}

          {/* Linker Türflügel (gleitet beim Öffnen nach links) */}
          <g
            style={{
              transform: isDoorOpen ? 'translateX(-82px)' : 'translateX(0px)',
              transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <polygon
              points="258.24,426.37 258.24,176.9 286,153.5 348.66,160 349.75,416.57"
              fill="url(#elev-door-grad)"
            />
            <line x1="348.66" y1="160" x2="349.75" y2="416.57" stroke="#060911" strokeWidth="3" />
            {/* Schlüsselloch / Sensor an der linken Tür */}
            <rect
              x="336"
              y="285"
              width="4"
              height="14"
              rx="2"
              fill="#060911"
              stroke={hoveredHotspot === 'elevator-door' ? '#00F0FF' : '#334155'}
              strokeWidth="0.8"
            />
          </g>

          {/* Rechter Türflügel (gleitet beim Öffnen nach rechts) */}
          <g
            style={{
              transform: isDoorOpen ? 'translateX(82px)' : 'translateX(0px)',
              transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <polygon
              points="348.66,160 408.5,166 432.5,187.5 432.55,401.32 349.75,416.57"
              fill="url(#elev-door-grad)"
            />
            <line x1="350.5" y1="160" x2="351.5" y2="416.57" stroke="#1E293B" strokeWidth="1" />
          </g>
        </g>

        {/* Transparente Klickfläche für schnelles Zielen auf den Türbereich */}
        <polygon
          points="258.24,426.37 258.24,176.9 286,153.5 408.5,166 432.5,187.5 432.55,401.32"
          fill="transparent"
        />
      </g>

      {/* 2. DECKENLAMPEN (Separiert & interaktiv) */}
      <g id="elev-lights-hotspot" {...hotspotProps('elevator-lights')}>
        <polygon points="205,54 565,54 500,130 218,108" fill="transparent" />
        <polygon
          points="214.66,61.42 236.45,63.6 237.54,90.83 224.47,98.46"
          fill="#E0F2FE"
          stroke={hoveredHotspot === 'elevator-lights' ? '#FFFFFF' : '#00F0FF'}
          strokeWidth={hoveredHotspot === 'elevator-lights' ? '2.2' : '1.5'}
          filter="url(#elev-glow-white)"
          opacity={isMoving ? 0.84 : 1}
        />
        <polygon
          points="246,64.5 276.76,66.86 273,92 247,91"
          fill="#E0F2FE"
          stroke={hoveredHotspot === 'elevator-lights' ? '#FFFFFF' : '#00F0FF'}
          strokeWidth={hoveredHotspot === 'elevator-lights' ? '2.2' : '1.5'}
          filter="url(#elev-glow-white)"
          opacity={isMoving ? 0.9 : 1}
        />
        <polygon
          points="485,64 510,64.5 456,112 436,108"
          fill="#E0F2FE"
          stroke={hoveredHotspot === 'elevator-lights' ? '#FFFFFF' : '#00F0FF'}
          strokeWidth={hoveredHotspot === 'elevator-lights' ? '2.2' : '1.5'}
          filter="url(#elev-glow-white)"
          opacity={isMoving ? 0.86 : 1}
        />
        <polygon
          points="528,63.5 554,62.5 488,122 468,118"
          fill="#E0F2FE"
          stroke={hoveredHotspot === 'elevator-lights' ? '#FFFFFF' : '#00F0FF'}
          strokeWidth={hoveredHotspot === 'elevator-lights' ? '2.2' : '1.5'}
          filter="url(#elev-glow-white)"
          opacity={isMoving ? 0.92 : 1}
        />
      </g>

      {/* 3. LEUCHTENDE NEON-KONTUREN (Cyan) */}
      <g
        stroke="#00F0FF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#elev-glow-cyan)"
        className="pointer-events-none"
      >
        <path d="M 129.69 69.04 L 176.53 148.5 L 227.73 106 L 457 132 L 491.38 172.5 L 747.39 65.77" />
        <path d="M 176.53 148.5 L 185 441" />
        <path d="M 491.38 172.5 L 492.5 405" />
        <path d="M 646.07 110.44 L 644.98 484.11" strokeOpacity="0.6" />
        <path d="M 171.08 484.11 L 185 441 L 492.5 405 L 634.09 481.93" />
      </g>

      {/* 4. HANDLAUF LINKS (Interaktiv) */}
      <g id="elev-handrail-hotspot" {...hotspotProps('elevator-handrail')}>
        <polygon points="0,418 182,300 185,360 18,464" fill="transparent" />
        <line x1="145" y1="338" x2="178" y2="338" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
        <line
          x1="9.85"
          y1="438.36"
          x2="174.35"
          y2="316.34"
          stroke="url(#elev-handrail-grad)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <line
          x1="12"
          y1="435"
          x2="172"
          y2="315"
          stroke={hoveredHotspot === 'elevator-handrail' ? '#FFFFFF' : '#00F0FF'}
          strokeWidth={hoveredHotspot === 'elevator-handrail' ? '2.2' : '1'}
          strokeOpacity={hoveredHotspot === 'elevator-handrail' ? '1' : '0.7'}
          strokeLinecap="round"
        />
      </g>

      {/* 5. LEUCHTENDER TÜRRAHMEN (Orange-Neon) */}
      <path
        d="M 258.24 426.37 L 258.24 176.9 L 286 153.5 L 408.5 166 L 432.5 187.5 L 432.55 401.32"
        stroke={hoveredHotspot === 'elevator-door' ? '#FF944D' : '#FF5500'}
        strokeWidth={hoveredHotspot === 'elevator-door' ? '5' : '4'}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#elev-glow-orange)"
        className="pointer-events-none"
      />

      <path
        d="M 258.24 426.37 L 258.24 176.9 L 286 153.5 L 408.5 166 L 432.5 187.5 L 432.55 401.32"
        stroke="#FFE4CC"
        strokeWidth={hoveredHotspot === 'elevator-door' ? '1.8' : '1.3'}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        className="pointer-events-none"
      />

      {/* 6. EINZIGES BEDIENPANEL (Direkt rechts neben der Tür, mit Druckknopf & Stockwerkswahl) */}
      <g id="elev-panel-hotspot">
        {/* Panel-Gehäuse */}
        <rect
          x="453"
          y="246"
          width="28"
          height="96"
          rx="5"
          fill="#0B1324"
          stroke={hoveredHotspot === 'elevator-panel' ? '#FFFFFF' : '#00F0FF'}
          strokeWidth={hoveredHotspot === 'elevator-panel' ? '2.2' : '1.8'}
          filter="url(#elev-glow-cyan)"
          className="cursor-pointer"
          onMouseEnter={() => onHotspotHover('elevator-panel')}
          onMouseLeave={() => onHotspotHover(null)}
          onClick={(e) => {
            e.stopPropagation();
            onHotspotClick('elevator-panel');
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onHotspotContextMenu('elevator-panel');
          }}
        />

        {/* Stockwerksanzeige: G, 2, 3, O/C */}
        {(['G', '2', '3'] as ElevatorFloorId[]).map((floor, idx) => {
          const yPos = idx === 0 ? 264 : idx === 1 ? 279 : 293;
          const isActive = currentFloor === floor;
          const isTarget = targetFloor === floor;
          const isCtrlHovered = hoveredPanelControl === floor;
          return (
            <g key={floor} {...panelControlProps(floor)}>
              <rect
                x="455.5"
                y={yPos - 10.5}
                width="23"
                height="13.5"
                rx="2.5"
                fill={
                  isActive
                    ? 'rgba(0, 240, 255, 0.18)'
                    : isTarget
                    ? 'rgba(255, 85, 0, 0.22)'
                    : isCtrlHovered
                    ? 'rgba(255, 255, 255, 0.14)'
                    : 'transparent'
                }
                stroke={isCtrlHovered ? '#00F0FF' : 'none'}
                strokeWidth="0.8"
              />
              <text
                x="467"
                y={yPos}
                fill={
                  isActive
                    ? floorAccentColor
                    : isTarget
                    ? '#FF9D00'
                    : isCtrlHovered
                    ? '#FFFFFF'
                    : '#64748B'
                }
                fontFamily="monospace"
                fontSize={isActive ? '11' : '10'}
                fontWeight={isActive || isCtrlHovered ? 'bold' : 'normal'}
                textAnchor="middle"
              >
                {floor}
              </text>
            </g>
          );
        })}

        {/* O/C Tür-Taste */}
        <g {...panelControlProps('O/C')}>
          <rect
            x="455.5"
            y="296.5"
            width="23"
            height="12.5"
            rx="2.5"
            fill={
              hoveredPanelControl === 'O/C'
                ? 'rgba(0, 240, 255, 0.2)'
                : isDoorOpen
                ? 'rgba(57, 255, 156, 0.14)'
                : 'transparent'
            }
            stroke={hoveredPanelControl === 'O/C' ? '#00F0FF' : 'none'}
            strokeWidth="0.8"
          />
          <text
            x="467"
            y="306"
            fill={hoveredPanelControl === 'O/C' ? '#FFFFFF' : isDoorOpen ? '#39FF9C' : '#94A3B8'}
            fontFamily="monospace"
            fontSize="7.5"
            fontWeight={hoveredPanelControl === 'O/C' ? 'bold' : 'normal'}
            textAnchor="middle"
          >
            O/C
          </text>
        </g>

        {/* Trennlinie zwischen Anzeige und Knopf */}
        <line x1="458" y1="313" x2="476" y2="313" stroke="#1E293B" strokeWidth="1" className="pointer-events-none" />

        {/* Druckknopf im unteren Bereich */}
        <g {...panelControlProps('BUTTON')}>
          <circle cx="467" cy="327" r="10" fill="transparent" />
          <circle
            cx="467"
            cy="327"
            r="7.5"
            fill="#1E293B"
            stroke={hoveredPanelControl === 'BUTTON' ? '#FFFFFF' : '#00F0FF'}
            strokeWidth="1.2"
          />
          <circle
            cx="467"
            cy="327"
            r={isIntercomActive ? '5.3' : '4.5'}
            fill={isIntercomActive ? '#39FF9C' : '#FF5500'}
            filter="url(#elev-glow-orange)"
          />
          <circle cx="467" cy="327" r="2" fill="#FFE4CC" />
        </g>
      </g>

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
            rx="16"
            ry="6.5"
            fill="none"
            stroke="#00F0FF"
            strokeWidth="2"
            className="elev-walk-target-ring"
          />
          <circle cx="0" cy="0" r="2.8" fill="#00F0FF" opacity="0.85" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        ELEVATOR_HOTSPOTS.map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 18 : 13}
                fill="rgba(0, 240, 255, 0.14)"
                stroke={isHovered ? '#FFFFFF' : '#00F0FF'}
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle r="4" fill={isHovered ? '#FF5500' : '#00F0FF'} />
            </g>
          );
        })}
    </svg>
  );
};
