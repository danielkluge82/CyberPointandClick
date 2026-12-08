import React from 'react';

export type LobbyHotspotId =
  | 'lobby-exit'
  | 'lobby-mailboxes'
  | 'lobby-packages'
  | 'lobby-stairs'
  | 'lobby-elevator'
  | 'lobby-camera'
  | 'lobby-concierge';

export interface LobbyHotspotDef {
  id: LobbyHotspotId;
  label: string;
  standPoint: { x: number; y: number };
  faceDirection: 'left' | 'right';
  markerPos: { x: number; y: number };
}

export const LOBBY_HOTSPOTS: LobbyHotspotDef[] = [
  {
    id: 'lobby-exit',
    label: 'Eingangsmatte (Zurück nach Downtown)',
    standPoint: { x: 600, y: 622 },
    faceDirection: 'left',
    markerPos: { x: 600, y: 648 },
  },
  {
    id: 'lobby-mailboxes',
    label: 'Briefkasten- & Schließfach-Anlage',
    standPoint: { x: 185, y: 525 },
    faceDirection: 'left',
    markerPos: { x: 120, y: 315 },
  },
  {
    id: 'lobby-packages',
    label: 'Abgestelltes Paket',
    standPoint: { x: 256, y: 506 },
    faceDirection: 'left',
    markerPos: { x: 252, y: 470 },
  },
  {
    id: 'lobby-stairs',
    label: 'Treppenhaus nach oben',
    standPoint: { x: 412, y: 478 },
    faceDirection: 'left',
    markerPos: { x: 412, y: 315 },
  },
  {
    id: 'lobby-elevator',
    label: 'Aufzug (Etagen G · 2 · 3)',
    standPoint: { x: 610, y: 478 },
    faceDirection: 'right',
    markerPos: { x: 610, y: 335 },
  },
  {
    id: 'lobby-camera',
    label: 'Überwachungskamera',
    standPoint: { x: 745, y: 478 },
    faceDirection: 'right',
    markerPos: { x: 745, y: 156 },
  },
  {
    id: 'lobby-concierge',
    label: 'Empfangsschalter & Haus-Pinnwand',
    standPoint: { x: 845, y: 505 },
    faceDirection: 'right',
    markerPos: { x: 945, y: 355 },
  },
];

export type LobbyCameraMode = 'auto' | 'left' | 'right';

interface LobbySceneProps {
  isElevatorOpen: boolean;
  hasCheckedMailbox: boolean;
  cameraMode: LobbyCameraMode;
  showHotspots: boolean;
  hoveredHotspot: LobbyHotspotId | null;
  onHotspotHover: (id: LobbyHotspotId | null) => void;
  onHotspotClick: (id: LobbyHotspotId) => void;
  onHotspotContextMenu: (id: LobbyHotspotId) => void;
  walkTarget: { x: number; y: number; key: number } | null;
}

