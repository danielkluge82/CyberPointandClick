import React from 'react';

export type ApartmentHotspotId =
  | 'apt-exit'
  | 'apt-sideboard'
  | 'apt-window-left'
  | 'apt-window-right'
  | 'apt-table'
  | 'apt-console'
  | 'apt-holopanel';

export interface ApartmentHotspotDef {
  id: ApartmentHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const APARTMENT_HOTSPOTS: ApartmentHotspotDef[] = [
  {
    id: 'apt-exit',
    label: 'Wohnungstür 3B (Flur & Aufzug)',
    standPoint: { x: 1052, y: 742 },
    faceDirection: 'right',
    markerPos: { x: 1058, y: 768 },
  },
  {
    id: 'apt-sideboard',
    label: 'Cyber-Sideboard & Server-Rack',
    standPoint: { x: 202, y: 638 },
    faceDirection: 'left',
    markerPos: { x: 96, y: 525 },
  },
  {
    id: 'apt-window-left',
    label: 'Panoramafenster (Sektor 7 Skyline)',
    standPoint: { x: 340, y: 610 },
    faceDirection: 'left',
    markerPos: { x: 340, y: 330 },
  },
  {
    id: 'apt-window-right',
    label: 'Seitenfenster (Nacht-Skyline)',
    standPoint: { x: 740, y: 586 },
    faceDirection: 'right',
    markerPos: { x: 740, y: 365 },
  },
  {
    id: 'apt-table',
    label: 'Rauchglas-Esstisch',
    standPoint: { x: 615, y: 726 },
    faceDirection: 'left',
    markerPos: { x: 605, y: 505 },
  },
  {
    id: 'apt-console',
    label: 'Wandkonsole (Raumsteuerung)',
    standPoint: { x: 988, y: 604 },
    faceDirection: 'right',
    markerPos: { x: 986, y: 327 },
  },
  {
    id: 'apt-holopanel',
    label: 'Wand-Holo-Panel',
    standPoint: { x: 1118, y: 612 },
    faceDirection: 'right',
    markerPos: { x: 1117, y: 310 },
  },
];

interface ApartmentSceneProps {
  isAmbientBoosted: boolean;
  showHotspots: boolean;
  renderFurnitureInScene?: boolean;
  hoveredHotspot: ApartmentHotspotId | null;
  onHotspotHover: (id: ApartmentHotspotId | null) => void;
  onHotspotClick: (id: ApartmentHotspotId) => void;
  onHotspotContextMenu: (id: ApartmentHotspotId) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

const renderDiningFurnitureGroup = (
  isTableHovered: boolean,
  filterCyanId: string,
  filterOrangeId: string,
  tableHotspotAttrs: React.SVGProps<SVGGElement>
) => (
  <g id="apt-furniture-group">
    {/* 3. EBENE: STÜHLE */}
    <g id="apt-chairs-layer" className="pointer-events-none">
      {/* Linker Stuhl */}
      <g id="apt-chair-left">
        <path
          d="M 206 368 C 236 368, 260 375, 266 392 L 274 552 L 222 558 Z"
          fill="#182234"
          stroke="#080b12"
          strokeWidth="2"
        />
        <path d="M 255 384 L 266 392 L 274 552 L 260 554 Z" fill="#2b3d59" />
        <polygon points="222,550 342,540 374,565 248,578" fill="#1c273b" stroke="#080b12" strokeWidth="2" />
        <path d="M 248 578 L 248 728 M 342 568 L 326 742" stroke="#121824" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M 225 718 L 326 742 L 218 776 L 326 776"
          fill="none"
          stroke="#1fa2c4"
          strokeWidth="3.2"
          strokeLinejoin="round"
          filter={`url(#${filterCyanId})`}
        />
      </g>

      {/* Rechter Stuhl */}
      <g id="apt-chair-right">
        <path
          d="M 994 366 C 1020 364, 1044 374, 1050 394 L 1038 574 L 986 570 Z"
          fill="#162030"
          stroke="#080b12"
          strokeWidth="2"
        />
        <path d="M 1036 382 L 1050 394 L 1038 574 L 1024 573 Z" fill="#273852" />
        <line
          x1="1044"
          y1="400"
          x2="1032"
          y2="562"
          stroke="#1fa2c4"
          strokeWidth="2"
          opacity="0.7"
          filter={`url(#${filterCyanId})`}
        />
        <polygon points="894,560 1038,552 1044,580 906,588" fill="#1a2436" stroke="#080b12" strokeWidth="2" />
        <polygon points="894,560 1038,552 1038,560 894,568" fill="#26354d" />
        <path d="M 922 586 L 896 776" stroke="#0d121c" strokeWidth="10" strokeLinecap="round" />
        <path d="M 1018 580 L 1068 776" stroke="#0d121c" strokeWidth="10" strokeLinecap="round" />
        <path
          d="M 906 668 L 992 730 L 1044 668"
          fill="none"
          stroke="#1e293d"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M 896 776 L 950 776"
          stroke="#1fa2c4"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.6"
          filter={`url(#${filterCyanId})`}
        />
      </g>
    </g>

    {/* 4. EBENE: ESSTISCH (TRANSLUZENTER GLASTISCH + LEUCHTENDER FUSS) */}
    <g id="apt-furniture-table" {...tableHotspotAttrs}>
      <g id="apt-dining-table">
        {/* Bodenplatte unter dem Tischfuß */}
        <polygon
          points="544,798 758,794 764,812 538,814"
          fill="#0b121e"
          stroke={isTableHovered ? '#ffffff' : '#1fa2c4'}
          strokeWidth={isTableHovered ? '2.4' : '1.8'}
          filter={`url(#${filterCyanId})`}
        />

        {/* Tischfuß */}
        <path d="M 520 603 L 710 582 L 750 800 L 555 800 Z" fill="#0d121c" stroke="#080b12" strokeWidth="2" />
        <path d="M 520 603 L 588 596 L 570 800 L 555 800 Z" fill="#1a2436" />
        <line
          x1="588"
          y1="596"
          x2="570"
          y2="800"
          stroke={isTableHovered ? '#ffffff' : '#1fa2c4'}
          strokeWidth="4"
          filter={`url(#${filterCyanId})`}
        />

        {/* Rauchglas-Tischplatte */}
        <path
          d="M 344 505 L 540 482 L 892 512 L 595 600 Z"
          fill="#222f45"
          fillOpacity="0.68"
          stroke={isTableHovered ? '#ffffff' : '#080b12'}
          strokeWidth={isTableHovered ? '2.6' : '2'}
        />
        <path d="M 366 508 L 540 489 L 665 500 L 478 552 Z" fill="#2f4261" fillOpacity="0.32" />

        {/* Tischkante (3D-Tiefe) */}
        <path d="M 344 505 L 595 600 L 595 615 L 344 518 Z" fill="#141b29" stroke="#080b12" strokeWidth="2" />
        <path d="M 595 600 L 892 512 L 892 525 L 595 615 Z" fill="#0e131d" stroke="#080b12" strokeWidth="2" />
        <path
          d="M 344 511 L 595 607 L 892 518"
          fill="none"
          stroke={isTableHovered ? '#ffffff' : '#1fa2c4'}
          strokeWidth="5"
          strokeLinejoin="round"
          filter={`url(#${filterCyanId})`}
        />

        {/* Platzset */}
        <path
          d="M 384 508 L 534 494 L 580 522 L 430 536 Z"
          fill="none"
          stroke="#e8833a"
          strokeWidth="2"
          filter={`url(#${filterOrangeId})`}
        />
      </g>
    </g>
  </g>
);

export const ApartmentScene: React.FC<ApartmentSceneProps> = ({
  isAmbientBoosted,
  showHotspots,
  renderFurnitureInScene = true,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const hotspotProps = (id: ApartmentHotspotId): React.SVGProps<SVGGElement> => ({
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
      id="cyberpunk-room"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 800"
      className="w-full h-full block select-none bg-[#090d14]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter id="apt-neon-cyan" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="apt-neon-orange" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        <linearGradient id="apt-sky-left" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0a1324" />
          <stop offset="55%" stopColor="#172742" />
          <stop offset="100%" stopColor="#263854" />
        </linearGradient>
        <linearGradient id="apt-sky-right" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#08101e" />
          <stop offset="60%" stopColor="#142238" />
          <stop offset="100%" stopColor="#1e2d47" />
        </linearGradient>
        <linearGradient id="apt-glass-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8cf2ff" stopOpacity="0.14" />
          <stop offset="45%" stopColor="#8cf2ff" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#1fa2c4" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="apt-wall-right" x1="0%" y1="30%" x2="100%" y2="40%">
          <stop offset="0%" stopColor="#141e2e" />
          <stop offset="52%" stopColor="#1c2c3d" />
          <stop offset="100%" stopColor="#263c4a" />
        </linearGradient>

        <clipPath id="apt-win-left-clip">
          <path d="M 0 105 L 480 175 L 480 460 L 0 480 Z" />
        </clipPath>
        <clipPath id="apt-win-right-clip">
          <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" />
        </clipPath>

        <style>{`
          #apt-flying-car-left {
            animation: apt-hover-craft 4s ease-in-out infinite alternate;
          }
          #apt-flying-car-right {
            animation: apt-hover-craft 5s ease-in-out infinite alternate-reverse;
          }
          @keyframes apt-hover-craft {
            0%   { transform: translateY(0px); }
            100% { transform: translateY(-6px); }
          }
          @keyframes apt-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          .apt-walk-target-ring {
            animation: apt-target-ping 0.75s ease-out forwards;
          }
        `}</style>
      </defs>

      {/* GRUNDFARBE FÜR DEN ERWEITERTEN BEREICH */}
      <rect width="1200" height="800" fill="#090d14" />

      {/* HERAUSGEZOOMTE SZENE (Faktor 0.72 + Erweiterung der Ränder) */}
      <g transform="translate(168, 112) scale(0.72)">
        {/* 1. EBENE: RAUM & ARCHITEKTUR (Erweitert nach außen) */}
        <g id="apt-room-architecture">
          <path d="M -240 -40 L 660 110 L 660 610 L -240 705 Z" fill="#141b29" stroke="#080b12" strokeWidth="2" />
          <path
            d="M 660 110 L 1440 146 L 1440 660 L 660 610 Z"
            fill="url(#apt-wall-right)"
            stroke="#080b12"
            strokeWidth="2"
          />
          <path
            d="M -240 -160 L 1440 -160 L 1440 146 L 660 110 L -240 -40 Z"
            fill="#0a0e17"
            stroke="#080b12"
            strokeWidth="2"
          />
          <path d="M -240 705 L 660 610 L 1440 660 L 1440 960 L -240 960 Z" fill="#090d14" />

          {/* Boden-Rasterlinien */}
          <g stroke="#1fa2c4" strokeWidth="1.2" opacity={isAmbientBoosted ? '0.28' : '0.16'}>
            <line x1="660" y1="610" x2="360" y2="960" />
            <line x1="880" y1="624" x2="780" y2="960" />
            <line x1="1120" y1="640" x2="1220" y2="960" />
            <line x1="420" y1="635" x2="-60" y2="960" />
            <line x1="160" y1="663" x2="-240" y2="850" />
            <line x1="-240" y1="740" x2="1440" y2="708" />
            <line x1="-240" y1="830" x2="1440" y2="795" />
            <line x1="-240" y1="920" x2="1440" y2="885" />
          </g>

          {/* Cyber-Matte / Teppich unter der Essgruppe */}
          <polygon
            points="140,780 650,695 1160,745 860,920 220,910"
            fill="#101826"
            stroke="#1fa2c4"
            strokeWidth="2"
            opacity={isAmbientBoosted ? '0.88' : '0.7'}
            filter="url(#apt-neon-cyan)"
          />

          {/* Wandfugen */}
          <line x1="-80" y1="-13" x2="-80" y2="688" stroke="#080b12" strokeWidth="2" />
          <line x1="160" y1="27" x2="160" y2="663" stroke="#080b12" strokeWidth="2" />
          <line x1="530" y1="88" x2="530" y2="624" stroke="#080b12" strokeWidth="2" />
          <line x1="940" y1="123" x2="940" y2="628" stroke="#080b12" strokeWidth="2" />
          <line x1="1260" y1="138" x2="1260" y2="648" stroke="#080b12" strokeWidth="2" />

          {/* Helles Petrol-Schiefer-Wandfeld rechts */}
          <polygon points="944,148 1440,170 1440,370 944,350" fill="#29404f" opacity="0.72" />
          <line x1="944" y1="148" x2="1440" y2="170" stroke="#3be8ff" strokeWidth="1.2" opacity="0.35" />

          {/* Decken- & Wand-Neonstreifen */}
          <g opacity={isAmbientBoosted ? '1' : '0.82'}>
            <path d="M -80 -35 L -25 -35 L 655 88 L 635 92 Z" fill="#1fa2c4" filter="url(#apt-neon-cyan)" />
            <path d="M 920 42 L 1020 48 L 1000 58 L 900 52 Z" fill="#1fa2c4" filter="url(#apt-neon-cyan)" />
            <path d="M 950 64 L 1050 70 L 1030 80 L 930 74 Z" fill="#1fa2c4" filter="url(#apt-neon-cyan)" />
            <path d="M 1180 56 L 1320 64 L 1300 74 L 1160 66 Z" fill="#1fa2c4" filter="url(#apt-neon-cyan)" />
            <line
              x1="940"
              y1="365"
              x2="1440"
              y2="385"
              stroke="#1fa2c4"
              strokeWidth="3"
              filter="url(#apt-neon-cyan)"
            />
          </g>

          {/* Linkes Cyber-Sideboard / Server-Rack (Hotspot) */}
          <g id="apt-left-sideboard" {...hotspotProps('apt-sideboard')}>
            <polygon
              points="-210,490 -40,482 -40,684 -210,702"
              fill="#0f1624"
              stroke={hoveredHotspot === 'apt-sideboard' ? '#ffffff' : '#080b12'}
              strokeWidth={hoveredHotspot === 'apt-sideboard' ? '2.8' : '2'}
            />
            <polygon
              points="-40,482 10,498 10,679 -40,684"
              fill="#1a253b"
              stroke={hoveredHotspot === 'apt-sideboard' ? '#ffffff' : '#080b12'}
              strokeWidth={hoveredHotspot === 'apt-sideboard' ? '2.6' : '2'}
            />
            <polygon points="-210,490 -160,475 10,498 -40,482" fill="#23314d" />
            <line
              x1="-195"
              y1="515"
              x2="-55"
              y2="508"
              stroke={hoveredHotspot === 'apt-sideboard' ? '#ffffff' : '#1fa2c4'}
              strokeWidth="2.2"
              filter="url(#apt-neon-cyan)"
            />
            <line x1="-195" y1="565" x2="-55" y2="558" stroke="#1fa2c4" strokeWidth="1.5" opacity="0.6" />
            <circle cx="-185" cy="535" r="3" fill="#ff5e3a" filter="url(#apt-neon-orange)" />
            <circle cx="-170" cy="534" r="3" fill="#1fa2c4" />
          </g>

          {/* Wandkonsole rechts (Hotspot) */}
          <g id="apt-wall-console" {...hotspotProps('apt-console')}>
            <polygon
              points="1088,264 1184,269 1184,334 1088,329"
              fill="#101826"
              stroke={hoveredHotspot === 'apt-console' ? '#ffffff' : '#25394f'}
              strokeWidth={hoveredHotspot === 'apt-console' ? '2.4' : '1.5'}
            />
            <line
              x1="1100"
              y1="289"
              x2="1156"
              y2="292"
              stroke={isAmbientBoosted ? '#39ff9c' : '#1fa2c4'}
              strokeWidth="1.8"
              opacity="0.85"
            />
            <circle cx="1170" cy="291" r="3" fill={isAmbientBoosted ? '#39ff9c' : '#ff007f'} opacity="0.9" />
          </g>

          {/* Holo-Panel ganz rechts an der Wand (verbreitert, Hotspot) */}
          <g id="apt-holo-panel" {...hotspotProps('apt-holopanel')}>
            {/* Wandfassung & Rahmen */}
            <polygon
              points="1208,213 1428,223 1428,339 1208,329"
              fill="#0a111d"
              stroke={hoveredHotspot === 'apt-holopanel' ? '#ffffff' : '#1b354b'}
              strokeWidth={hoveredHotspot === 'apt-holopanel' ? '2.4' : '1.5'}
            />
            {/* Leicht schwebende Hologramm-Projektion */}
            <polygon
              points="1212,217 1424,227 1424,335 1212,325"
              fill="#0c1c2e"
              fillOpacity="0.94"
              stroke={
                hoveredHotspot === 'apt-holopanel'
                  ? '#8cf2ff'
                  : isAmbientBoosted
                  ? '#39ff9c'
                  : '#27d7ff'
              }
              strokeWidth={hoveredHotspot === 'apt-holopanel' ? '2.4' : '1.6'}
              filter="url(#apt-neon-cyan)"
            />
            {/* Innerer Holo-Glanz */}
            <polygon
              points="1216,221 1420,230.4 1420,331 1216,321.5"
              fill="url(#apt-glass-sheen)"
              opacity="0.7"
            />
            {/* Kopfzeile: Datum, Profil-Schalter & Uhrzeit-Leiste */}
            <polygon
              points="1220,226 1416,235 1416,247 1220,238"
              fill="#11283f"
              stroke="#27d7ff"
              strokeWidth="0.8"
              opacity="0.9"
            />
            <line
              x1="1226"
              y1="232"
              x2="1312"
              y2="236"
              stroke="#ff9d42"
              strokeWidth="2.4"
              filter="url(#apt-neon-orange)"
            />
            <line x1="1328" y1="236.7" x2="1364" y2="238.4" stroke="#e879f9" strokeWidth="2" opacity="0.85" />
            <line x1="1374" y1="238.9" x2="1404" y2="240.3" stroke="#6be8ff" strokeWidth="2" opacity="0.9" />
            <circle cx="1410" cy="240.6" r="2.2" fill="#39ff9c" />

            {/* Linkes Mini-Widget: 7-Tage-Wetter */}
            <polygon
              points="1220,242 1304,245.9 1304,322 1220,318.1"
              fill="#091626"
              stroke="#1fa2c4"
              strokeWidth="0.9"
              opacity="0.88"
            />
            <circle cx="1234" cy="254" r="4.5" fill="#27d7ff" opacity="0.78" />
            <line x1="1244" y1="253" x2="1296" y2="255.4" stroke="#ffffff" strokeWidth="2" opacity="0.85" />
            <line x1="1226" y1="266" x2="1296" y2="269.2" stroke="#3be8ff" strokeWidth="2" opacity="0.8" />
            <line x1="1226" y1="276" x2="1286" y2="278.8" stroke="#27d7ff" strokeWidth="1.8" opacity="0.72" />
            <line x1="1226" y1="286" x2="1292" y2="289" stroke="#ff9d42" strokeWidth="1.8" opacity="0.75" />
            <line x1="1226" y1="296" x2="1282" y2="298.6" stroke="#27d7ff" strokeWidth="1.8" opacity="0.65" />
            <line x1="1226" y1="306" x2="1290" y2="309" stroke="#6be8ff" strokeWidth="1.8" opacity="0.6" />

            {/* Rechtes Mini-Widget: Breiter Kalender (Tage/Wochen & Termine) */}
            <polygon
              points="1309,246.1 1416,251 1416,327 1309,322.1"
              fill="#11192a"
              stroke="#ff9d42"
              strokeWidth="0.9"
              opacity="0.88"
            />
            {/* Mini Wochenleiste */}
            <line x1="1315" y1="254" x2="1410" y2="258.4" stroke="#3be8ff" strokeWidth="1.4" opacity="0.65" />
            <circle cx="1320" cy="266" r="2.3" fill="#39ff9c" />
            <line x1="1327" y1="266.3" x2="1408" y2="270.1" stroke="#ffae5c" strokeWidth="2.1" opacity="0.95" />
            <circle cx="1320" cy="280" r="2.1" fill="#ff9d42" />
            <line x1="1327" y1="280.3" x2="1404" y2="283.9" stroke="#9eeeff" strokeWidth="1.8" opacity="0.82" />
            <circle cx="1320" cy="294" r="2.1" fill="#e879f9" />
            <line x1="1327" y1="294.3" x2="1398" y2="297.6" stroke="#f0abfc" strokeWidth="1.8" opacity="0.78" />
            <circle cx="1320" cy="308" r="2.1" fill="#27d7ff" />
            <line x1="1327" y1="308.3" x2="1406" y2="312" stroke="#9eeeff" strokeWidth="1.7" opacity="0.68" />
          </g>
        </g>

        {/* 2. EBENE: FENSTER & SKYLINE */}
        <g id="apt-windows-and-skyline">
          {/* Linkes Panoramafenster (Hotspot) */}
          <g id="apt-window-left-hotspot" {...hotspotProps('apt-window-left')}>
            <g clipPath="url(#apt-win-left-clip)">
              <path d="M 0 105 L 480 175 L 480 460 L 0 480 Z" fill="url(#apt-sky-left)" />
              <path d="M 0 310 L 70 310 L 70 477 L 0 480 Z" fill="#141c2c" />
              <path d="M 70 218 L 155 248 L 155 473 L 70 477 Z" fill="#202e47" />
              <path d="M 155 276 L 275 276 L 275 468 L 155 473 Z" fill="#162033" />
              <path d="M 275 335 L 415 335 L 415 463 L 275 468 Z" fill="#111927" />
              <path d="M 415 262 L 480 278 L 480 460 L 415 463 Z" fill="#1b263b" />

              <g fill="#6be8ff" opacity="0.38">
                <rect x="86" y="268" width="12" height="5" />
                <rect x="108" y="272" width="12" height="5" />
                <rect x="86" y="286" width="12" height="5" />
                <rect x="176" y="302" width="18" height="4" />
                <rect x="206" y="302" width="18" height="4" />
                <rect x="176" y="320" width="18" height="4" />
                <rect x="434" y="302" width="22" height="5" fill="#ff9d42" opacity="0.7" />
              </g>

              <line x1="275" y1="355" x2="415" y2="355" stroke="#1fa2c4" strokeWidth="2" filter="url(#apt-neon-cyan)" />
              <circle cx="35" cy="405" r="10" fill="none" stroke="#1fa2c4" strokeWidth="2" opacity="0.8" />

              <g id="apt-flying-car-left">
                <line x1="255" y1="297" x2="322" y2="297" stroke="#ff5e3a" strokeWidth="1.5" opacity="0.35" />
                <path
                  d="M 335 290 L 405 290 L 418 300 L 322 300 Z"
                  fill="#2f4261"
                  stroke="#0d121c"
                  strokeWidth="1.5"
                />
                <line
                  x1="350"
                  y1="297"
                  x2="390"
                  y2="297"
                  stroke="#ff5e3a"
                  strokeWidth="2.4"
                  filter="url(#apt-neon-orange)"
                />
              </g>

              <line x1="165" y1="129" x2="165" y2="473" stroke="#0b1019" strokeWidth="4" />
              <line x1="335" y1="154" x2="335" y2="466" stroke="#0b1019" strokeWidth="4" />
              <path d="M 0 105 L 480 175 L 480 460 L 0 480 Z" fill="url(#apt-glass-sheen)" />
            </g>
            <path
              d="M 0 105 L 480 175 L 480 460 L 0 480"
              fill="none"
              stroke={hoveredHotspot === 'apt-window-left' ? '#ffffff' : '#e8833a'}
              strokeWidth={hoveredHotspot === 'apt-window-left' ? '6' : '5'}
              strokeLinejoin="round"
              filter="url(#apt-neon-orange)"
            />
          </g>

          {/* Rechtes Fenster (Hotspot) */}
          <g id="apt-window-right-hotspot" {...hotspotProps('apt-window-right')}>
            <g clipPath="url(#apt-win-right-clip)">
              <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" fill="url(#apt-sky-right)" />
              <path d="M 695 210 L 790 210 L 790 545 L 695 555 Z" fill="#161f2e" />
              <path d="M 835 300 L 895 300 L 895 535 L 835 540 Z" fill="#221e36" />
              <path d="M 695 490 L 895 470 L 895 535 L 695 555 Z" fill="#101622" />

              <path
                d="M 768 275 L 818 275 L 818 292 L 800 292 L 800 345 L 786 345 L 786 292 L 768 292 Z"
                fill="none"
                stroke="#b359ff"
                strokeWidth="2.5"
                filter="url(#apt-neon-cyan)"
              />
              <rect
                x="768"
                y="370"
                width="34"
                height="48"
                rx="2"
                fill="#29b854"
                opacity="0.85"
                filter="url(#apt-neon-cyan)"
              />
              <circle cx="835" cy="405" r="8" fill="none" stroke="#1fa2c4" strokeWidth="2" />

              <g id="apt-flying-car-right">
                <ellipse cx="835" cy="348" rx="22" ry="6" fill="#364c70" stroke="#0d121c" strokeWidth="1.5" />
                <line x1="825" y1="349" x2="845" y2="349" stroke="#1fa2c4" strokeWidth="1.8" />
              </g>
              <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" fill="url(#apt-glass-sheen)" />
            </g>
            <path
              d="M 695 165 L 895 178 L 895 535 L 695 555 Z"
              fill="none"
              stroke={hoveredHotspot === 'apt-window-right' ? '#ffffff' : '#080b12'}
              strokeWidth={hoveredHotspot === 'apt-window-right' ? '4.5' : '4'}
            />
          </g>
        </g>

        {/* Ausgangs-Schwelle vorn rechts zum Flur 3B / Aufzug */}
        <g id="apt-exit-threshold" {...hotspotProps('apt-exit')}>
          <polygon
            points="1116,884 1344,874 1388,948 1138,954"
            fill="#0d1522"
            stroke={hoveredHotspot === 'apt-exit' ? '#ffffff' : '#39ff9c'}
            strokeWidth={hoveredHotspot === 'apt-exit' ? '3' : '1.8'}
            strokeOpacity={hoveredHotspot === 'apt-exit' ? '1' : '0.65'}
            filter="url(#apt-neon-cyan)"
          />
          <polygon
            points="1136,894 1330,886 1364,938 1152,944"
            fill="#132536"
            opacity={hoveredHotspot === 'apt-exit' ? '0.9' : '0.55'}
          />
          <text
            x="1248"
            y="922"
            fill={hoveredHotspot === 'apt-exit' ? '#ffffff' : '#39ff9c'}
            fontFamily="monospace"
            fontSize="16"
            fontWeight="bold"
            textAnchor="middle"
          >
            3B → AUFZUG
          </text>
        </g>

        {/* Möbelgruppe (wenn Kai vor dem Tisch steht) */}
        {renderFurnitureInScene &&
          renderDiningFurnitureGroup(
            hoveredHotspot === 'apt-table',
            'apt-neon-cyan',
            'apt-neon-orange',
            hotspotProps('apt-table')
          )}
      </g>

      {/* Walk Target Feedback Ring im 1200x800 Raum */}
      {walkTarget && (
        <g
          key={walkTarget.key}
          transform={`translate(${walkTarget.x}, ${walkTarget.y})`}
          className="pointer-events-none"
        >
          <ellipse
            cx="0"
            cy="0"
            rx="20"
            ry="8.5"
            fill="none"
            stroke="#1fa2c4"
            strokeWidth="2.4"
            className="apt-walk-target-ring"
          />
          <circle cx="0" cy="0" r="3.4" fill="#6ef7ff" opacity="0.9" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        APARTMENT_HOTSPOTS.map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 20 : 14}
                fill="rgba(31, 162, 196, 0.18)"
                stroke={isHovered ? '#ffffff' : '#6ef7ff'}
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <circle r="4.5" fill={isHovered ? '#ff9d42' : '#6ef7ff'} />
            </g>
          );
        })}
    </svg>
  );
};

interface ApartmentFurnitureForegroundOverlayProps {
  showHotspots?: boolean;
  hoveredHotspot: ApartmentHotspotId | null;
  onHotspotHover: (id: ApartmentHotspotId | null) => void;
  onHotspotClick: (id: ApartmentHotspotId) => void;
  onHotspotContextMenu: (id: ApartmentHotspotId) => void;
}

export const ApartmentFurnitureForegroundOverlay: React.FC<ApartmentFurnitureForegroundOverlayProps> = ({
  showHotspots = false,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1200 800"
    className="w-full h-full block select-none pointer-events-none"
    preserveAspectRatio="xMidYMid meet"
  >
    <defs>
      <filter id="apt-fg-neon-cyan" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3.5" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="apt-fg-neon-orange" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    <g transform="translate(168, 112) scale(0.72)">
      {renderDiningFurnitureGroup(
        hoveredHotspot === 'apt-table',
        'apt-fg-neon-cyan',
        'apt-fg-neon-orange',
        {
          className: 'cursor-pointer pointer-events-auto',
          onMouseEnter: () => onHotspotHover('apt-table'),
          onMouseLeave: () => onHotspotHover(null),
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onHotspotClick('apt-table');
          },
          onContextMenu: (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            onHotspotContextMenu('apt-table');
          },
        }
      )}
    </g>

    {showHotspots && (
      <g transform="translate(605, 505)" className="pointer-events-none">
        <circle
          r={hoveredHotspot === 'apt-table' ? 20 : 14}
          fill="rgba(31, 162, 196, 0.18)"
          stroke={hoveredHotspot === 'apt-table' ? '#ffffff' : '#6ef7ff'}
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
        <circle r="4.5" fill={hoveredHotspot === 'apt-table' ? '#ff9d42' : '#6ef7ff'} />
      </g>
    )}
  </svg>
);
