import React from 'react';

interface DeliveryRobotOverlayProps {
  x: number;
  y: number;
  direction: 'left' | 'right';
  scale?: number;
  zIndexClass: string;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
  onClick: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const DeliveryRobotOverlay: React.FC<DeliveryRobotOverlayProps> = ({
  x,
  y,
  direction,
  scale = 0.22,
  zIndexClass,
  isHovered,
  onHover,
  onClick,
  onContextMenu,
}) => {
  const dirFactor = direction === 'right' ? -1 : 1;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 850"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${zIndexClass}`}
    >
      <defs>
        <filter id="delivery-robot-cyan-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.5" result="b1" />
          <feGaussianBlur stdDeviation="6" result="b2" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="delivery-robot-orange-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.5" result="b1" />
          <feGaussianBlur stdDeviation="6" result="b2" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <radialGradient id="delivery-robot-floor-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#ff6a00" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#060911" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="delivery-robot-chassis-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b263b" />
          <stop offset="100%" stopColor="#0a0e17" />
        </linearGradient>
        <linearGradient id="delivery-robot-chassis-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#24314a" />
          <stop offset="100%" stopColor="#111826" />
        </linearGradient>
        <linearGradient id="delivery-robot-roof-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2e3e5c" />
          <stop offset="100%" stopColor="#161f30" />
        </linearGradient>
        <linearGradient id="delivery-robot-visor-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#051924" />
          <stop offset="50%" stopColor="#0c3447" />
          <stop offset="100%" stopColor="#03090e" />
        </linearGradient>

        {/* Horizontales 2.5D-Rad (Cyan) – rollt auf gerader X-Achse */}
        <g id="delivery-robot-wheel-cyan">
          <ellipse
            cx="0"
            cy="35"
            rx="24"
            ry="6"
            fill="#00f3ff"
            opacity="0.26"
            filter="url(#delivery-robot-cyan-glow)"
          />
          {/* Reifentiefe hinten */}
          <ellipse cx="4" cy="0" rx="31" ry="33" fill="#080b12" stroke="#182030" strokeWidth="1.4" />
          {/* Reifenflanke */}
          <ellipse cx="0" cy="0" rx="30" ry="33" fill="#101521" stroke="#26334d" strokeWidth="2" />
          {/* Leuchtender Neon-Ring */}
          <ellipse
            cx="0"
            cy="0"
            rx="20"
            ry="22"
            fill="#05080f"
            stroke="#00f3ff"
            strokeWidth="3"
            filter="url(#delivery-robot-cyan-glow)"
          />
          {/* Rotierende 5-Speichen-Felge */}
          <g className="delivery-robot-wheel-spin">
            <circle cx="0" cy="0" r="12" fill="#141b29" stroke="#25324a" strokeWidth="1.2" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#2e4263" strokeWidth="2.2" />
            <line x1="-11" y1="-4" x2="11" y2="4" stroke="#2e4263" strokeWidth="2.2" />
            <line x1="-11" y1="4" x2="11" y2="-4" stroke="#2e4263" strokeWidth="2.2" />
          </g>
          <circle cx="0" cy="0" r="4" fill="#00f3ff" />
        </g>

        {/* Horizontales 2.5D-Rad (Orange) */}
        <g id="delivery-robot-wheel-orange">
          <ellipse
            cx="0"
            cy="35"
            rx="24"
            ry="6"
            fill="#ff6a00"
            opacity="0.26"
            filter="url(#delivery-robot-orange-glow)"
          />
          <ellipse cx="4" cy="0" rx="31" ry="33" fill="#080b12" stroke="#182030" strokeWidth="1.4" />
          <ellipse cx="0" cy="0" rx="30" ry="33" fill="#101521" stroke="#26334d" strokeWidth="2" />
          <ellipse
            cx="0"
            cy="0"
            rx="20"
            ry="22"
            fill="#05080f"
            stroke="#ff6a00"
            strokeWidth="3"
            filter="url(#delivery-robot-orange-glow)"
          />
          <g className="delivery-robot-wheel-spin">
            <circle cx="0" cy="0" r="12" fill="#141b29" stroke="#25324a" strokeWidth="1.2" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#3b302a" strokeWidth="2.2" />
            <line x1="-11" y1="-4" x2="11" y2="4" stroke="#3b302a" strokeWidth="2.2" />
            <line x1="-11" y1="4" x2="11" y2="-4" stroke="#3b302a" strokeWidth="2.2" />
          </g>
          <circle cx="0" cy="0" r="4" fill="#ff6a00" />
        </g>

        <style>{`
          @keyframes delivery-robot-chassis-hum {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-2px); }
          }
          @keyframes delivery-robot-beacon-blink {
            0%, 45%, 100% { opacity: 1; }
            55%, 85% { opacity: 0.35; }
          }
          @keyframes delivery-robot-spin-left {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(-360deg); }
          }
          .delivery-robot-body-anim {
            animation: delivery-robot-chassis-hum 0.36s ease-in-out infinite;
          }
          .delivery-robot-beacon {
            animation: delivery-robot-beacon-blink 1.4s ease-in-out infinite;
          }
          .delivery-robot-wheel-spin {
            animation: delivery-robot-spin-left 0.9s linear infinite;
          }
        `}</style>
      </defs>

      {/* Ankerpunkt (x, y) liegt exakt auf der Aufstandslinie unter den 3 Rädern */}
      <g
        transform={`translate(${x}, ${y}) scale(${dirFactor * scale}, ${scale}) translate(-385, -432)`}
        className="pointer-events-auto cursor-pointer"
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          onClick(e);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onContextMenu(e);
        }}
      >
        {/* Großzügige unsichtbare Klickfläche */}
        <rect x="170" y="115" width="435" height="335" fill="transparent" />

        {/* Horizontales Bodenlicht & Kernschatten auf der Straße */}
        <ellipse cx="385" cy="434" rx="220" ry="26" fill="url(#delivery-robot-floor-glow)" />
        <ellipse cx="385" cy="432" rx="198" ry="15" fill="#010205" opacity="0.88" />

        {/* Gegenüberliegende Hinterräder (angedeutet für 6x6-Tiefe) */}
        <g opacity="0.88">
          <ellipse cx="222" cy="382" rx="22" ry="28" fill="#080b12" stroke="#1b2538" strokeWidth="1.5" />
          <ellipse cx="220" cy="382" rx="13" ry="18" fill="none" stroke="#006b73" strokeWidth="2" />
          <ellipse cx="332" cy="388" rx="22" ry="28" fill="#080b12" stroke="#1b2538" strokeWidth="1.5" />
        </g>

        {/* Karosserie mit horizontaler Ausrichtung */}
        <g className="delivery-robot-body-anim">
          {/* Unterboden-Wanne */}
          <rect
            x="245"
            y="374"
            width="320"
            height="18"
            rx="4"
            fill="#070a10"
            stroke="#162033"
            strokeWidth="1.5"
          />

          {/* HAUPTKAROSSERIE (Seitenwand + leicht eingedrehte Front für 2.5D-Tiefe) */}
          <g strokeLinejoin="round">
            {/* Seitenwand mit 3 horizontal ausgerichteten Radkästen */}
            <path
              d="M 248,388 L 266,388 A 37,37 0 0,1 344,388 L 376,388 A 37,37 0 0,1 454,388 L 486,388 A 37,37 0 0,1 564,388 L 578,380 L 574,300 L 248,300 Z"
              fill="url(#delivery-robot-chassis-side)"
              stroke={isHovered ? '#ffffff' : '#24334d'}
              strokeWidth={isHovered ? '2.4' : '1.6'}
            />
            {/* Front-Schürze / Nase */}
            <polygon
              points="184,366 248,388 248,300 184,282"
              fill="url(#delivery-robot-chassis-front)"
              stroke={isHovered ? '#ffffff' : '#2b3d5c'}
              strokeWidth={isHovered ? '2.4' : '1.6'}
            />
            {/* Untere Stoßstangen-Lippe */}
            <polygon
              points="190,368 248,388 256,395 198,376"
              fill="#0b0f18"
              stroke="#1b263b"
              strokeWidth="1.2"
            />
            {/* Vertikale Lichtkante vorn */}
            <line x1="248" y1="300" x2="248" y2="388" stroke="#486494" strokeWidth="1.6" />
          </g>

          {/* Seitliche Panelfugen, Klappe & Lüftungsschlitze */}
          <g stroke="#293a57" strokeWidth="1.3" fill="none">
            <line x1="360" y1="300" x2="360" y2="386" />
            <line x1="470" y1="300" x2="470" y2="386" />
            <rect
              x="270"
              y="316"
              width="70"
              height="34"
              rx="2"
              fill="#111826"
              stroke="#2c3e5e"
            />
            <path
              d="M 492,318 L 552,318 M 492,328 L 552,328 M 492,338 L 552,338"
              stroke="#314566"
              strokeWidth="2"
            />
          </g>

          {/* OBERER FRACHTAUFSATZ (Horizontal parallel zur Straße) */}
          <g strokeLinejoin="round">
            <polygon
              points="248,300 574,300 560,248 262,248"
              fill="#101624"
              stroke={isHovered ? '#ffffff' : '#273754'}
              strokeWidth={isHovered ? '2.2' : '1.5'}
            />
            <polygon
              points="184,282 248,300 262,248 202,234"
              fill="#172033"
              stroke={isHovered ? '#ffffff' : '#2d3f61'}
              strokeWidth={isHovered ? '2.2' : '1.5'}
            />
            <polygon
              points="202,234 544,234 560,248 262,248"
              fill="url(#delivery-robot-roof-grad)"
              stroke={isHovered ? '#ffffff' : '#384e75'}
              strokeWidth={isHovered ? '2.4' : '1.5'}
            />
            {/* Dachluke */}
            <polygon
              points="268,238 528,238 538,245 276,245"
              fill="#131a29"
              stroke="#2c3e5e"
              strokeWidth="1"
            />
            <polyline
              points="202,234 544,234 560,248"
              fill="none"
              stroke={isHovered ? '#ffffff' : '#5372a8'}
              strokeWidth="1.2"
            />
          </g>

          {/* Getöntes Sensor-Visier vorne */}
          <g>
            <polygon
              points="196,250 248,264 242,292 190,278"
              fill="url(#delivery-robot-visor-grad)"
              stroke="#23334f"
              strokeWidth="1.5"
            />
            <polygon points="204,254 224,260 218,282 198,276" fill="#00f3ff" opacity="0.15" />
            <line
              x1="198"
              y1="264"
              x2="236"
              y2="274"
              stroke="#00f3ff"
              strokeWidth="1.3"
              opacity="0.72"
            />
          </g>

          {/* TRON NEON-SIGNATURLINIEN (Horizontal ausgerichtet) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Front-Winkel Cyan & Orange */}
            <polyline
              points="192,292 222,301 226,336"
              stroke="#00f3ff"
              strokeWidth="2.8"
              filter="url(#delivery-robot-cyan-glow)"
            />
            <polyline
              points="242,354 224,348 218,368"
              stroke="#ff6a00"
              strokeWidth="2.6"
              filter="url(#delivery-robot-orange-glow)"
            />
            {/* Stoßstangen-Akzent */}
            <line
              x1="192"
              y1="364"
              x2="238"
              y2="380"
              stroke="#00f3ff"
              strokeWidth="2.4"
              filter="url(#delivery-robot-cyan-glow)"
            />
            {/* Lange horizontale Seiten-Leuchtstreifen */}
            <line
              x1="252"
              y1="302"
              x2="572"
              y2="302"
              stroke="#ff6a00"
              strokeWidth="2.6"
              filter="url(#delivery-robot-orange-glow)"
            />
            <line
              x1="254"
              y1="311"
              x2="466"
              y2="311"
              stroke="#00f3ff"
              strokeWidth="1.9"
              filter="url(#delivery-robot-cyan-glow)"
            />
          </g>

          {/* Lesbare Typografie in beiden Fahrtrichtungen */}
          <g fontFamily="monospace, sans-serif" fontWeight="bold">
            <text
              x="518"
              y="282"
              fill="#00f3ff"
              fontSize="16"
              textAnchor="middle"
              transform={direction === 'right' ? 'scale(-1, 1) translate(-1036, 0)' : undefined}
              opacity="0.95"
            >
              743
            </text>
            <text
              x="306"
              y="281"
              fill="#00f3ff"
              fontSize="10"
              textAnchor="middle"
              transform={direction === 'right' ? 'scale(-1, 1) translate(-612, 0)' : undefined}
              opacity="0.85"
            >
              CYBER-EXPRESS
            </text>
          </g>

          {/* ANTENNE HINTEN OBEN */}
          <g>
            <rect
              x="534"
              y="224"
              width="12"
              height="12"
              rx="1.5"
              fill="#1e2a40"
              stroke="#384d73"
              strokeWidth="1"
            />
            <line
              x1="540"
              y1="224"
              x2="540"
              y2="132"
              stroke="#2c3b57"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <line
              x1="540"
              y1="162"
              x2="540"
              y2="128"
              stroke="#00f3ff"
              strokeWidth="4.5"
              strokeLinecap="round"
              filter="url(#delivery-robot-cyan-glow)"
              className="delivery-robot-beacon"
            />
            <circle cx="540" cy="128" r="2.4" fill="#ffffff" className="delivery-robot-beacon" />
          </g>
        </g>

        {/* DIE 3 HORIZONTAL AUSGERICHTETEN 3D-RÄDER */}
        <use href="#delivery-robot-wheel-cyan" x="305" y="398" />
        <use href="#delivery-robot-wheel-orange" x="415" y="398" />
        <use href="#delivery-robot-wheel-cyan" x="525" y="398" />
      </g>
    </svg>
  );
};