export const LobbyScene: React.FC<LobbySceneProps> = ({
  isElevatorOpen,
  hasCheckedMailbox,
  cameraMode,
  showHotspots,
  hoveredHotspot,
  onHotspotHover,
  onHotspotClick,
  onHotspotContextMenu,
  walkTarget,
}) => {
  const hotspotProps = (id: LobbyHotspotId) => ({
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
      viewBox="0 0 1200 675"
      className="w-full h-full block select-none bg-[#0d1314]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes lobby-target-ping {
            0% { transform: scale(0.5); opacity: 0.95; }
            100% { transform: scale(2.2); opacity: 0; }
          }
          @keyframes lobby-camera-pan {
            0%, 12% { transform: rotate(-28deg) translateX(-4px); }
            42%, 58% { transform: rotate(28deg) translateX(4px); }
            88%, 100% { transform: rotate(-28deg) translateX(-4px); }
          }
          .lobby-walk-target-ring {
            animation: lobby-target-ping 0.75s ease-out forwards;
          }
          .lobby-camera-pan-auto {
            animation: lobby-camera-pan 8.5s ease-in-out infinite;
          }
        `}</style>
        <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="orangeGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="blur1" />
          <feGaussianBlur stdDeviation="8" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="redGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="bgWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2628" />
          <stop offset="50%" stopColor="#28383a" />
          <stop offset="100%" stopColor="#141c1d" />
        </linearGradient>
        <linearGradient id="sideWallL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#151f21" />
          <stop offset="100%" stopColor="#2c3e40" />
        </linearGradient>
        <linearGradient id="sideWallR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#141d1e" />
          <stop offset="100%" stopColor="#273739" />
        </linearGradient>
        <linearGradient id="ceilingGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#111819" />
          <stop offset="100%" stopColor="#2e4144" />
        </linearGradient>
        <linearGradient id="floorBase" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1f2d2f" />
          <stop offset="100%" stopColor="#0d1314" />
        </linearGradient>
        <linearGradient id="matGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#222a2c" />
          <stop offset="50%" stopColor="#161c1e" />
          <stop offset="100%" stopColor="#0b0f10" />
        </linearGradient>
        <linearGradient id="cyanReflect" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6ef7ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#6ef7ff" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="elevCabBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d2f33" />
          <stop offset="50%" stopColor="#121e21" />
          <stop offset="100%" stopColor="#23373b" />
        </linearGradient>
        <clipPath id="elevatorDoorClip">
          <rect x="554" y="232" width="112" height="223" />
        </clipPath>
      </defs>

      <g id="room-structure">
        <polygon points="0,0 1200,0 780,145 310,145" fill="url(#ceilingGrad)" />
        <rect x="310" y="145" width="470" height="310" fill="url(#bgWall)" />
        <polygon points="0,0 310,145 310,455 0,550" fill="url(#sideWallL)" />
        <polygon points="1200,0 780,145 780,455 1200,560" fill="url(#sideWallR)" />
        <polygon points="0,550 310,455 780,455 1200,560 1200,675 0,675" fill="url(#floorBase)" />
      </g>

      <g id="floor-tiles" opacity="0.55">
        <polygon points="270,468 350,468 315,495 210,495" fill="#d8e6e8" />
        <polygon points="430,468 510,468 515,495 425,495" fill="#d8e6e8" />
        <polygon points="590,468 670,468 710,495 615,495" fill="#d8e6e8" />
        <polygon points="750,468 815,468 890,495 805,495" fill="#d8e6e8" />
        <polygon points="150,495 210,495 140,530 60,530" fill="#d8e6e8" />
        <polygon points="315,495 425,495 405,530 275,530" fill="#d8e6e8" />
        <polygon points="515,495 615,495 645,530 525,530" fill="#d8e6e8" />
        <polygon points="710,495 805,495 885,530 765,530" fill="#d8e6e8" />
        <polygon points="890,495 975,495 1095,530 990,530" fill="#d8e6e8" />
        <polygon points="0,530 60,530 0,575" fill="#d8e6e8" />
        <polygon points="140,530 275,530 215,575 50,575" fill="#d8e6e8" />
        <polygon points="405,530 525,530 520,575 375,575" fill="#d8e6e8" />
        <polygon points="645,530 765,530 825,575 680,575" fill="#d8e6e8" />
        <polygon points="885,530 990,530 1125,575 995,575" fill="#d8e6e8" />
        <polygon points="50,575 215,575 135,635 0,635" fill="#d8e6e8" />
        <polygon points="375,575 520,575 515,635 330,635" fill="#d8e6e8" />
        <polygon points="680,575 825,575 910,635 730,635" fill="#d8e6e8" />
        <polygon points="995,575 1125,575 1200,615 1200,635 1090,635" fill="#d8e6e8" />
        <polygon points="135,635 330,635 280,675 60,675" fill="#d8e6e8" />
        <polygon points="515,635 730,635 770,675 505,675" fill="#d8e6e8" />
        <polygon points="910,635 1090,635 1185,675 985,675" fill="#d8e6e8" />
      </g>

      {/* Entrance Floor Mat (Exit back to Downtown) */}
      <g id="floor-mat" {...hotspotProps('lobby-exit')}>
        <polygon
          points="430,625 770,625 815,675 385,675"
          fill="url(#matGrad)"
          stroke={hoveredHotspot === 'lobby-exit' ? '#ffffff' : '#6ef7ff'}
          strokeWidth={hoveredHotspot === 'lobby-exit' ? '2.5' : '1.4'}
          strokeOpacity={hoveredHotspot === 'lobby-exit' ? '1' : '0.45'}
        />
        <polygon
          points="446,632 754,632 790,668 410,668"
          fill="url(#cyanReflect)"
          opacity={hoveredHotspot === 'lobby-exit' ? '0.6' : '0.28'}
        />
      </g>

      <g id="ceiling-lights" className="pointer-events-none">
        <g stroke="#1b2628" strokeWidth="4" fill="#253335">
          <polygon points="160,0 210,0 385,145 360,145" />
          <polygon points="880,0 940,0 695,145 665,145" />
          <rect x="330" y="95" width="430" height="22" />
        </g>
        <rect x="440" y="82" width="190" height="8" rx="4" fill="#e0ffff" filter="url(#cyanGlow)" />
        <polygon points="865,12 910,0 925,8 878,24" fill="#e0ffff" filter="url(#cyanGlow)" />
      </g>

      {/* Staircase */}
      <g id="staircase" {...hotspotProps('lobby-stairs')}>
        <polygon points="335,455 335,175 365,152 465,152 490,175 490,455" fill="#182224" />
        <rect x="342" y="432" width="141" height="22" fill="#2c3a3c" stroke="#182224" />
        <rect x="345" y="410" width="135" height="22" fill="#324143" stroke="#182224" />
        <rect x="352" y="388" width="121" height="20" fill="#2a3739" stroke="#182224" />
        <rect x="358" y="368" width="109" height="20" fill="#303e40" stroke="#182224" />
        <rect x="364" y="348" width="97" height="20" fill="#283436" stroke="#182224" />
        <rect x="370" y="330" width="85" height="18" fill="#2d3b3d" stroke="#182224" />
        <rect x="375" y="312" width="75" height="18" fill="#253133" stroke="#182224" />
        <rect x="380" y="295" width="65" height="17" fill="#2a3739" stroke="#182224" />
        <rect x="380" y="185" width="65" height="110" fill="#344446" />
        <rect x="392" y="210" width="22" height="28" fill="#222e30" stroke="#4c6164" />
        <line x1="358" y1="365" x2="383" y2="270" stroke="#7c9295" strokeWidth="3" />
        <polyline
          points="335,455 335,175 365,152 465,152 490,175 490,455"
          fill="none"
          stroke={hoveredHotspot === 'lobby-stairs' ? '#ffffff' : '#9efaff'}
          strokeWidth={hoveredHotspot === 'lobby-stairs' ? '4.5' : '3.5'}
          filter="url(#cyanGlow)"
        />
        <line x1="337" y1="432" x2="488" y2="432" stroke="#9efaff" strokeWidth="2.5" filter="url(#cyanGlow)" />
        <line x1="337" y1="453" x2="488" y2="453" stroke="#9efaff" strokeWidth="2.5" filter="url(#cyanGlow)" />
      </g>

      {/* Elevator with Animated Sliding Doors */}
      <g id="elevator" {...hotspotProps('lobby-elevator')}>
        <rect x="542" y="218" width="136" height="237" fill="#192325" stroke="#111819" strokeWidth="3" />
        <g clipPath="url(#elevatorDoorClip)">
          {/* Elevator Interior Cab visible when doors slide open */}
          <rect x="554" y="232" width="112" height="223" fill="url(#elevCabBg)" />
          <line x1="572" y1="232" x2="572" y2="455" stroke="#9efaff" strokeOpacity="0.28" strokeWidth="1.5" />
          <line x1="648" y1="232" x2="648" y2="455" stroke="#9efaff" strokeOpacity="0.28" strokeWidth="1.5" />
          <rect x="585" y="264" width="50" height="76" fill="#0d1618" stroke="#6ef7ff" strokeOpacity="0.35" strokeWidth="1.2" />
          <line x1="576" y1="362" x2="644" y2="362" stroke="#7c9295" strokeWidth="3" strokeLinecap="round" />
          <line x1="588" y1="244" x2="632" y2="244" stroke="#9efaff" strokeWidth="3" filter="url(#cyanGlow)" />

          {/* Left Elevator Door */}
          <g
            style={{
              transform: isElevatorOpen ? 'translateX(-50px)' : 'translateX(0px)',
              transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="554" y="232" width="55" height="223" fill="#273436" stroke="#141c1d" strokeWidth="2" />
          </g>

          {/* Right Elevator Door */}
          <g
            style={{
              transform: isElevatorOpen ? 'translateX(50px)' : 'translateX(0px)',
              transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="611" y="232" width="55" height="223" fill="#273436" stroke="#141c1d" strokeWidth="2" />
          </g>
        </g>

        <rect x="596" y="198" width="28" height="12" fill="#111718" stroke="#3c4c4f" />
        <rect
          x="606"
          y="201"
          width="8"
          height="6"
          fill={isElevatorOpen ? '#39ff9c' : '#ff5533'}
          filter={isElevatorOpen ? 'url(#cyanGlow)' : 'url(#redGlow)'}
        />
        <rect x="542" y="168" width="136" height="24" fill="#1c2729" stroke="#314144" />
        <rect x="674" y="315" width="10" height="32" fill="#1b2527" stroke="#46585b" />
        <circle cx="679" cy="326" r="2" fill="#9efaff" />
        <circle cx="679" cy="336" r="2" fill="#ff7744" />
        <polyline
          points="554,455 554,232 666,232 666,455"
          fill="none"
          stroke={hoveredHotspot === 'lobby-elevator' ? '#ffffff' : isElevatorOpen ? '#39ff9c' : '#9efaff'}
          strokeWidth={hoveredHotspot === 'lobby-elevator' ? '4' : '3'}
          filter="url(#cyanGlow)"
        />
      </g>

      {/* Mailboxes & Lockers Left */}
      <g id="mailboxes-left" {...hotspotProps('lobby-mailboxes')}>
        <polygon points="0,85 155,148 155,465 0,530" fill="#324143" stroke="#182224" strokeWidth="3" />
        <g stroke="#1b2628" strokeWidth="2" fill="none">
          <line x1="42" y1="102" x2="42" y2="512" />
          <line x1="84" y1="119" x2="84" y2="495" />
          <line x1="122" y1="134" x2="122" y2="479" />
          <line x1="0" y1="155" x2="155" y2="202" />
          <line x1="0" y1="225" x2="155" y2="256" />
          <line x1="0" y1="295" x2="155" y2="310" />
          <line x1="0" y1="365" x2="155" y2="364" />
          <line x1="0" y1="440" x2="155" y2="416" />
        </g>
        <polygon
          points="0,85 155,148 155,465 0,530"
          fill="none"
          stroke={hoveredHotspot === 'lobby-mailboxes' ? '#ffffff' : '#9efaff'}
          strokeWidth={hoveredHotspot === 'lobby-mailboxes' ? '4.5' : '3.5'}
          filter="url(#cyanGlow)"
        />
        <polygon points="168,162 238,190 238,452 168,472" fill="#293739" stroke="#d9823b" strokeWidth="2.5" filter="url(#orangeGlow)" />
        <line x1="203" y1="176" x2="203" y2="462" stroke="#182224" strokeWidth="2" />
        <line x1="168" y1="255" x2="238" y2="272" stroke="#182224" strokeWidth="2" />
        <line x1="168" y1="355" x2="238" y2="360" stroke="#182224" strokeWidth="2" />
        <polygon points="246,195 302,217 302,438 246,450" fill="#2c3b3d" stroke="#9efaff" strokeWidth="2.5" filter="url(#cyanGlow)" />
        <line x1="274" y1="206" x2="274" y2="444" stroke="#182224" strokeWidth="2" />
        <line x1="246" y1="280" x2="302" y2="292" stroke="#182224" strokeWidth="2" />
        <line x1="246" y1="365" x2="302" y2="368" stroke="#182224" strokeWidth="2" />
        <polygon points="172,58 232,85 232,155 172,135" fill="#243133" stroke="#141c1d" strokeWidth="2" />
        <circle cx="195" cy="95" r="3" fill={hasCheckedMailbox ? '#39ff9c' : '#ff3b30'} filter="url(#redGlow)" />
        <circle cx="212" cy="102" r="2.5" fill="#ff3b30" filter="url(#redGlow)" />
      </g>

      {/* Cardboard Package on Floor Left */}
      <g id="packages-left" {...hotspotProps('lobby-packages')}>
        <polygon points="222,455 268,448 282,458 236,466" fill="#7c6855" />
        <polygon points="222,455 236,466 236,492 222,480" fill="#5c4c3d" />
        <polygon points="236,466 282,458 282,484 236,492" fill="#6b5948" />
        {hoveredHotspot === 'lobby-packages' && (
          <polygon
            points="222,455 268,448 282,458 282,484 236,492 222,480"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
          />
        )}
      </g>

      {/* Swiveling Security Camera at x ≈ 745 */}
      <g id="lobby-security-camera" {...hotspotProps('lobby-camera')}>
        {/* Wall junction box / bracket */}
        <polygon
          points="734,126 762,114 762,154 734,164"
          fill="#2a1c1c"
          stroke={hoveredHotspot === 'lobby-camera' ? '#ffffff' : '#425254'}
          strokeWidth={hoveredHotspot === 'lobby-camera' ? '2' : '1.4'}
        />
        <rect x="742" y="138" width="7" height="10" rx="2" fill="#182224" stroke="#4d6063" strokeWidth="1" />

        {/* Articulated Swivel Camera Head rotating left & right */}
        <g
          className={cameraMode === 'auto' ? 'lobby-camera-pan-auto' : undefined}
          style={{
            transformOrigin: '745px 144px',
            transform:
              cameraMode === 'left'
                ? 'rotate(-28deg) translateX(-4px)'
                : cameraMode === 'right'
                ? 'rotate(28deg) translateX(4px)'
                : undefined,
            transition: cameraMode === 'auto' ? undefined : 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Faint surveillance scan beam */}
          <polygon
            points="742,172 748,172 778,310 712,310"
            fill="url(#cyanReflect)"
            opacity="0.16"
          />
          {/* Swivel neck */}
          <rect x="742" y="144" width="6" height="14" rx="2" fill="#324143" stroke="#141c1d" strokeWidth="1.2" />
          {/* Camera housing & visor */}
          <polygon
            points="733,156 757,156 754,174 736,174"
            fill="#243133"
            stroke={hoveredHotspot === 'lobby-camera' ? '#ffffff' : '#586d70'}
            strokeWidth="1.5"
          />
          <rect x="738" y="159" width="14" height="11" rx="2" fill="#101819" stroke="#2c3e40" strokeWidth="1" />
          {/* Lens & red status LED */}
          <circle cx="745" cy="165" r="4.2" fill="#091011" stroke="#6ef7ff" strokeOpacity="0.65" strokeWidth="1.1" />
          <circle cx="745" cy="165" r="2.1" fill="#ff3b30" filter="url(#redGlow)" />
          <circle cx="752" cy="159" r="1.4" fill="#ff3b30" />
        </g>
      </g>

      {/* Reception Desk & Notice Boards Right (lowered & shorter cutout in true room perspective) */}
      <g id="reception-right" {...hotspotProps('lobby-concierge')}>
        {/* Recessed dark interior booth behind glass window */}
        <polygon points="842,280 975,270 975,425 842,407" fill="#1f2a2c" />
        <polygon points="975,270 1068,263 1068,438 975,425" fill="#161f21" />
        {/* Subtle inner counter shelf inside booth */}
        <polygon points="848,395 975,412 1064,424 1064,438 842,407" fill="#2a383a" />
        {/* Glass pane & highlight streak */}
        <polygon
          points="842,280 1068,263 1068,438 842,407"
          fill="#9efaff"
          fillOpacity="0.06"
          stroke={hoveredHotspot === 'lobby-concierge' ? '#ffffff' : '#45585b'}
          strokeWidth={hoveredHotspot === 'lobby-concierge' ? '2.8' : '2'}
        />
        <polygon points="882,277 932,273 875,411 846,407" fill="#ffffff" fillOpacity="0.08" />
        {/* Solid lower reception wall down to floor seam */}
        <polygon
          points="814,415 1046,462 1046,522 814,464"
          fill="#1b2628"
          stroke="#111819"
          strokeWidth="2"
        />
        {/* Protruding reception counter ledge */}
        <polygon
          points="804,405 842,404 1082,438 1048,452"
          fill="#68787a"
          stroke={hoveredHotspot === 'lobby-concierge' ? '#ffffff' : '#243032'}
          strokeWidth="2"
        />
        <polygon points="804,405 1048,452 1048,464 804,415" fill="#3b484a" />
        {/* Right Wall Bulletin / Notice Boards */}
        <polygon points="1095,185 1178,162 1178,266 1095,280" fill="#9aa8aa" stroke="#2d393b" strokeWidth="2" />
        <line x1="1108" y1="202" x2="1165" y2="186" stroke="#243032" strokeWidth="3" />
        <line x1="1108" y1="218" x2="1165" y2="203" stroke="#243032" strokeWidth="2" />
        <line x1="1108" y1="234" x2="1155" y2="221" stroke="#243032" strokeWidth="2" />
        <polygon points="1095,295 1178,278 1178,376 1095,384" fill="#9aa8aa" stroke="#2d393b" strokeWidth="2" />
        <line x1="1108" y1="312" x2="1165" y2="300" stroke="#243032" strokeWidth="3" />
        <line x1="1108" y1="328" x2="1165" y2="316" stroke="#243032" strokeWidth="2" />
        <line x1="1108" y1="344" x2="1150" y2="336" stroke="#243032" strokeWidth="2" />
      </g>

      {/* Walk Target Feedback Ring on Lobby Floor */}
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
            ry="7.5"
            fill="none"
            stroke="#6ef7ff"
            strokeWidth="2.2"
            className="lobby-walk-target-ring"
          />
          <circle cx="0" cy="0" r="3.2" fill="#6ef7ff" opacity="0.88" />
        </g>
      )}

      {/* Optional Hotspot Scanner Overlay */}
      {showHotspots &&
        LOBBY_HOTSPOTS.map((spot) => {
          const isHovered = hoveredHotspot === spot.id;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.markerPos.x}, ${spot.markerPos.y})`}
              className="pointer-events-none"
            >
              <circle
                r={isHovered ? 20 : 14}
                fill="rgba(110, 247, 255, 0.16)"
                stroke={isHovered ? '#ffffff' : '#6ef7ff'}
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <circle r="4.5" fill={isHovered ? '#ff7744' : '#6ef7ff'} />
            </g>
          );
        })}
    </svg>
  );
};
