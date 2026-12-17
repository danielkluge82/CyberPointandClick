import React from 'react';

export type ParkhausInteriorHotspotId =
  | 'parkdeck-exit-barrier'
  | 'parkdeck-terminal';

export interface ParkhausInteriorHotspotDef {
  id: ParkhausInteriorHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const PARKHAUS_INTERIOR_HOTSPOTS: ParkhausInteriorHotspotDef[] = [
  {
    id: 'parkdeck-exit-barrier',
    label: 'Ausfahrt-Schranke (Zurück zur Einfahrt)',
    standPoint: { x: 530, y: 442 },
    faceDirection: 'left',
    markerPos: { x: 532, y: 400 },
  },
  {
    id: 'parkdeck-terminal',
    label: 'Bay-Terminal B3 (Säule R1)',
    standPoint: { x: 960, y: 615 },
    faceDirection: 'right',
    markerPos: { x: 1046, y: 334 },
  },
];

interface ParkhausInteriorSceneProps {
  showHotspots: boolean;
  hoveredHotspot: ParkhausInteriorHotspotId | null;
  isTerminalScanned: boolean;
  onHotspotHover: (id: ParkhausInteriorHotspotId | null) => void;
  onHotspotClick: (id: ParkhausInteriorHotspotId) => void;
  onHotspotContextMenu: (id: ParkhausInteriorHotspotId) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

export const ParkhausInteriorScene: React.FC<ParkhausInteriorSceneProps> = ({
  showHotspots,
  hoveredHotspot,
  isTerminalScanned,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const hotspotProps = (id: ParkhausInteriorHotspotId) => ({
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
      viewBox="0 0 1376 768"
      className="w-full h-full block select-none bg-[#05080c]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes phi-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          .phi-walk-target-ring {
            animation: phi-target-ping 0.75s ease-out forwards;
          }
        `}</style>

        {/* Ambient and Surface Gradients */}
        <linearGradient id="phi-bgWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#070a0f" />
          <stop offset="50%" stopColor="#0c121c" />
          <stop offset="100%" stopColor="#05080c" />
        </linearGradient>

        <linearGradient id="phi-ceilingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#05070a" />
          <stop offset="100%" stopColor="#101824" />
        </linearGradient>

        <linearGradient id="phi-floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#070b10" />
          <stop offset="30%" stopColor="#0d1520" />
          <stop offset="100%" stopColor="#06090e" />
        </linearGradient>

        <linearGradient id="phi-pillarSide" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#161f2c" />
          <stop offset="70%" stopColor="#1e2938" />
          <stop offset="100%" stopColor="#111822" />
        </linearGradient>

        <linearGradient id="phi-pillarDark" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0c1118" />
          <stop offset="100%" stopColor="#151e2a" />
        </linearGradient>

        {/* Neon Gradients */}
        <linearGradient id="phi-cyanNeon" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#5ceeff" />
          <stop offset="75%" stopColor="#00d8ff" />
          <stop offset="100%" stopColor="#0095b3" />
        </linearGradient>

        <linearGradient id="phi-orangeNeon" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff0d6" />
          <stop offset="30%" stopColor="#ff9d3b" />
          <stop offset="75%" stopColor="#ff6a00" />
          <stop offset="100%" stopColor="#b83b00" />
        </linearGradient>

        <linearGradient id="phi-cyanReflect" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#00b8d4" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="phi-orangeReflect" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ff7700" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#ff5500" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ff7700" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="phi-vanishingGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#ff7700" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Glow Filters */}
        <filter id="phi-glowCyan" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="phi-glowOrange" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="phi-softGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="phi-floorBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>

        {/* Patterns */}
        <pattern id="phi-hazardStripes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="12" fill="#e69500" />
          <rect x="6" width="6" height="12" fill="#11161d" />
        </pattern>

        <pattern id="phi-gridTexture" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1b2838" strokeWidth="0.6" strokeOpacity="0.4" />
        </pattern>
      </defs>

      {/* ==================== 1. BASE ARCHITECTURE ==================== */}
      <rect x="0" y="0" width="1376" height="768" fill="url(#phi-bgWallGrad)" />
      <rect x="0" y="0" width="1376" height="768" fill="url(#phi-gridTexture)" />

      {/* Vanishing Point Ambient Glow */}
      <ellipse cx="515" cy="392" rx="340" ry="180" fill="url(#phi-vanishingGlow)" className="pointer-events-none" />

      {/* Ceiling Plane */}
      <polygon points="0,0 1376,0 680,365 445,365" fill="url(#phi-ceilingGrad)" className="pointer-events-none" />

      {/* Floor Plane */}
      <polygon points="0,768 1376,768 680,415 445,415" fill="url(#phi-floorGrad)" />

      {/* Side Outer Walls */}
      <polygon points="0,0 445,365 445,415 0,580" fill="#090e15" className="pointer-events-none" />
      <polygon points="1376,0 680,365 680,415 1376,620" fill="#090e15" className="pointer-events-none" />

      {/* Back Wall (Exit / Barrier Zone) */}
      <rect x="445" y="365" width="235" height="52" fill="#0b1119" stroke="#182332" strokeWidth="1" />
      <rect x="528" y="370" width="28" height="7" rx="1" fill="#ff2a2a" filter="url(#phi-softGlow)" />
      <text x="542" y="375.5" fontFamily="monospace" fontSize="5" fill="#ffffff" textAnchor="middle" fontWeight="bold">
        EXIT
      </text>

      {/* ==================== 2. CEILING BEAMS, DUCTS & LIGHTS ==================== */}
      <g className="pointer-events-none">
        <polygon points="180,0 245,0 482,365 468,365" fill="#131b26" stroke="#080c12" strokeWidth="1" />
        <polygon points="365,0 420,0 502,365 492,365" fill="#16202d" stroke="#080c12" strokeWidth="1" />
        <polygon points="550,0 605,0 532,365 524,365" fill="#16202d" stroke="#080c12" strokeWidth="1" />
        <polygon points="755,0 820,0 568,365 556,365" fill="#141d29" stroke="#080c12" strokeWidth="1" />
        <polygon points="990,0 1065,0 615,365 600,365" fill="#121a24" stroke="#080c12" strokeWidth="1" />

        <g fill="#121a24" stroke="#090d13" strokeWidth="1.5">
          <polygon points="0,42 1376,42 1376,92 0,92" />
          <polygon points="0,92 1376,92 1320,108 40,108" fill="#0b1017" />
          <polygon points="160,175 1130,175 1130,206 160,206" />
          <polygon points="285,258 920,258 920,278 285,278" />
          <polygon points="368,312 785,312 785,325 368,325" />
          <polygon points="415,345 715,345 715,353 415,353" />
        </g>

        <ellipse cx="635" cy="95" rx="36" ry="11" fill="#090d13" stroke="#223042" strokeWidth="2" />
        <ellipse cx="635" cy="95" rx="26" ry="7" fill="#131c28" />
        <path
          d="M615,95 L655,95 M635,88 L635,102 M621,90 L649,100 M621,100 L649,90"
          stroke="#26364a"
          strokeWidth="2"
        />

        <g stroke="#1f2d3d" strokeWidth="3" fill="none">
          <line x1="275" y1="0" x2="486" y2="365" />
          <line x1="283" y1="0" x2="488" y2="365" />
          <line x1="650" y1="0" x2="546" y2="365" />
          <line x1="875" y1="0" x2="585" y2="365" />
        </g>

        <g filter="url(#phi-glowCyan)">
          <polygon points="478,215 675,215 642,248 492,248" fill="none" stroke="#80f2ff" strokeWidth="2.5" />
          <line x1="478" y1="215" x2="642" y2="248" stroke="#00e5ff" strokeWidth="1.8" />
          <line x1="675" y1="215" x2="492" y2="248" stroke="#00e5ff" strokeWidth="1.8" />

          <polygon points="495,284 622,284 604,304 503,304" fill="none" stroke="#80f2ff" strokeWidth="2" />
          <line x1="495" y1="284" x2="604" y2="304" stroke="#00e5ff" strokeWidth="1.4" />

          <polygon points="505,328 592,328 582,340 510,340" fill="none" stroke="#80f2ff" strokeWidth="1.5" />

          <line x1="0" y1="138" x2="95" y2="138" stroke="#b3f7ff" strokeWidth="4" />
          <line x1="115" y1="215" x2="215" y2="215" stroke="#80f2ff" strokeWidth="3" />
          <line x1="1205" y1="158" x2="1355" y2="158" stroke="#b3f7ff" strokeWidth="4" />
          <line x1="945" y1="225" x2="1055" y2="225" stroke="#80f2ff" strokeWidth="3" />
          <line x1="795" y1="282" x2="875" y2="282" stroke="#80f2ff" strokeWidth="2.2" />
        </g>
      </g>

      {/* ==================== 3. FLOOR REFLECTIONS & TRON GRID LINES ==================== */}
      <g filter="url(#phi-floorBlur)" className="pointer-events-none">
        <polygon points="150,768 380,768 475,415 455,415" fill="url(#phi-cyanReflect)" />
        <polygon points="420,768 620,768 525,415 505,415" fill="url(#phi-orangeReflect)" />
        <polygon points="740,768 1060,768 615,415 585,415" fill="url(#phi-cyanReflect)" />
        <polygon points="1080,768 1376,768 675,415 645,415" fill="url(#phi-orangeReflect)" />
      </g>

      <g filter="url(#phi-glowCyan)" stroke="#70f0ff" strokeLinecap="round" className="pointer-events-none">
        <line x1="365" y1="768" x2="482" y2="415" strokeWidth="4.5" />
        <line x1="382" y1="768" x2="486" y2="415" strokeWidth="2" strokeDasharray="28 18" />
        <line x1="642" y1="768" x2="528" y2="415" strokeWidth="4.5" strokeDasharray="55 42" />
        <line x1="948" y1="768" x2="585" y2="415" strokeWidth="4.5" />
        <line x1="1085" y1="768" x2="615" y2="415" strokeWidth="3" />

        <line x1="0" y1="680" x2="365" y2="680" strokeWidth="4" />
        <line x1="165" y1="680" x2="225" y2="735" strokeWidth="4" />
        <line x1="250" y1="585" x2="412" y2="585" strokeWidth="3" />
        <line x1="340" y1="515" x2="442" y2="515" strokeWidth="2.2" />

        <line x1="948" y1="635" x2="1376" y2="635" strokeWidth="4" />
        <line x1="1075" y1="635" x2="1175" y2="715" strokeWidth="4" />
        <line x1="815" y1="548" x2="1120" y2="548" strokeWidth="3" />
        <line x1="715" y1="490" x2="910" y2="490" strokeWidth="2.2" />
      </g>

      <g
        filter="url(#phi-glowCyan)"
        fill="none"
        stroke="#85f4ff"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none"
      >
        {/* Clean Perspective Lane Arrow (Left Lane -> Inbound) */}
        <line x1="504" y1="566" x2="504" y2="634" strokeWidth="4.5" />
        <polyline points="480,612 504,636 528,612" strokeWidth="4.5" />

        {/* Clean Perspective Lane Arrow (Right Lane -> Toward Exit) */}
        <line x1="726" y1="664" x2="685" y2="604" strokeWidth="4.5" />
        <polyline points="656,625 684,602 722,625" strokeWidth="4.5" />

        <text x="235" y="638" fontFamily="monospace" fontSize="18" fill="#85f4ff" transform="skewX(-25)">
          08
        </text>
        <text x="1215" y="685" fontFamily="monospace" fontSize="22" fill="#85f4ff" transform="skewX(32)">
          B3
        </text>
      </g>

      {/* ==================== 4. SINGLE EXIT BARRIER GATE (INTERACTIVE EXIT) ==================== */}
      <g
        id="single-barrier"
        style={{
          filter:
            hoveredHotspot === 'parkdeck-exit-barrier'
              ? 'drop-shadow(0 0 8px rgba(0, 229, 255, 0.9))'
              : undefined,
        }}
        {...hotspotProps('parkdeck-exit-barrier')}
      >
        <rect x="476" y="365" width="112" height="62" fill="transparent" />
        <polygon points="482,422 572,422 568,416 486,416" fill="#1d2836" stroke="#0b1017" strokeWidth="1" />
        <rect
          x="490"
          y="394"
          width="14"
          height="24"
          rx="2"
          fill="#16202c"
          stroke={hoveredHotspot === 'parkdeck-exit-barrier' ? '#ffffff' : '#2d3e54'}
          strokeWidth="1"
        />
        <rect x="493" y="397" width="8" height="5" fill="#ff9429" filter="url(#phi-softGlow)" />
        <circle cx="497" cy="408" r="2" fill="#00e5ff" filter="url(#phi-softGlow)" />

        <rect x="504" y="399" width="60" height="3.5" rx="1" fill="#e8f1f8" />
        <line x1="505" y1="400.8" x2="563" y2="400.8" stroke="#ff6a00" strokeWidth="2" filter="url(#phi-glowOrange)" />
        <rect x="562" y="401" width="4" height="17" fill="#16202c" />
      </g>

      {/* ==================== 5. STRUCTURAL PILLARS & HOLOGRAPHIC BAY SIGNS ==================== */}
      {/* LEFT ROW OF PILLARS */}
      <g className="pointer-events-none">
        <g>
          <rect x="448" y="318" width="14" height="112" fill="url(#phi-pillarSide)" />
          <line x1="455" y1="335" x2="455" y2="380" stroke="#00e5ff" strokeWidth="2.5" filter="url(#phi-glowCyan)" />
        </g>
        <g>
          <rect x="404" y="255" width="22" height="198" fill="url(#phi-pillarSide)" />
          <rect x="394" y="255" width="10" height="198" fill="url(#phi-pillarDark)" />
          <line x1="415" y1="285" x2="415" y2="352" stroke="#00e5ff" strokeWidth="4" filter="url(#phi-glowCyan)" />
          <rect x="396" y="340" width="7" height="24" fill="#081822" stroke="#00e5ff" strokeWidth="0.8" />
          <line x1="398" y1="345" x2="401" y2="345" stroke="#00e5ff" strokeWidth="1.5" />
          <line x1="398" y1="350" x2="401" y2="350" stroke="#ff8800" strokeWidth="1.5" />
        </g>
        <g>
          <rect x="326" y="160" width="34" height="335" fill="url(#phi-pillarSide)" />
          <rect x="310" y="160" width="16" height="335" fill="url(#phi-pillarDark)" />
          <rect x="341" y="205" width="5" height="95" rx="2" fill="url(#phi-cyanNeon)" filter="url(#phi-glowCyan)" />
          <rect x="313" y="315" width="10" height="36" fill="#071620" stroke="#00e5ff" strokeWidth="1" />
          <text x="318" y="330" fontFamily="monospace" fontSize="6" fill="#00e5ff" textAnchor="middle">
            02
          </text>
          <rect x="315" y="336" width="6" height="10" fill="#00e5ff" opacity="0.5" />
        </g>
        <g>
          <rect x="195" y="0" width="54" height="585" fill="url(#phi-pillarSide)" />
          <rect x="168" y="0" width="27" height="585" fill="url(#phi-pillarDark)" />
          <rect x="186" y="355" width="9" height="150" fill="url(#phi-hazardStripes)" />
          <rect x="218" y="135" width="8" height="125" rx="3" fill="url(#phi-cyanNeon)" filter="url(#phi-glowCyan)" />
          <rect x="218" y="275" width="8" height="125" rx="3" fill="url(#phi-orangeNeon)" filter="url(#phi-glowOrange)" />
        </g>

        {/* RIGHT ROW OF PILLARS */}
        <g>
          <rect x="655" y="318" width="15" height="114" fill="url(#phi-pillarSide)" />
          <line x1="662" y1="335" x2="662" y2="382" stroke="#00e5ff" strokeWidth="2.5" filter="url(#phi-glowCyan)" />
        </g>
        <g>
          <rect x="722" y="255" width="24" height="205" fill="url(#phi-pillarSide)" />
          <rect x="746" y="255" width="11" height="205" fill="url(#phi-pillarDark)" />
          <line x1="734" y1="282" x2="734" y2="352" stroke="#00e5ff" strokeWidth="4" filter="url(#phi-glowCyan)" />
          <rect x="748" y="340" width="8" height="26" fill="#081822" stroke="#00e5ff" strokeWidth="0.8" />
        </g>
        <g>
          <rect x="822" y="155" width="38" height="350" fill="url(#phi-pillarSide)" />
          <rect x="860" y="155" width="18" height="350" fill="url(#phi-pillarDark)" />
          <rect x="838" y="198" width="6" height="100" rx="2" fill="url(#phi-cyanNeon)" filter="url(#phi-glowCyan)" />
          <rect x="863" y="312" width="12" height="40" fill="#071620" stroke="#00e5ff" strokeWidth="1" />
          <text x="869" y="328" fontFamily="monospace" fontSize="6" fill="#00e5ff" textAnchor="middle">
            B5
          </text>
        </g>
        <g>
          <rect x="975" y="0" width="58" height="605" fill="url(#phi-pillarSide)" />
          <rect x="1033" y="0" width="28" height="605" fill="url(#phi-pillarDark)" />
          <rect x="1000" y="125" width="8" height="130" rx="3" fill="url(#phi-cyanNeon)" filter="url(#phi-glowCyan)" />
          <rect x="1000" y="270" width="8" height="130" rx="3" fill="url(#phi-orangeNeon)" filter="url(#phi-glowOrange)" />
        </g>
      </g>

      {/* Interactive Digital Bay Terminal B3 on Pillar R1 */}
      <g
        id="parkdeck-terminal-hotspot"
        style={{
          filter:
            hoveredHotspot === 'parkdeck-terminal'
              ? 'drop-shadow(0 0 8px rgba(0, 229, 255, 0.9))'
              : undefined,
        }}
        {...hotspotProps('parkdeck-terminal')}
      >
        <rect x="1028" y="295" width="38" height="175" fill="transparent" />
        <rect
          x="1036"
          y="305"
          width="20"
          height="58"
          rx="2"
          fill={isTerminalScanned ? '#09242e' : '#06131c'}
          stroke={hoveredHotspot === 'parkdeck-terminal' ? '#ffffff' : isTerminalScanned ? '#39ff14' : '#00e5ff'}
          strokeWidth={hoveredHotspot === 'parkdeck-terminal' ? '2' : '1.2'}
        />
        <text x="1046" y="325" fontFamily="monospace" fontSize="10" fill="#70f0ff" textAnchor="middle" fontWeight="bold">
          B3
        </text>
        <line x1="1040" y1="333" x2="1052" y2="333" stroke="#00e5ff" strokeWidth="1.5" />
        <rect x="1040" y="340" width="12" height="16" fill={isTerminalScanned ? '#39ff14' : '#00e5ff'} opacity="0.45" />
        <g stroke="#ff8800" strokeWidth="2" fill="none" filter="url(#phi-softGlow)">
          <polyline points="1049,382 1043,388 1049,394" />
          <polyline points="1049,398 1043,404 1049,410" />
          <polyline points="1049,414 1043,420 1049,426" />
          <polyline points="1049,430 1043,436 1049,442" />
          <polyline points="1049,446 1043,452 1049,458" />
        </g>
      </g>

      {/* ==================== 6. ATMOSPHERIC VIGNETTE & WALK TARGET / HOTSPOTS ==================== */}
      <rect x="0" y="0" width="1376" height="768" fill="none" stroke="#04070c" strokeWidth="12" opacity="0.6" className="pointer-events-none" />

      {walkTarget && (
        <g
          key={walkTarget.key}
          transform={`translate(${walkTarget.x}, ${walkTarget.y})`}
          className="pointer-events-none"
        >
          <ellipse
            cx="0"
            cy="0"
            rx="24"
            ry="9"
            fill="none"
            stroke="#00e5ff"
            strokeWidth="2.5"
            className="phi-walk-target-ring"
          />
          <circle cx="0" cy="0" r="3.5" fill="#00e5ff" opacity="0.9" />
        </g>
      )}

      {showHotspots &&
        PARKHAUS_INTERIOR_HOTSPOTS.map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 22 : 16}
                fill="rgba(0, 229, 255, 0.14)"
                stroke={isHovered ? '#ffffff' : '#00e5ff'}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle r="5" fill={isHovered ? '#ff8800' : '#00e5ff'} />
            </g>
          );
        })}
    </svg>
  );
};
