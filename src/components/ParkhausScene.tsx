import React from 'react';

export type ParkhausHotspotId =
  | 'parkhaus-exit'
  | 'parkhaus-barrier'
  | 'parkhaus-tunnel'
  | 'parkhaus-sign'
  | 'parkhaus-side-door';

export interface ParkhausHotspotDef {
  id: ParkhausHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const PARKHAUS_HOTSPOTS: ParkhausHotspotDef[] = [
  {
    id: 'parkhaus-exit',
    label: 'Zurück zur Straße (Downtown)',
    standPoint: { x: 450, y: 1106 },
    faceDirection: 'left',
    markerPos: { x: 450, y: 1114 },
  },
  {
    id: 'parkhaus-barrier',
    label: 'Parkhaus-Schranke & Scanner',
    standPoint: { x: 255, y: 1054 },
    faceDirection: 'left',
    markerPos: { x: 255, y: 930 },
  },
  {
    id: 'parkhaus-tunnel',
    label: 'Parkhaus-Einfahrt (Tunnel)',
    standPoint: { x: 450, y: 1044 },
    faceDirection: 'right',
    markerPos: { x: 450, y: 895 },
  },
  {
    id: 'parkhaus-sign',
    label: 'Vertikales „PARKING“-Neonschild',
    standPoint: { x: 165, y: 1072 },
    faceDirection: 'left',
    markerPos: { x: 157, y: 700 },
  },
  {
    id: 'parkhaus-side-door',
    label: 'Nebeneingang & Schaufenster',
    standPoint: { x: 785, y: 1052 },
    faceDirection: 'right',
    markerPos: { x: 822, y: 878 },
  },
];

interface ParkhausSceneProps {
  isBarrierOpen: boolean;
  showHotspots: boolean;
  hoveredHotspot: ParkhausHotspotId | null;
  onHotspotHover: (id: ParkhausHotspotId | null) => void;
  onHotspotClick: (id: ParkhausHotspotId) => void;
  onHotspotContextMenu: (id: ParkhausHotspotId) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

export const ParkhausScene: React.FC<ParkhausSceneProps> = ({
  isBarrierOpen,
  showHotspots,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const hotspotProps = (id: ParkhausHotspotId) => ({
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
      viewBox="45 60 810 1080"
      className="w-full h-full block select-none bg-[#06080d]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes parkhaus-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes parkhaus-arrow-pulse {
            0%, 100% { opacity: 0.72; }
            50% { opacity: 1; }
          }
          .parkhaus-walk-target-ring {
            animation: parkhaus-target-ping 0.75s ease-out forwards;
          }
          .parkhaus-arrow-pulse {
            animation: parkhaus-arrow-pulse 2.2s ease-in-out infinite;
          }
        `}</style>

        {/* Cyan Neon Glow */}
        <filter id="parkhaus-glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Pink/Magenta Neon Glow */}
        <filter id="parkhaus-glow-pink" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur1" />
          <feGaussianBlur stdDeviation="12" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Dunkler Hintergrund */}
      <rect x="0" y="0" width="900" height="1200" fill="#06080d" />

      {/* Gebäude & Architektur (Cyan Neon) */}
      <g
        stroke="#00f3ff"
        strokeWidth="2.5"
        fill="none"
        filter="url(#parkhaus-glow-cyan)"
        strokeLinejoin="round"
        className="pointer-events-none"
      >
        {/* Obere Stockwerke (Fassaden-Raster) */}
        {/* Etage 3 (ganz oben) */}
        <line x1="0" y1="150" x2="900" y2="150" />
        <line x1="0" y1="165" x2="900" y2="165" />
        <rect x="25" y="40" width="75" height="110" />
        <rect x="180" y="40" width="130" height="110" />
        <rect x="330" y="40" width="130" height="110" />
        <rect x="480" y="40" width="130" height="110" />
        <rect x="630" y="40" width="100" height="110" />
        <rect x="815" y="40" width="75" height="110" />

        {/* Etage 2 */}
        <line x1="0" y1="395" x2="900" y2="395" />
        <line x1="0" y1="415" x2="900" y2="415" />
        <rect x="25" y="210" width="75" height="150" />
        <rect x="215" y="265" width="150" height="100" />
        <rect x="385" y="265" width="150" height="100" />
        <rect x="555" y="265" width="150" height="100" />
        <rect x="815" y="210" width="75" height="150" />

        {/* Etage 1 */}
        <line x1="0" y1="620" x2="900" y2="620" />
        <rect x="25" y="460" width="75" height="145" />
        <rect x="215" y="460" width="150" height="125" />
        <rect x="385" y="460" width="150" height="125" />
        <rect x="555" y="460" width="150" height="125" />
        <rect x="815" y="460" width="75" height="145" />

        {/* Vertikale Gebäudepfeiler */}
        <line x1="165" y1="0" x2="165" y2="1020" />
        <line x1="775" y1="0" x2="775" y2="1020" />
        <line x1="800" y1="0" x2="800" y2="1020" />

        {/* Bodenraster vor dem Gebäude */}
        <line x1="0" y1="1020" x2="900" y2="1020" />
        <line x1="0" y1="1085" x2="900" y2="1085" />
        <line x1="215" y1="1020" x2="60" y2="1200" />
        <line x1="365" y1="1020" x2="345" y2="1200" />
        <line x1="685" y1="1020" x2="860" y2="1200" />
      </g>

      {/* Rechtes Schaufenster / Nebeneingang */}
      <g
        id="parkhaus-side-door"
        {...hotspotProps('parkhaus-side-door')}
        stroke={hoveredHotspot === 'parkhaus-side-door' ? '#ffffff' : '#00f3ff'}
        strokeWidth={hoveredHotspot === 'parkhaus-side-door' ? '3.4' : '2.5'}
        fill="rgba(0, 243, 255, 0.02)"
        filter="url(#parkhaus-glow-cyan)"
        strokeLinejoin="round"
      >
        <polygon points="775,695 855,695 880,735 800,735" />
        <rect x="835" y="795" width="65" height="185" />
      </g>

      {/* Parkhaus-Einfahrt (Perspektivischer Tunnel) */}
      <g
        id="parkhaus-tunnel"
        {...hotspotProps('parkhaus-tunnel')}
        stroke={hoveredHotspot === 'parkhaus-tunnel' ? '#ffffff' : '#00f3ff'}
        strokeWidth={hoveredHotspot === 'parkhaus-tunnel' ? '3.2' : '2.5'}
        fill="rgba(0, 243, 255, 0.015)"
        filter="url(#parkhaus-glow-cyan)"
        strokeLinejoin="round"
      >
        {/* Äußerer Rahmen */}
        <rect x="215" y="725" width="470" height="295" />
        {/* Innerer Rahmen (Tunnelende) */}
        <rect x="345" y="835" width="210" height="125" />

        {/* Perspektivische Ecklinien */}
        <line x1="215" y1="725" x2="345" y2="835" />
        <line x1="685" y1="725" x2="555" y2="835" />
        <line x1="215" y1="1020" x2="345" y2="960" />
        <line x1="685" y1="1020" x2="555" y2="960" />

        {/* Tunnel-Rippen (Decke & Seitenwände) */}
        <polyline points="240,1008 240,746 660,746 660,1008" strokeWidth="1.8" fill="none" />
        <polyline points="265,997 265,767 635,767 635,997" strokeWidth="1.8" fill="none" />
        <polyline points="290,985 290,788 610,788 610,985" strokeWidth="1.8" fill="none" />
        <polyline points="315,974 315,809 585,809 585,974" strokeWidth="1.8" fill="none" />
        <polyline points="332,966 332,824 568,824 568,966" strokeWidth="1.8" fill="none" />

        {/* Bodenlinien im Tunnel */}
        <line x1="322" y1="970" x2="578" y2="970" strokeWidth="1.8" />
        <line x1="295" y1="983" x2="605" y2="983" strokeWidth="1.8" />
        <line x1="265" y1="997" x2="635" y2="997" strokeWidth="1.8" />
        <line x1="238" y1="1010" x2="662" y2="1010" strokeWidth="1.8" />
      </g>

      {/* Schranken-Gehäuse & Schranken-Balken (animiert bei isBarrierOpen) */}
      <g id="parkhaus-barrier-group" {...hotspotProps('parkhaus-barrier')}>
        {/* Komfortable Klickfläche: geschlossen über gesamte Schranke, offen nur über Gehäuse & hochgeklapptem Balken */}
        {isBarrierOpen ? (
          <rect x="224" y="545" width="98" height="475" fill="transparent" />
        ) : (
          <rect x="224" y="886" width="456" height="140" fill="transparent" />
        )}

        {/* Schranken-Gehäuse (Links) */}
        <g
          stroke={hoveredHotspot === 'parkhaus-barrier' ? '#ffffff' : '#00f3ff'}
          strokeWidth={hoveredHotspot === 'parkhaus-barrier' ? '3.2' : '2.5'}
          fill="#06080d"
          filter="url(#parkhaus-glow-cyan)"
        >
          <rect x="232" y="895" width="46" height="125" />
          <rect x="239" y="902" width="32" height="111" strokeWidth="1.5" />
        </g>

        {/* Pinker Sockel am Gehäuse */}
        <rect
          x="246"
          y="922"
          width="22"
          height="16"
          fill="#06080d"
          stroke={hoveredHotspot === 'parkhaus-barrier' ? '#ffffff' : '#ff007f'}
          strokeWidth="2.5"
          filter="url(#parkhaus-glow-pink)"
        />

        {/* Schranken-Balken (Alternierend Cyan & Pink) — schwenkt hoch wenn offen */}
        <g
          strokeWidth="2.5"
          style={{
            transformOrigin: '257px 930px',
            transform: isBarrierOpen ? 'rotate(-76deg)' : 'rotate(0deg)',
            transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="268" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="296" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          <rect x="324" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="352" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          <rect x="380" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="408" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          <rect x="436" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="464" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          <rect x="492" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="520" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          <rect x="548" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="576" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          <rect x="604" y="925" width="28" height="10" fill="#06080d" stroke="#00f3ff" filter="url(#parkhaus-glow-cyan)" />
          <rect x="632" y="925" width="28" height="10" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
          {/* Endstück rechts */}
          <rect x="660" y="921" width="12" height="18" fill="#06080d" stroke="#ff007f" filter="url(#parkhaus-glow-pink)" />
        </g>
      </g>

      {/* Doppelpfeil über der Einfahrt (Pink Neon) */}
      <g
        stroke={isBarrierOpen ? '#00ff99' : '#ff007f'}
        strokeWidth="3.5"
        fill="none"
        filter="url(#parkhaus-glow-pink)"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none parkhaus-arrow-pulse"
      >
        <polyline points="402,685 450,650 498,685" />
        <polyline points="402,708 450,673 498,708" />
      </g>

      {/* Vertikales PARKING-Schild (Pink Neon) */}
      <g id="parkhaus-sign" {...hotspotProps('parkhaus-sign')} filter="url(#parkhaus-glow-pink)">
        {/* Schild-Rahmen (perspektivisch leicht geneigt) */}
        <polygon
          points="105,355 210,320 210,1075 105,1045"
          fill="#06080d"
          stroke={hoveredHotspot === 'parkhaus-sign' ? '#ffffff' : '#ff007f'}
          strokeWidth={hoveredHotspot === 'parkhaus-sign' ? '4.2' : '3.5'}
          strokeLinejoin="round"
        />

        {/* Vertikaler Schriftzug als Neon-Outlines */}
        <g
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontSize="68"
          textAnchor="middle"
          fill="none"
          stroke={hoveredHotspot === 'parkhaus-sign' ? '#ffffff' : '#ff007f'}
          strokeWidth="2.5"
        >
          <text x="157" y="455">P</text>
          <text x="157" y="550">A</text>
          <text x="157" y="645">R</text>
          <text x="157" y="740">K</text>
          <text x="157" y="835">I</text>
          <text x="157" y="930">N</text>
          <text x="157" y="1025">G</text>
        </g>
      </g>

      {/* Exit Zone am unteren Straßenrand zurück nach Downtown */}
      <g id="parkhaus-street-exit" {...hotspotProps('parkhaus-exit')}>
        <polygon
          points="335,1088 575,1088 595,1138 315,1138"
          fill={hoveredHotspot === 'parkhaus-exit' ? 'rgba(0, 243, 255, 0.14)' : 'rgba(0, 243, 255, 0.04)'}
          stroke={hoveredHotspot === 'parkhaus-exit' ? '#ffffff' : '#00f3ff'}
          strokeOpacity={hoveredHotspot === 'parkhaus-exit' ? '0.9' : '0.38'}
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text
          x="455"
          y="1119"
          textAnchor="middle"
          fontFamily="'Courier New', monospace"
          fontSize="16"
          fontWeight="bold"
          letterSpacing="2"
          fill={hoveredHotspot === 'parkhaus-exit' ? '#ffffff' : '#00f3ff'}
          opacity={hoveredHotspot === 'parkhaus-exit' ? '1' : '0.72'}
        >
          ↓ DOWNTOWN
        </text>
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
            rx="22"
            ry="8.5"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="2.5"
            className="parkhaus-walk-target-ring"
          />
          <circle cx="0" cy="0" r="3.5" fill="#00f3ff" opacity="0.9" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        PARKHAUS_HOTSPOTS.map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 24 : 17}
                fill="rgba(0, 243, 255, 0.14)"
                stroke={isHovered ? '#ffffff' : '#00f3ff'}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle r="5" fill={isHovered ? '#ff007f' : '#00f3ff'} />
            </g>
          );
        })}
    </svg>
  );
};
