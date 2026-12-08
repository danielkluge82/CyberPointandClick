import React from 'react';

export type HarborHotspotId =
  | 'harbor-foodtruck'
  | 'harbor-ship'
  | 'harbor-crane'
  | 'harbor-pole'
  | 'harbor-rope'
  | 'harbor-magnet'
  | 'harbor-water';

export interface HarborHotspotDef {
  id: HarborHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const HARBOR_HOTSPOTS: HarborHotspotDef[] = [
  {
    id: 'harbor-foodtruck',
    label: 'Cyber-Foodtruck',
    standPoint: { x: 946, y: 438 },
    faceDirection: 'right',
    markerPos: { x: 960, y: 402 },
  },
  {
    id: 'harbor-ship',
    label: 'TRON-Containerschiff',
    standPoint: { x: 725, y: 486 },
    faceDirection: 'left',
    markerPos: { x: 400, y: 485 },
  },
  {
    id: 'harbor-crane',
    label: 'Portalkran',
    standPoint: { x: 545, y: 444 },
    faceDirection: 'left',
    markerPos: { x: 470, y: 270 },
  },
  {
    id: 'harbor-pole',
    label: 'Carbon-Stab',
    standPoint: { x: 560, y: 440 },
    faceDirection: 'right',
    markerPos: { x: 580, y: 408 },
  },
  {
    id: 'harbor-rope',
    label: 'Kevlar-Seil (Winde)',
    standPoint: { x: 682, y: 458 },
    faceDirection: 'right',
    markerPos: { x: 698, y: 452 },
  },
  {
    id: 'harbor-magnet',
    label: 'Neodym-Magnet (Wartungsbox)',
    standPoint: { x: 492, y: 440 },
    faceDirection: 'right',
    markerPos: { x: 496, y: 422 },
  },
  {
    id: 'harbor-water',
    label: 'Kaimauer / Hafenbecken',
    standPoint: { x: 695, y: 490 },
    faceDirection: 'left',
    markerPos: { x: 710, y: 552 },
  },
];

interface HarborSceneProps {
  showHotspots?: boolean;
  hoveredHotspot?: HarborHotspotId | null;
  hasHarborPole?: boolean;
  hasHarborRope?: boolean;
  hasHarborMagnet?: boolean;
  onHotspotHover?: (id: HarborHotspotId | null) => void;
  onHotspotClick?: (id: HarborHotspotId) => void;
  onHotspotContextMenu?: (id: HarborHotspotId) => void;
  walkTarget?: { x: number; y: number; key: number } | null;
}

export const HarborScene: React.FC<HarborSceneProps> = ({
  showHotspots = false,
  hoveredHotspot = null,
  hasHarborPole = false,
  hasHarborRope = false,
  hasHarborMagnet = false,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget = null,
}) => {
  const hotspotProps = (id: HarborHotspotId) => ({
    className: 'cursor-pointer',
    onMouseEnter: () => onHotspotHover?.(id),
    onMouseLeave: () => onHotspotHover?.(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onHotspotClick?.(id);
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onHotspotContextMenu?.(id);
    },
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 675"
      className="w-full h-full block select-none bg-[#010408]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes harbor-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes harbor-wave-drift-r {
            0%, 100% { transform: translate(0px, 0px); opacity: 0.55; }
            50% { transform: translate(16px, 1.4px); opacity: 0.9; }
          }
          @keyframes harbor-wave-drift-l {
            0%, 100% { transform: translate(0px, 0px); opacity: 0.45; }
            50% { transform: translate(-14px, -1.2px); opacity: 0.85; }
          }
          @keyframes harbor-shimmer-pulse {
            0%, 100% { opacity: 0.35; transform: scaleX(0.96); }
            50% { opacity: 0.78; transform: scaleX(1.04); }
          }
          @keyframes harbor-water-ring {
            0% { transform: scale(0.35); opacity: 0.65; }
            100% { transform: scale(1.6); opacity: 0; }
          }
          .harbor-walk-target-ring {
            animation: harbor-target-ping 0.75s ease-out forwards;
          }
          .harbor-wave-r {
            animation: harbor-wave-drift-r 6.5s ease-in-out infinite;
          }
          .harbor-wave-l {
            animation: harbor-wave-drift-l 7.8s ease-in-out infinite;
          }
          .harbor-shimmer {
            transform-box: fill-box;
            transform-origin: center;
            animation: harbor-shimmer-pulse 4.4s ease-in-out infinite;
          }
          .harbor-ripple-ring {
            transform-box: fill-box;
            transform-origin: center;
            animation: harbor-water-ring 3.6s ease-out infinite;
          }
        `}</style>
        {/* Tiefschwarzer Nachthimmel */}
        <linearGradient id="hafen-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#010408" />
          <stop offset="45%" stopColor="#040d17" />
          <stop offset="62%" stopColor="#071929" />
          <stop offset="100%" stopColor="#020509" />
        </linearGradient>

        {/* Tiefes Hafenwasser (setzt sich deutlich vom Himmel & dunklem Betonpier ab) */}
        <linearGradient id="hafen-water-surface" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#031a2b" />
          <stop offset="22%" stopColor="#05243b" />
          <stop offset="58%" stopColor="#04192a" />
          <stop offset="100%" stopColor="#020c16" />
        </linearGradient>

        {/* Horizont-Glühen hinter der Stadt */}
        <radialGradient id="hafen-city-aura" cx="72%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.18" />
          <stop offset="45%" stopColor="#006688" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#010408" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="hafen-orange-aura" cx="85%" cy="45%" r="30%">
          <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#010408" stopOpacity="0" />
        </radialGradient>

        {/* Neon-Glow-Filter */}
        <filter id="hafen-glow-c" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2" result="b1" />
          <feGaussianBlur stdDeviation="5.5" result="b2" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="hafen-glow-o" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2" result="b1" />
          <feGaussianBlur stdDeviation="5.5" result="b2" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Wasserspiegelungen */}
        <linearGradient id="hafen-refl-orange" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.5" />
          <stop offset="40%" stopColor="#ff6b00" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="hafen-refl-cyan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.38" />
          <stop offset="50%" stopColor="#00f0ff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
        </linearGradient>

        {/* Foodtruck Neon-Glow-Filter */}
        <filter id="hafen-ft-glow-c" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hafen-ft-glow-m" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 1. HINTERGRUND & ATMOSPHÄRE */}
      <rect width="1200" height="675" fill="url(#hafen-sky-grad)" />
      <rect width="1200" height="675" fill="url(#hafen-city-aura)" />
      <rect width="1200" height="675" fill="url(#hafen-orange-aura)" />

      {/* 2. DETAILLIERTE SKYLINE MIT NEON-EFFEKTEN */}
      <g id="hafen-skyline">
        {/* Hintere Wolkenkratzer-Reihe (Dunstig) */}
        <g fill="#050e17">
          <polygon points="560,390 560,255 605,248 605,390" />
          <polygon points="665,390 665,195 715,188 715,390" />
          <polygon points="805,390 805,165 860,158 860,390" />
          <polygon points="960,390 960,145 1020,138 1020,390" />
          <polygon points="1120,390 1120,175 1175,168 1175,390" />
        </g>

        {/* Vordere Wolkenkratzer-Reihe (Scharf) */}
        <g fill="#071421">
          <polygon points="600,390 600,220 655,212 655,390" />
          <polygon points="675,390 675,175 730,168 730,390" />
          <polygon points="745,390 745,205 805,198 805,390" />
          <polygon points="825,390 825,135 890,125 890,390" />
          <polygon points="905,390 905,105 965,98 965,390" />
          <polygon points="980,390 980,165 1040,158 1040,390" />
          <polygon points="1055,390 1055,120 1125,110 1125,390" />
          <polygon points="1140,390 1140,185 1200,178 1200,390" />
        </g>

        {/* Antennen & Dachspitzen */}
        <g stroke="#00f0ff" strokeWidth="1.2" opacity="0.8">
          <line x1="855" y1="130" x2="855" y2="92" />
          <line x1="935" y1="102" x2="935" y2="58" />
          <line x1="1090" y1="115" x2="1090" y2="75" />
          <circle cx="935" cy="56" r="2" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
          <circle cx="1090" cy="73" r="2" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
        </g>

        {/* Neon-Konturen & vertikale Lichtstreifen an den Gebäuden */}
        <g fill="none" strokeWidth="1.5">
          <polyline points="612,355 612,232 642,228" stroke="#ff6b00" filter="url(#hafen-glow-o)" />
          <line x1="690" y1="365" x2="690" y2="188" stroke="#00f0ff" strokeOpacity="0.6" />
          <polyline points="748,360 748,215 792,210 792,360" stroke="#ff6b00" filter="url(#hafen-glow-o)" />
          <polyline points="875,370 875,142 842,146" stroke="#00f0ff" filter="url(#hafen-glow-c)" />
          <line x1="862" y1="365" x2="862" y2="160" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.5" />
          <polyline points="920,365 920,118 952,114 952,365" stroke="#00f0ff" filter="url(#hafen-glow-c)" />
          <polyline points="1058,360 1058,134 1105,128" stroke="#ff6b00" filter="url(#hafen-glow-o)" />
          <line x1="1072" y1="355" x2="1072" y2="150" stroke="#ff6b00" strokeWidth="1" strokeOpacity="0.5" />
          <polyline points="1152,365 1152,198 1188,194" stroke="#00f0ff" filter="url(#hafen-glow-c)" />
        </g>

        {/* Feine Licht-Etagenbänder */}
        <g stroke="#00f0ff" strokeWidth="1" strokeDasharray="3 5" opacity="0.45">
          <line x1="835" y1="185" x2="880" y2="180" />
          <line x1="835" y1="215" x2="880" y2="210" />
          <line x1="915" y1="155" x2="958" y2="150" />
          <line x1="915" y1="185" x2="958" y2="180" />
          <line x1="915" y1="215" x2="958" y2="210" />
        </g>
        <g stroke="#ff6b00" strokeWidth="1" strokeDasharray="4 6" opacity="0.45">
          <line x1="1065" y1="170" x2="1115" y2="164" />
          <line x1="1065" y1="205" x2="1115" y2="199" />
        </g>
      </g>

      {/* 3. WASSER, MINI-WELLEN & PERSPEKTIVISCHES TRON-RASTER */}
      <g id="hafen-water-grid">
        {/* Flüssige Wasserfläche im gesamten Hafenbecken */}
        <rect x="0" y="392" width="1200" height="283" fill="url(#hafen-water-surface)" />

        {/* Horizont-Lichtlinie */}
        <line
          x1="0"
          y1="392"
          x2="1200"
          y2="392"
          stroke="#00f0ff"
          strokeWidth="1.6"
          strokeOpacity="0.65"
          filter="url(#hafen-glow-c)"
        />

        {/* Horizontale Rasterlinien (dezenter, damit die Wellen dominieren) */}
        <g stroke="#00f0ff" strokeWidth="0.9" strokeOpacity="0.16">
          <line x1="0" y1="406" x2="1200" y2="406" />
          <line x1="0" y1="424" x2="1200" y2="424" />
          <line x1="0" y1="446" x2="1200" y2="446" />
          <line x1="0" y1="474" x2="1200" y2="474" />
          <line x1="0" y1="508" x2="1200" y2="508" />
          <line x1="0" y1="548" x2="1200" y2="548" />
          <line x1="0" y1="596" x2="1200" y2="596" />
          <line x1="0" y1="652" x2="1200" y2="652" />
        </g>

        {/* Tiefenlinien */}
        <g stroke="#00f0ff" strokeWidth="0.9" strokeOpacity="0.18">
          <line x1="360" y1="392" x2="-240" y2="495" />
          <line x1="405" y1="392" x2="-120" y2="640" />
          <line x1="450" y1="392" x2="60" y2="675" />
          <line x1="495" y1="392" x2="260" y2="675" />
          <line x1="540" y1="392" x2="460" y2="675" />
          <line x1="585" y1="392" x2="660" y2="675" />
          <line x1="630" y1="392" x2="860" y2="675" />
          <line x1="675" y1="392" x2="1060" y2="675" />
          <line x1="720" y1="392" x2="1260" y2="650" />
          <line x1="765" y1="392" x2="1400" y2="540" />
        </g>

        {/* Dezente Skyline-Spiegelungen im Wasser */}
        <rect x="830" y="395" width="55" height="45" fill="url(#hafen-refl-cyan)" opacity="0.55" />
        <rect x="910" y="395" width="50" height="55" fill="url(#hafen-refl-cyan)" opacity="0.65" />
        <rect x="1060" y="395" width="60" height="50" fill="url(#hafen-refl-orange)" opacity="0.55" />

        {/* Animierte Mini-Wellenkämme: Ferne (fein, links neben dem Pier) */}
        <g
          className="harbor-wave-r"
          fill="none"
          stroke="#38bdf8"
          strokeLinecap="round"
          strokeWidth="1.1"
          strokeOpacity="0.48"
        >
          <path d="M 18,402 q 14,-2.5 28,0 t 28,0 t 28,0" />
          <path d="M 165,408 q 12,-2 24,0 t 24,0" />
          <path d="M 45,420 q 16,-3 32,0 t 32,0 t 32,0" />
          <path d="M 225,418 q 13,-2.4 26,0 t 26,0" />
          <path d="M 110,436 q 18,-3.2 36,0 t 36,0" />
          <path d="M 15,452 q 17,-3 34,0 t 34,0 t 34,0" />
          <path d="M 245,456 q 15,-2.8 30,0 t 30,0" />
        </g>

        {/* Animierte Mini-Wellenkämme: Mittelbereich (Hafenbecken & rechter Wasserkanal) */}
        <g
          className="harbor-wave-l"
          fill="none"
          stroke="#00f0ff"
          strokeLinecap="round"
          strokeWidth="1.35"
          strokeOpacity="0.52"
        >
          <path d="M 65,472 q 20,-3.5 40,0 t 40,0" />
          <path d="M 210,478 q 18,-3 36,0 t 36,0" />
          <path d="M 600,504 q 20,-3.5 40,0 t 40,0" />
          <path d="M 670,528 q 22,-3.8 44,0 t 44,0" />
          <path d="M 805,534 q 20,-3.5 40,0 t 40,0 t 40,0" />
          <path d="M 935,500 q 18,-3.2 36,0 t 36,0" />
          <path d="M 1055,470 q 18,-3 36,0 t 36,0" />
          <path d="M 1120,450 q 15,-2.5 30,0 t 30,0" />
        </g>

        {/* Animierte Mini-Wellenkämme: Vordergrund (unter Schiff, vor Kai, gut sichtbar) */}
        <g
          className="harbor-wave-r"
          fill="none"
          stroke="#38bdf8"
          strokeLinecap="round"
          strokeWidth="1.6"
          strokeOpacity="0.62"
          style={{ animationDelay: '-2.1s' }}
        >
          <path d="M 25,565 q 24,-4.5 48,0 t 48,0 t 48,0" />
          <path d="M 190,592 q 26,-4.8 52,0 t 52,0" />
          <path d="M 410,602 q 26,-4.6 52,0 t 52,0 t 52,0" />
          <path d="M 645,585 q 24,-4.2 48,0 t 48,0" />
          <path d="M 760,618 q 25,-4.5 50,0 t 50,0" />
          <path d="M 88,632 q 28,-5 56,0 t 56,0" />
          <path d="M 315,648 q 30,-5.2 60,0 t 60,0" />
          <path d="M 555,642 q 28,-5 56,0 t 56,0" />
          <path d="M 725,658 q 26,-4.6 52,0 t 52,0" />
        </g>

        {/* Zweite helle Mini-Glanzkamm-Ebene für lebendige Bewegung */}
        <g
          className="harbor-wave-l"
          fill="none"
          stroke="#7dd3fc"
          strokeLinecap="round"
          strokeWidth="1.2"
          strokeOpacity="0.45"
          style={{ animationDelay: '-3.8s' }}
        >
          <path d="M 120,580 q 18,-3.2 36,0 t 36,0" />
          <path d="M 515,576 q 18,-3.2 36,0 t 36,0" />
          <path d="M 255,615 q 22,-4 44,0 t 44,0" />
          <path d="M 605,612 q 22,-3.8 44,0 t 44,0" />
          <path d="M 455,662 q 24,-4 48,0 t 48,0" />
          <path d="M 855,546 q 16,-2.8 32,0 t 32,0" />
        </g>

        {/* Lappendes Wasser direkt an der Kaimauer (entlang Pier & Vordergrund-Kai) */}
        <g
          className="harbor-shimmer"
          fill="none"
          stroke="#67e8f9"
          strokeLinecap="round"
          strokeWidth="1.4"
        >
          <line x1="348" y1="444" x2="405" y2="456" strokeDasharray="10 8" />
          <line x1="455" y1="467" x2="545" y2="486" strokeDasharray="14 9" />
          <line x1="600" y1="498" x2="775" y2="535" strokeDasharray="16 10" />
          <line x1="795" y1="535" x2="945" y2="496" strokeDasharray="14 9" />
          <line x1="990" y1="485" x2="1150" y2="446" strokeDasharray="12 8" />
          <line x1="825" y1="595" x2="892" y2="668" strokeDasharray="14 8" />
        </g>

        {/* Flimmernde Lichtreflexe auf dem Wasser (Skyline & Hafenlichter) */}
        <g className="harbor-shimmer" strokeLinecap="round" fill="none">
          <g stroke="#00f0ff" strokeWidth="1.6" strokeOpacity="0.5">
            <line x1="822" y1="528" x2="862" y2="528" />
            <line x1="832" y1="539" x2="854" y2="539" />
            <line x1="910" y1="510" x2="942" y2="510" />
            <line x1="636" y1="544" x2="672" y2="544" />
            <line x1="642" y1="556" x2="666" y2="556" />
          </g>
          <g stroke="#ff6b00" strokeWidth="1.7" strokeOpacity="0.48">
            <line x1="762" y1="545" x2="798" y2="545" />
            <line x1="770" y1="558" x2="792" y2="558" />
            <line x1="872" y1="582" x2="906" y2="582" />
            <line x1="998" y1="545" x2="1028" y2="545" />
            <line x1="340" y1="588" x2="405" y2="588" />
            <line x1="355" y1="598" x2="395" y2="598" />
          </g>
        </g>

        {/* Subtile Regentropfen-Ringe auf der Wasseroberfläche */}
        <g fill="none" stroke="#67e8f9" strokeWidth="1.1">
          <ellipse cx="145" cy="588" rx="14" ry="4.5" className="harbor-ripple-ring" />
          <ellipse
            cx="505"
            cy="616"
            rx="16"
            ry="5"
            className="harbor-ripple-ring"
            style={{ animationDelay: '-1.3s' }}
          />
          <ellipse
            cx="725"
            cy="575"
            rx="14"
            ry="4.5"
            className="harbor-ripple-ring"
            style={{ animationDelay: '-2.4s' }}
          />
          <ellipse
            cx="865"
            cy="522"
            rx="11"
            ry="3.6"
            className="harbor-ripple-ring"
            style={{ animationDelay: '-0.8s' }}
          />
          <ellipse
            cx="285"
            cy="650"
            rx="17"
            ry="5.2"
            className="harbor-ripple-ring"
            style={{ animationDelay: '-1.9s' }}
          />
        </g>
      </g>

      {/* 4. HAFENKAI, WEGE, BELEUCHTUNG & CONTAINER-TERMINAL */}
      <g id="hafen-infrastructure">
        {/* Haupt-Pier (Mitte/Rechts) */}
        <polygon points="330,426 650,382 1170,425 785,518" fill="#050e17" />
        <polygon points="330,426 785,518 785,535 330,439" fill="#03080e" />
        <polygon points="785,518 1170,425 1170,439 785,535" fill="#040b13" />

        {/* Zugangswege & Fahrbahnen */}
        <g fill="none">
          <polygon points="480,446 760,402 885,418 615,472" fill="#07131f" />
          <polyline points="480,446 760,402" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.6" />
          <polyline points="615,472 885,418" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.6" />
          <line
            x1="548"
            y1="459"
            x2="822"
            y2="410"
            stroke="#ff6b00"
            strokeWidth="1.3"
            strokeDasharray="12 8"
            filter="url(#hafen-glow-o)"
          />

          {/* Querweg zur Kaimauer mit Fußgängerüberweg */}
          <polygon points="645,466 685,458 750,472 710,480" fill="#081624" />
          <g stroke="#00f0ff" strokeWidth="1.2" strokeOpacity="0.75">
            <line x1="655" y1="468" x2="682" y2="462" />
            <line x1="668" y1="471" x2="695" y2="465" />
            <line x1="681" y1="474" x2="708" y2="468" />
            <line x1="694" y1="477" x2="721" y2="471" />
          </g>
        </g>

        {/* Vordergrund-Kai & Hafenstraße */}
        <g id="hafen-foreground-road">
          <polygon points="835,575 1200,485 1200,675 925,675" fill="#040b12" />
          <polygon points="835,575 925,675 905,675 835,595" fill="#02060b" />

          <polygon points="900,592 1200,515 1200,635 985,675" fill="#07131f" />
          <line x1="900" y1="592" x2="1200" y2="515" stroke="#00f0ff" strokeWidth="1.6" filter="url(#hafen-glow-c)" />
          <line x1="985" y1="675" x2="1200" y2="635" stroke="#00f0ff" strokeWidth="1.6" filter="url(#hafen-glow-c)" />
          <line
            x1="942"
            y1="634"
            x2="1200"
            y2="575"
            stroke="#ff6b00"
            strokeWidth="2"
            strokeDasharray="22 14"
            filter="url(#hafen-glow-o)"
          />

          <g stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.45">
            <line x1="870" y1="582" x2="900" y2="592" />
            <line x1="930" y1="567" x2="960" y2="577" />
            <line x1="990" y1="552" x2="1020" y2="562" />
            <line x1="1050" y1="537" x2="1080" y2="547" />
            <line x1="1110" y1="522" x2="1140" y2="532" />
          </g>
        </g>

        {/* Gestapelte Container-Blöcke */}
        <g id="hafen-terminal-containers" strokeWidth="1.2">
          <g fill="#081624" stroke="#00f0ff">
            <polygon points="565,422 640,411 665,418 590,429" />
            <polygon points="565,422 590,429 590,388 565,381" />
            <polygon points="590,429 665,418 665,377 590,388" />
            <line x1="565" y1="402" x2="590" y2="409" />
            <line x1="590" y1="409" x2="665" y2="398" />
          </g>
          <g fill="#0b1520" stroke="#ff6b00">
            <polygon points="685,410 760,399 785,406 710,417" />
            <polygon points="685,410 710,417 710,376 685,369" />
            <polygon points="710,417 785,406 785,365 710,376" />
            <line x1="685" y1="390" x2="710" y2="397" />
            <line x1="710" y1="397" x2="785" y2="386" />
          </g>
          <g fill="#07131f" stroke="#00f0ff" opacity="0.85">
            <polygon points="815,408 885,398 910,405 840,415" />
            <polygon points="815,408 840,415 840,380 815,373" />
            <polygon points="840,415 910,405 910,370 840,380" />
          </g>
        </g>

        {/* Straßenlaternen */}
        <g id="hafen-streetlights" stroke="#00f0ff" strokeWidth="1.4" fill="none">
          <polyline points="625,468 625,432 638,428" />
          <circle cx="639" cy="428" r="2" fill="#00f0ff" filter="url(#hafen-glow-c)" />
          <polyline points="755,442 755,408 768,404" />
          <circle cx="769" cy="404" r="2" fill="#00f0ff" filter="url(#hafen-glow-c)" />
          <polyline points="920,588 920,536 938,530" />
          <circle cx="940" cy="530" r="2.5" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
          <polyline points="1075,548 1075,498 1093,492" />
          <circle cx="1095" cy="492" r="2.5" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
        </g>

        {/* Haupt-Kaimauer-Leuchtlinie & Poller */}
        <polyline points="330,426 785,518 1170,425" fill="none" stroke="#00f0ff" strokeWidth="2.4" filter="url(#hafen-glow-c)" />
        <polyline points="835,575 1200,485" fill="none" stroke="#00f0ff" strokeWidth="2.6" filter="url(#hafen-glow-c)" />

        <g fill="#ff6b00" filter="url(#hafen-glow-o)">
          <circle cx="410" cy="442" r="2.8" />
          <circle cx="535" cy="467" r="3" />
          <circle cx="660" cy="492" r="3.2" />
          <circle cx="780" cy="517" r="3.5" />
          <circle cx="885" cy="563" r="3.5" />
          <circle cx="1010" cy="532" r="3.2" />
        </g>
      </g>

      {/* 5. DETAILLIERTER CONTAINERKRAN (PORTALKRAN) */}
      <g
        id="hafen-crane"
        stroke={hoveredHotspot === 'harbor-crane' ? '#ffffff' : '#00f0ff'}
        fill="none"
        strokeLinejoin="round"
        filter="url(#hafen-glow-c)"
        {...hotspotProps('harbor-crane')}
      >
        <rect x="412" y="160" width="160" height="282" fill="transparent" stroke="none" />
        <line x1="395" y1="444" x2="545" y2="416" stroke="#ff6b00" strokeWidth="1.5" filter="url(#hafen-glow-o)" />
        <line x1="470" y1="418" x2="600" y2="394" stroke="#ff6b00" strokeWidth="1.2" opacity="0.7" />

        <g strokeWidth="1.5" opacity="0.65">
          <polyline points="485,412 485,175 565,182 565,400" />
          <line x1="485" y1="295" x2="565" y2="290" />
          <line x1="485" y1="295" x2="565" y2="182" strokeWidth="1" />
          <line x1="565" y1="290" x2="485" y2="175" strokeWidth="1" />
        </g>

        <g strokeWidth="2.6">
          <line x1="420" y1="438" x2="420" y2="165" />
          <line x1="510" y1="422" x2="510" y2="175" />
          <line x1="420" y1="312" x2="510" y2="304" />
          <line x1="420" y1="322" x2="510" y2="314" strokeWidth="1.5" />
          <line x1="420" y1="312" x2="510" y2="230" strokeWidth="1.4" />
          <line x1="510" y1="304" x2="420" y2="225" strokeWidth="1.4" />
        </g>

        <g fill="#040b12" strokeWidth="2">
          <rect x="408" y="434" width="24" height="8" />
          <rect x="498" y="418" width="24" height="8" />
          <circle cx="420" cy="438" r="2.2" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
          <circle cx="510" cy="422" r="2.2" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
        </g>

        <g strokeWidth="2.4">
          <polygon points="150,222 615,256 615,268 150,235" />
          <polyline
            points="175,224 205,238 235,228 265,242 295,232 325,246 355,236 385,250 415,240 445,254 475,244 505,258 535,248 565,263"
            strokeWidth="1.3"
          />
          <polygon points="525,232 595,237 595,255 525,250" fill="#06121e" strokeWidth="1.8" />
        </g>

        <g strokeWidth="2">
          <polygon points="420,165 465,105 510,175" />
          <line x1="465" y1="105" x2="150" y2="222" />
          <line x1="465" y1="105" x2="295" y2="232" />
          <line x1="465" y1="105" x2="615" y2="256" />
          <circle cx="465" cy="102" r="3.5" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
        </g>

        <g>
          <rect x="242" y="238" width="36" height="11" fill="#05111c" strokeWidth="1.8" />
          <polygon points="246,249 266,249 262,262 242,262" fill="#081929" strokeWidth="1.4" />
          <line x1="250" y1="262" x2="250" y2="335" strokeWidth="1.1" />
          <line x1="272" y1="249" x2="272" y2="335" strokeWidth="1.1" />
          <rect x="232" y="335" width="58" height="5" stroke="#ff6b00" fill="#05111c" filter="url(#hafen-glow-o)" />
          <g fill="#0a1622" stroke="#ff6b00" strokeWidth="1.5" filter="url(#hafen-glow-o)">
            <polygon points="232,340 290,340 290,366 232,366" />
            <polygon points="290,340 306,334 306,360 290,366" />
            <polygon points="232,340 248,334 306,334 290,340" />
          </g>
        </g>
      </g>

      {/* Interaktives Hafenbecken vor der Kaimauer (zum Magnetangeln) */}
      <g id="hafen-water-hotspot" {...hotspotProps('harbor-water')}>
        <polygon
          points="608,488 785,522 1052,458 1088,512 818,605 588,562"
          fill="transparent"
          stroke={hoveredHotspot === 'harbor-water' ? '#00f0ff' : 'none'}
          strokeWidth="1.2"
          strokeDasharray="6 6"
          strokeOpacity="0.45"
        />
      </g>

      {/* 6. DETAILLIERTES CONTAINERSCHIFF IM TRON-STIL */}
      <g id="hafen-cargo-ship" {...hotspotProps('harbor-ship')}>
        <polygon points="130,492 195,480 548,496 602,512 528,562 152,542" fill="transparent" />
        <ellipse cx="375" cy="576" rx="240" ry="26" fill="url(#hafen-refl-orange)" />
        <ellipse cx="365" cy="564" rx="205" ry="15" fill="url(#hafen-refl-cyan)" />
        <path
          d="M 142,546 Q 340,568 535,566 Q 585,545 604,518"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="1.2"
          strokeOpacity="0.45"
          strokeDasharray="14 8"
        />

        <path d="M 130,492 L 152,542 L 528,562 L 602,512 L 548,496 L 195,480 Z" fill="#040b12" />
        <polygon points="130,492 195,480 548,496 602,512 522,520 182,502" fill="#071522" />

        <g strokeWidth="1.2">
          <g fill="#081826" stroke="#00f0ff" filter="url(#hafen-glow-c)">
            <polygon points="272,492 355,496 355,462 272,458" />
            <polygon points="355,496 376,489 376,455 355,462" />
            <polygon points="272,458 293,451 376,455 355,462" />
            <line x1="272" y1="475" x2="355" y2="479" />
            <line x1="314" y1="460" x2="314" y2="494" />
          </g>

          <g fill="#0c1520" stroke="#ff6b00" filter="url(#hafen-glow-o)">
            <polygon points="368,497 452,501 452,467 368,463" />
            <polygon points="452,501 473,494 473,460 452,467" />
            <polygon points="368,463 389,456 473,460 452,467" />
            <line x1="368" y1="480" x2="452" y2="484" />
            <line x1="410" y1="465" x2="410" y2="499" />
          </g>

          <g fill="#081826" stroke="#00f0ff" filter="url(#hafen-glow-c)">
            <polygon points="464,502 526,505 526,482 464,479" />
            <polygon points="526,505 544,498 544,475 526,482" />
            <polygon points="464,479 482,472 544,475 526,482" />
            <line x1="495" y1="480" x2="495" y2="503" />
          </g>
        </g>

        <g fill="#06121e" stroke="#00f0ff" strokeLinejoin="round" filter="url(#hafen-glow-c)">
          <polygon points="182,492 182,434 246,437 246,495" strokeWidth="2" />
          <polygon points="246,495 264,488 264,431 246,437" strokeWidth="1.6" />
          <polygon points="182,434 200,428 264,431 246,437" strokeWidth="1.6" />
          <line x1="182" y1="454" x2="246" y2="457" strokeWidth="1.1" />
          <line x1="182" y1="473" x2="246" y2="476" strokeWidth="1.1" />

          <polygon points="174,434 256,438 256,423 174,419" strokeWidth="2" />
          <polygon points="256,438 272,432 272,418 256,423" strokeWidth="1.5" />

          <polygon points="150,488 150,448 175,449 175,489" strokeWidth="1.8" />
          <line x1="150" y1="458" x2="175" y2="459" stroke="#ff6b00" strokeWidth="2" filter="url(#hafen-glow-o)" />

          <line x1="214" y1="421" x2="214" y2="396" strokeWidth="1.8" />
          <line x1="198" y1="404" x2="230" y2="405" strokeWidth="1.8" />
          <line x1="205" y1="412" x2="223" y2="413" strokeWidth="1.3" />
          <circle cx="214" cy="394" r="2.5" fill="#ff6b00" stroke="none" filter="url(#hafen-glow-o)" />
        </g>

        <polygon points="179,423 251,426 251,432 179,429" fill="#ff6b00" filter="url(#hafen-glow-o)" />

        <g fill="#0a1622" stroke="#ff6b00" strokeWidth="1.4" filter="url(#hafen-glow-o)">
          <path d="M 192,482 Q 212,489 232,484 L 228,476 L 196,475 Z" />
        </g>

        <g stroke="#00f0ff" strokeWidth="1.5" filter="url(#hafen-glow-c)">
          <line x1="565" y1="504" x2="565" y2="474" />
          <circle cx="565" cy="472" r="2" fill="#00f0ff" />
        </g>

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="130,492 182,502 522,520 602,512" stroke="#00f0ff" strokeWidth="2.5" filter="url(#hafen-glow-c)" />
          <line x1="528" y1="562" x2="522" y2="520" stroke="#00f0ff" strokeWidth="1.6" filter="url(#hafen-glow-c)" />
          <circle cx="556" cy="524" r="2.5" stroke="#00f0ff" strokeWidth="1.4" filter="url(#hafen-glow-c)" />

          <g fill="#00f0ff" stroke="none" filter="url(#hafen-glow-c)">
            <circle cx="245" cy="516" r="1.8" />
            <circle cx="268" cy="517" r="1.8" />
            <circle cx="291" cy="518" r="1.8" />
            <circle cx="314" cy="519" r="1.8" />
            <circle cx="337" cy="520" r="1.8" />
            <circle cx="360" cy="521" r="1.8" />
            <circle cx="383" cy="522" r="1.8" />
            <circle cx="406" cy="523" r="1.8" />
            <circle cx="429" cy="524" r="1.8" />
            <circle cx="452" cy="525" r="1.8" />
            <circle cx="475" cy="526" r="1.8" />
          </g>

          <polyline points="152,542 528,562 602,512" stroke="#ff6b00" strokeWidth="3" filter="url(#hafen-glow-o)" />
          <line x1="524" y1="542" x2="590" y2="513" stroke="#ff6b00" strokeWidth="1.6" filter="url(#hafen-glow-o)" />
        </g>
      </g>

      {/* 7. CYBER-FOODTRUCK AM HAUPT-PIER NEBEN DEM RECHTEN BLAUEN CONTAINER */}
      <g
        id="hafen-foodtruck"
        transform="translate(898, 361) scale(0.165)"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        {...hotspotProps('harbor-foodtruck')}
      >
        {/* Boden-Glow unter dem Truck */}
        <ellipse cx="400" cy="410" rx="285" ry="26" fill="#ff007f" opacity="0.18" />

        {/* Dunkle Chassis-Fläche für saubere Deckung über der Hafenstraße */}
        <polygon
          points="110,375 110,165 510,105 635,125 660,295 695,315 695,365 565,375"
          fill="#040b14"
          fillOpacity="0.94"
        />

        {/* Fahrzeugkörper (Hauptrahmen in Cyan) */}
        <g
          stroke={hoveredHotspot === 'harbor-foodtruck' ? '#ffffff' : '#00f3ff'}
          strokeWidth="3.5"
          filter="url(#hafen-ft-glow-c)"
        >
          <polyline points="110,375 110,165 510,105 635,125" />
          <polyline points="635,125 660,295 695,315 695,365 565,375" />
          <line x1="110" y1="375" x2="185" y2="375" />
          <line x1="275" y1="375" x2="465" y2="375" />

          {/* Windschutzscheibe */}
          <polygon
            points="525,135 625,148 645,285 535,275"
            fill="#00f3ff"
            fillOpacity="0.14"
            strokeWidth="2.5"
          />
          <line x1="578" y1="142" x2="592" y2="280" strokeWidth="2" />

          {/* Kühlergrill & Stoßstange */}
          <polygon points="545,305 685,318 685,358 555,365" strokeWidth="2.5" />

          {/* Seitentür */}
          <polygon points="415,145 505,132 518,325 465,355 415,355" strokeWidth="2.5" />
          <line x1="415" y1="245" x2="512" y2="238" strokeWidth="2" />

          {/* Ausgabefenster */}
          <polygon
            points="175,190 385,165 385,275 175,295"
            fill="#00f3ff"
            fillOpacity="0.14"
            strokeWidth="2.5"
          />
        </g>

        {/* Akzente, Markise & Scheinwerfer (Magenta-Neon) */}
        <g stroke="#ff007f" strokeWidth="3" filter="url(#hafen-ft-glow-m)">
          <polygon points="175,190 385,165 360,205 145,228" fill="#ff007f" fillOpacity="0.14" />
          <line x1="175" y1="235" x2="150" y2="226" strokeWidth="2" />
          <line x1="385" y1="215" x2="358" y2="204" strokeWidth="2" />

          <rect x="565" y="322" width="32" height="14" rx="2" fill="#ff007f" fillOpacity="0.35" />
          <rect x="635" y="328" width="32" height="14" rx="2" fill="#ff007f" fillOpacity="0.35" />

          <line x1="120" y1="330" x2="405" y2="315" strokeWidth="2" />

          {/* Hologramm-Schild auf dem Dach ("CYBER FOOD") */}
          <polygon points="220,142 360,122 360,92 220,112" fill="#ff007f" fillOpacity="0.16" strokeWidth="2" />
          <text
            x="0"
            y="0"
            transform="matrix(0.985, -0.14, 0, 1, 290, 123)"
            fontFamily="'Courier New', Courier, monospace"
            fontSize="16"
            fontWeight="bold"
            fill="#ff007f"
            stroke="none"
            textAnchor="middle"
            letterSpacing="1"
          >
            CYBER FOOD
          </text>
        </g>

        {/* Räder im Tron-Lightcycle-Stil */}
        <g transform="translate(230, 380)">
          <circle cx="0" cy="0" r="36" fill="#050711" stroke="#00f3ff" strokeWidth="4" filter="url(#hafen-ft-glow-c)" />
          <circle cx="0" cy="0" r="24" stroke="#ff007f" strokeWidth="2.5" filter="url(#hafen-ft-glow-m)" />
          <circle cx="0" cy="0" r="8" fill="#00f3ff" />
        </g>
        <g transform="translate(515, 378)">
          <circle cx="0" cy="0" r="36" fill="#050711" stroke="#00f3ff" strokeWidth="4" filter="url(#hafen-ft-glow-c)" />
          <circle cx="0" cy="0" r="24" stroke="#ff007f" strokeWidth="2.5" filter="url(#hafen-ft-glow-m)" />
          <circle cx="0" cy="0" r="8" fill="#00f3ff" />
        </g>
        <path d="M 632,370 A 28,22 0 0,0 682,366" stroke="#00f3ff" strokeWidth="3.5" filter="url(#hafen-ft-glow-c)" />
        <path d="M 642,370 A 18,14 0 0,0 672,367" stroke="#ff007f" strokeWidth="2" filter="url(#hafen-ft-glow-m)" />
      </g>

      {/* 8. FINDbare MAGNETANGEL-TEILE AM PIER */}
      {/* Carbon-Stab (lehnt am linken Cyan-Container) */}
      {!hasHarborPole && (
        <g id="hafen-pole-prop" {...hotspotProps('harbor-pole')}>
          <rect x="564" y="382" width="34" height="48" fill="transparent" />
          <line
            x1="570"
            y1="425"
            x2="590"
            y2="387"
            stroke={hoveredHotspot === 'harbor-pole' ? '#ffffff' : '#00f0ff'}
            strokeWidth="3.2"
            strokeLinecap="round"
            filter="url(#hafen-glow-c)"
          />
          <line
            x1="570"
            y1="425"
            x2="577"
            y2="412"
            stroke="#ff6b00"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="590" cy="387" r="2.2" fill="#ffffff" />
        </g>
      )}

      {/* Kevlar-Seil auf kleiner Winde am Pier */}
      {!hasHarborRope && (
        <g id="hafen-rope-prop" {...hotspotProps('harbor-rope')}>
          <rect x="684" y="440" width="28" height="22" fill="transparent" />
          <ellipse
            cx="698"
            cy="456"
            rx="10"
            ry="4"
            fill="#07131f"
            stroke={hoveredHotspot === 'harbor-rope' ? '#ffffff' : '#00f0ff'}
            strokeWidth="1.4"
          />
          <path
            d="M 690,454 q 8,-4 16,0 M 691,451 q 7,-3.5 14,0 M 692,448 q 6,-3 12,0"
            fill="none"
            stroke={hoveredHotspot === 'harbor-rope' ? '#ffffff' : '#38bdf8'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <ellipse
            cx="698"
            cy="446"
            rx="7"
            ry="2.6"
            fill="#0a1c2e"
            stroke={hoveredHotspot === 'harbor-rope' ? '#ffffff' : '#ff6b00'}
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* Neodym-Magnet in kleiner Kran-Wartungsbox */}
      {!hasHarborMagnet && (
        <g id="hafen-magnet-prop" {...hotspotProps('harbor-magnet')}>
          <rect x="482" y="410" width="28" height="24" fill="transparent" />
          <polygon
            points="486,426 504,423 508,427 490,430"
            fill="#081421"
            stroke={hoveredHotspot === 'harbor-magnet' ? '#ffffff' : '#00f0ff'}
            strokeWidth="1.2"
          />
          <polygon
            points="486,426 486,419 504,416 504,423"
            fill="#0b1a2b"
            stroke={hoveredHotspot === 'harbor-magnet' ? '#ffffff' : '#00f0ff'}
            strokeWidth="1.1"
          />
          {/* Leuchtender U-Magnet obenauf */}
          <path
            d="M 492,418 C 492,411 501,411 501,418"
            fill="none"
            stroke="#ff3b5c"
            strokeWidth="2.6"
            strokeLinecap="round"
            filter="url(#hafen-glow-o)"
          />
          <line x1="492" y1="418" x2="492" y2="420.5" stroke="#e2e8f0" strokeWidth="2.6" />
          <line x1="501" y1="418" x2="501" y2="420.5" stroke="#e2e8f0" strokeWidth="2.6" />
        </g>
      )}

      {/* Walk Target Feedback Ring on Harbor Pier */}
      {walkTarget && (
        <g key={walkTarget.key} transform={`translate(${walkTarget.x}, ${walkTarget.y})`} className="pointer-events-none">
          <ellipse
            cx="0"
            cy="0"
            rx="11"
            ry="4.5"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="1.5"
            className="harbor-walk-target-ring"
          />
          <circle cx="0" cy="0" r="2.2" fill="#00f0ff" opacity="0.9" />
        </g>
      )}

      {/* Optional Harbor Hotspot Scanner Overlay */}
      {showHotspots &&
        HARBOR_HOTSPOTS.filter((spot) => {
          if (spot.id === 'harbor-pole' && hasHarborPole) return false;
          if (spot.id === 'harbor-rope' && hasHarborRope) return false;
          if (spot.id === 'harbor-magnet' && hasHarborMagnet) return false;
          return true;
        }).map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 16 : 11}
                fill="rgba(0, 240, 255, 0.14)"
                stroke={isHovered ? '#ffffff' : '#00f0ff'}
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle r="3.5" fill={isHovered ? '#ff6b00' : '#00f0ff'} />
            </g>
          );
        })}
    </svg>
  );
};

const LEFT_QUAY_POSTS = [
  { x: 340, y: 428.0, h: 14, major: true },
  { x: 410, y: 442.2, h: 15, major: true },
  { x: 472, y: 454.7, h: 15.5, major: false },
  { x: 535, y: 467.5, h: 16, major: true },
  { x: 597, y: 480.0, h: 16.5, major: false },
  { x: 660, y: 492.7, h: 17, major: true },
  { x: 721, y: 505.1, h: 17.5, major: false },
  { x: 782, y: 517.4, h: 18, major: true },
];

const RIGHT_QUAY_POSTS = [
  { x: 782, y: 517.4, h: 18, major: true },
  { x: 872, y: 496.5, h: 17, major: false },
  { x: 962, y: 475.0, h: 16.5, major: true },
  { x: 1052, y: 453.5, h: 16, major: false },
  { x: 1142, y: 432.0, h: 15, major: true },
];

/**
 * 2.5D foreground waterfront safety barrier along the pier edge (rendered above the player)
 * so Kai walks cleanly behind the railing and cannot fall into the water.
 */
export const HarborRailingForegroundOverlay: React.FC = () => {
  const leftTopLine = LEFT_QUAY_POSTS.map((p) => `${p.x},${(p.y - p.h).toFixed(1)}`).join(' ');
  const leftMidLine = LEFT_QUAY_POSTS.map((p) => `${p.x},${(p.y - p.h * 0.54).toFixed(1)}`).join(' ');
  const leftBaseLine = LEFT_QUAY_POSTS.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');

  const rightTopLine = RIGHT_QUAY_POSTS.map((p) => `${p.x},${(p.y - p.h).toFixed(1)}`).join(' ');
  const rightMidLine = RIGHT_QUAY_POSTS.map((p) => `${p.x},${(p.y - p.h * 0.54).toFixed(1)}`).join(' ');
  const rightBaseLine = RIGHT_QUAY_POSTS.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');

  const leftGlassPoly = [
    ...LEFT_QUAY_POSTS.map((p) => `${p.x},${(p.y - p.h + 1).toFixed(1)}`),
    ...[...LEFT_QUAY_POSTS].reverse().map((p) => `${p.x},${(p.y - 2).toFixed(1)}`),
  ].join(' ');

  const rightGlassPoly = [
    ...RIGHT_QUAY_POSTS.map((p) => `${p.x},${(p.y - p.h + 1).toFixed(1)}`),
    ...[...RIGHT_QUAY_POSTS].reverse().map((p) => `${p.x},${(p.y - 2).toFixed(1)}`),
  ].join(' ');

  const allPosts = [...LEFT_QUAY_POSTS, ...RIGHT_QUAY_POSTS.slice(1)];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 675"
      className="absolute inset-0 w-full h-full pointer-events-none z-[22] select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter id="hafen-rail-glow-c" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hafen-rail-glow-o" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Translucent energy-shield panels between posts */}
      <polygon points={leftGlassPoly} fill="#00f0ff" fillOpacity="0.065" />
      <polygon points={rightGlassPoly} fill="#00f0ff" fillOpacity="0.055" />

      {/* Subtle amber curb warning line along the water edge */}
      <polyline
        points={leftBaseLine}
        fill="none"
        stroke="#ff6b00"
        strokeWidth="1.2"
        strokeDasharray="6 6"
        opacity="0.6"
      />
      <polyline
        points={rightBaseLine}
        fill="none"
        stroke="#ff6b00"
        strokeWidth="1.2"
        strokeDasharray="6 6"
        opacity="0.55"
      />

      {/* Mid safety energy bar */}
      <polyline
        points={leftMidLine}
        fill="none"
        stroke="#00f0ff"
        strokeWidth="1.15"
        strokeOpacity="0.72"
      />
      <polyline
        points={rightMidLine}
        fill="none"
        stroke="#00f0ff"
        strokeWidth="1.15"
        strokeOpacity="0.68"
      />

      {/* Top sturdy glowing handrail */}
      <polyline
        points={leftTopLine}
        fill="none"
        stroke="#00f0ff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#hafen-rail-glow-c)"
      />
      <polyline
        points={rightTopLine}
        fill="none"
        stroke="#00f0ff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#hafen-rail-glow-c)"
      />

      {/* Vertical harbor barrier stanchions & beacon caps */}
      {allPosts.map((p, idx) => (
        <g key={`${p.x}-${idx}`}>
          <line
            x1={p.x}
            y1={p.y}
            x2={p.x}
            y2={p.y - p.h}
            stroke="#06121e"
            strokeWidth={p.major ? '4.2' : '3.2'}
            strokeLinecap="round"
          />
          <line
            x1={p.x}
            y1={p.y}
            x2={p.x}
            y2={p.y - p.h}
            stroke="#00f0ff"
            strokeWidth={p.major ? '1.6' : '1.2'}
            strokeOpacity={p.major ? '0.92' : '0.75'}
            strokeLinecap="round"
          />
          {p.major ? (
            <circle
              cx={p.x}
              cy={p.y - p.h - 0.6}
              r="2.1"
              fill="#ff6b00"
              filter="url(#hafen-rail-glow-o)"
            />
          ) : (
            <circle cx={p.x} cy={p.y - p.h - 0.4} r="1.4" fill="#00f0ff" />
          )}
        </g>
      ))}
    </svg>
  );
};

export type HarborFishingCatchKind =
  | 'none'
  | 'boot-left'
  | 'boot-right'
  | 'scrap-rotor'
  | 'scrap-can'
  | 'capsule';

export interface HarborFishingLineOverlayProps {
  fishingPhase: 'idle' | 'casting' | 'waiting' | 'reeling';
  anchorPos: { x: number; y: number };
  waterPos: { x: number; y: number };
  catchKind?: HarborFishingCatchKind;
}

/**
 * Foreground overlay (z-[24], above the railing at z-[22]) drawing the lowered Kevlar rope,
 * Neodym magnet, water entry ripples, and caught metallic boot/scrap/capsule when Kai fishes at the quay wall.
 */
export const HarborFishingLineOverlay: React.FC<HarborFishingLineOverlayProps> = ({
  fishingPhase,
  anchorPos,
  waterPos,
  catchKind = 'none',
}) => {
  if (fishingPhase === 'idle') return null;

  const dropDist = Math.max(24, waterPos.y - anchorPos.y);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 675"
      className="absolute inset-0 w-full h-full pointer-events-none z-[24] select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes harbor-line-cast {
            0%, 36% { stroke-dashoffset: 100; opacity: 0; }
            42% { opacity: 1; }
            100% { stroke-dashoffset: 0; opacity: 1; }
          }
          @keyframes harbor-magnet-cast {
            0%, 36% { transform: translateY(var(--drop-start)); opacity: 0; }
            42% { opacity: 1; }
            100% { transform: translateY(0px); opacity: 1; }
          }
          @keyframes harbor-magnet-wait {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(2.2px); }
          }
          @keyframes harbor-line-reel {
            0% { stroke-dashoffset: 0; opacity: 1; }
            100% { stroke-dashoffset: 84; opacity: 0.95; }
          }
          @keyframes harbor-magnet-reel {
            0% { transform: translateY(0px); opacity: 1; }
            100% { transform: translateY(var(--reel-up)); opacity: 0.95; }
          }
          @keyframes harbor-fish-splash {
            0% { transform: scale(0.35); opacity: 0.85; }
            100% { transform: scale(1.9); opacity: 0; }
          }
          .hf-line-cast {
            animation: harbor-line-cast 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .hf-line-reel {
            animation: harbor-line-reel 0.9s ease-in forwards;
          }
          .hf-mag-cast {
            animation: harbor-magnet-cast 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .hf-mag-wait {
            animation: harbor-magnet-wait 1.9s ease-in-out infinite;
          }
          .hf-mag-reel {
            animation: harbor-magnet-reel 0.9s ease-in forwards;
          }
          .hf-splash {
            transform-box: fill-box;
            transform-origin: center;
            animation: harbor-fish-splash 1.5s ease-out infinite;
          }
        `}</style>
      </defs>

      {/* Water entry splash & magnetic pulse ripples */}
      {(fishingPhase === 'waiting' || fishingPhase === 'casting') && (
        <g transform={`translate(${waterPos.x}, ${waterPos.y})`}>
          <ellipse
            cx="0"
            cy="0"
            rx="11"
            ry="3.8"
            fill="none"
            stroke="#67e8f9"
            strokeWidth="1.15"
            className="hf-splash"
            style={{ animationDelay: fishingPhase === 'casting' ? '0.68s' : '0s' }}
          />
          <ellipse
            cx="0"
            cy="0"
            rx="9"
            ry="3.1"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="0.95"
            className="hf-splash"
            style={{ animationDelay: fishingPhase === 'casting' ? '1.15s' : '0.75s' }}
          />
        </g>
      )}

      {/* Kevlar line dropping cleanly over the railing into the harbor basin */}
      <line
        x1={anchorPos.x}
        y1={anchorPos.y}
        x2={waterPos.x}
        y2={waterPos.y + 4}
        pathLength={100}
        stroke="#7dd3fc"
        strokeWidth="1.15"
        strokeDasharray="100"
        strokeLinecap="round"
        className={
          fishingPhase === 'casting'
            ? 'hf-line-cast'
            : fishingPhase === 'reeling'
            ? 'hf-line-reel'
            : ''
        }
      />

      {/* Submersible Neodym Magnet (+ caught loot when reeling) */}
      <g
        transform={`translate(${waterPos.x}, ${waterPos.y + 4})`}
        style={
          {
            '--drop-start': `${-Math.round(dropDist)}px`,
            '--reel-up': `${-Math.round(dropDist * 0.84)}px`,
          } as React.CSSProperties
        }
      >
        <g
          className={
            fishingPhase === 'casting'
              ? 'hf-mag-cast'
              : fishingPhase === 'reeling'
              ? 'hf-mag-reel'
              : 'hf-mag-wait'
          }
        >
          {/* Neodym magnet ring & red/silver horseshoe body */}
          <circle cx="0" cy="-2.2" r="1.3" fill="none" stroke="#00f0ff" strokeWidth="1" />
          <path
            d="M -2.6,2.2 C -2.6,-1.6 2.6,-1.6 2.6,2.2"
            fill="none"
            stroke="#ff3b5c"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <line x1="-2.6" y1="2.2" x2="-2.6" y2="4.1" stroke="#e2e8f0" strokeWidth="2.1" />
          <line x1="2.6" y1="2.2" x2="2.6" y2="4.1" stroke="#e2e8f0" strokeWidth="2.1" />

          {/* Catch snapped onto the magnet while reeling up */}
          {fishingPhase === 'reeling' && catchKind !== 'none' && (
            <g transform="translate(0, 5.2)">
              {catchKind === 'capsule' && (
                <>
                  <rect
                    x="-4.4"
                    y="-1.2"
                    width="8.8"
                    height="4.8"
                    rx="1.3"
                    fill="#0b1f33"
                    stroke="#00f0ff"
                    strokeWidth="1.2"
                  />
                  <line x1="-2.2" y1="1.2" x2="2.2" y2="1.2" stroke="#39ff14" strokeWidth="1.2" />
                </>
              )}

              {(catchKind === 'boot-left' || catchKind === 'boot-right') && (
                <g transform={catchKind === 'boot-right' ? 'scale(-1, 1) rotate(14)' : 'rotate(14)'}>
                  {/* Work boot dangling by its shiny steel toe cap */}
                  <path
                    d="M -2.4,-0.8 L 2.2,-0.8 L 3.2,4.8 L 5.8,5.4 L 5.8,8.5 L -3.2,8.5 L -3.2,2.2 Z"
                    fill="#2b211a"
                    stroke="#0f172a"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  {/* Metallic steel toe cap gripping the magnet */}
                  <path
                    d="M -2.8,-0.8 C -2.8,-2.2 2.2,-2.2 2.2,-0.8 L 2.2,1.6 L -2.8,1.6 Z"
                    fill="#cbd5e1"
                    stroke="#64748b"
                    strokeWidth="0.8"
                  />
                  <line x1="-1.4" y1="-0.8" x2="1.0" y2="-0.8" stroke="#f8fafc" strokeWidth="0.7" />
                  {/* Chunky treaded rubber sole */}
                  <rect x="-3.4" y="7.5" width="9.4" height="1.8" rx="0.6" fill="#090d16" />
                  {/* Dripping water drop */}
                  <circle cx="1.8" cy="11.2" r="0.85" fill="#67e8f9" opacity="0.85" />
                </g>
              )}

              {catchKind === 'scrap-rotor' && (
                <g transform="rotate(-12)">
                  <polygon
                    points="-4.8,1.4 -0.4,-1.2 5.2,1.2 1.2,3.8"
                    fill="#475569"
                    stroke="#94a3b8"
                    strokeWidth="0.9"
                  />
                  <line x1="-5.2" y1="-0.8" x2="4.8" y2="3.2" stroke="#b45309" strokeWidth="1.4" strokeLinecap="round" />
                  <circle cx="0.2" cy="1.2" r="1.4" fill="#1e293b" stroke="#f59e0b" strokeWidth="0.8" />
                </g>
              )}

              {catchKind === 'scrap-can' && (
                <g transform="rotate(8)">
                  <rect
                    x="-3.2"
                    y="-0.6"
                    width="6.4"
                    height="7.2"
                    rx="1"
                    fill="#52525b"
                    stroke="#a1a1aa"
                    strokeWidth="0.9"
                  />
                  <line x1="-3.0" y1="2.2" x2="3.0" y2="1.6" stroke="#ea580c" strokeWidth="1.2" />
                  <line x1="-2.8" y1="4.6" x2="2.8" y2="4.2" stroke="#94a3b8" strokeWidth="0.8" />
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
