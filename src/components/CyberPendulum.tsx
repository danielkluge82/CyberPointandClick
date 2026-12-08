import React from 'react';

export interface CyberPendulumProps {
  idPrefix?: string;
  isHovered?: boolean;
  isBoosted?: boolean;
  isDrugsMode?: boolean;
  className?: string;
}

/**
 * Reusable Isometric TRON / Cyberpunk Newton's Cradle ("Cyber-Pendel").
 * Clean upright coordinate space (viewBox="25 0 545 445") with synchronized
 * physics easing, base shadows, frame eyelets, and kinetic impact flashes.
 */
export const CyberPendulum: React.FC<CyberPendulumProps> = ({
  idPrefix = 'pendulum',
  isHovered = false,
  isBoosted = false,
  isDrugsMode = false,
  className = '',
}) => {
  const dur = isBoosted ? '1.35s' : '2s';
  const cyanStroke = isHovered ? '#ffffff' : '#00f3ff';
  const magentaStroke = isDrugsMode
    ? isHovered
      ? '#8aff70'
      : '#39ff14'
    : isHovered
    ? '#ff66b2'
    : '#ff007f';
  const magentaCore = isDrugsMode ? '#d4ffcc' : '#ffd1eb';
  const magentaNode = isDrugsMode ? '#39ff14' : '#ff007f';
  const magentaEyelet = isDrugsMode ? '#5cff3b' : '#ff66b2';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="25 0 545 445"
      className={`overflow-visible ${className}`}
    >
      <defs>
        <filter id={`${idPrefix}-neonCyan`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.2" result="blur1" />
          <feGaussianBlur stdDeviation="7.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id={`${idPrefix}-neonMagenta`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.8" result="blur1" />
          <feGaussianBlur stdDeviation="6.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <radialGradient id={`${idPrefix}-cyberSphere`} cx="34%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="16%" stopColor="#7ef9ff" />
          <stop offset="38%" stopColor="#00c8e6" />
          <stop offset="68%" stopColor="#0a1d30" />
          <stop offset="91%" stopColor="#040812" />
          <stop offset="100%" stopColor={magentaNode} />
        </radialGradient>

        <linearGradient id={`${idPrefix}-baseTop`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#091628" />
          <stop offset="55%" stopColor="#07101d" />
          <stop offset="100%" stopColor="#0d1b30" />
        </linearGradient>

        <radialGradient id={`${idPrefix}-sparkGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="40%" stopColor="#00f3ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor={magentaNode} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle ambient base drop shadow */}
      <polygon
        points="42,235 352,428 550,347 248,116"
        fill="#010308"
        opacity="0.65"
        transform="translate(0, 14)"
      />

      {/* Isometric 3D Plinth Base */}
      <g>
        {/* 3D Side Faces */}
        <polygon
          points="45,228 350,420 350,438 45,246"
          fill="#040812"
          stroke={cyanStroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="350,420 545,340 545,358 350,438"
          fill="#060e1c"
          stroke={cyanStroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Top Deck */}
        <polygon
          points="45,228 250,110 545,340 350,420"
          fill={`url(#${idPrefix}-baseTop)`}
          stroke={cyanStroke}
          strokeWidth={isHovered ? '2.8' : '2.2'}
          strokeLinejoin="round"
          filter={`url(#${idPrefix}-neonCyan)`}
        />
        {/* Inner beveled circuit frame on base deck */}
        <polygon
          points="80,231 251,132 511,334 348,401"
          fill="none"
          stroke="#00f3ff"
          strokeWidth="1"
          opacity="0.32"
        />
        {/* Subtle ground reflection directly under the 5 spheres */}
        <ellipse
          cx="286"
          cy="286"
          rx="95"
          ry="24"
          transform="rotate(30 286 286)"
          fill="#00f3ff"
          opacity={isBoosted ? '0.16' : '0.09'}
        />
        {/* Glowing Magenta Side Energy Rails */}
        <line
          x1="135"
          y1="252"
          x2="350"
          y2="376"
          stroke={magentaStroke}
          strokeWidth="2.4"
          strokeLinecap="round"
          filter={`url(#${idPrefix}-neonMagenta)`}
        />
        <line
          x1="350"
          y1="376"
          x2="465"
          y2="310"
          stroke={magentaStroke}
          strokeWidth="2.4"
          strokeLinecap="round"
          filter={`url(#${idPrefix}-neonMagenta)`}
        />
        {/* 4 Corner Emitter Nodes */}
        {[
          { x: 64, y: 229 },
          { x: 251, y: 122 },
          { x: 526, y: 337 },
          { x: 350, y: 408 },
        ].map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="3.2"
            fill={magentaNode}
            stroke="#ffffff"
            strokeWidth="0.9"
          />
        ))}
      </g>

      {/* Back Arch Frame (Neon Magenta or DRUGS Green with bright core & sockets) */}
      <g>
        <ellipse cx="210" cy="165" rx="6" ry="3" fill="#07111e" stroke={magentaStroke} strokeWidth="1.5" />
        <ellipse cx="410" cy="280" rx="6" ry="3" fill="#07111e" stroke={magentaStroke} strokeWidth="1.5" />
        <polyline
          points="210,165 210,5 410,120 410,280"
          stroke={magentaStroke}
          strokeWidth="4.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${idPrefix}-neonMagenta)`}
        />
        <polyline
          points="210,165 210,5 410,120 410,280"
          stroke={magentaCore}
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
      </g>

      {/* Suspension Eyelets along Back Bar */}
      <g fill={magentaEyelet}>
        {[
          { x: 250, y: 28 },
          { x: 282, y: 47 },
          { x: 314, y: 65 },
          { x: 346, y: 84 },
          { x: 378, y: 102 },
        ].map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r="2.1" />
        ))}
      </g>

      {/* SPHERE 5 (Leftmost / Back - swings out to the left) */}
      <g>
        <line x1="250" y1="28" x2="220" y2="175" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <line x1="190" y1="63" x2="220" y2="175" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <circle cx="220" cy="156" r="2.2" fill="#ffffff" opacity="0.85" />
        <circle
          cx="220"
          cy="175"
          r="19"
          fill={`url(#${idPrefix}-cyberSphere)`}
          stroke={cyanStroke}
          strokeWidth="1.35"
        />
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="0 220 45; 0 220 45; 32 220 45; 0 220 45; 0 220 45"
          keyTimes="0; 0.25; 0.5; 0.75; 1"
          keySplines="0 0 1 1; 0 0 0.58 1; 0.42 0 1 1; 0 0 1 1"
          calcMode="spline"
          dur={dur}
          repeatCount="indefinite"
        />
      </g>

      {/* SPHERE 4 (Inner Left - resting) */}
      <g>
        <line x1="282" y1="47" x2="252" y2="194" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <line x1="222" y1="82" x2="252" y2="194" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <circle cx="252" cy="175" r="2.2" fill="#ffffff" opacity="0.85" />
        <circle
          cx="252"
          cy="194"
          r="19"
          fill={`url(#${idPrefix}-cyberSphere)`}
          stroke={cyanStroke}
          strokeWidth="1.35"
        />
      </g>

      {/* SPHERE 3 (Center - resting) */}
      <g>
        <line x1="314" y1="65" x2="284" y2="212" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <line x1="254" y1="100" x2="284" y2="212" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <circle cx="284" cy="193" r="2.2" fill="#ffffff" opacity="0.85" />
        <circle
          cx="284"
          cy="212"
          r="19"
          fill={`url(#${idPrefix}-cyberSphere)`}
          stroke={cyanStroke}
          strokeWidth="1.35"
        />
      </g>

      {/* SPHERE 2 (Inner Right - resting) */}
      <g>
        <line x1="346" y1="84" x2="316" y2="231" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <line x1="286" y1="119" x2="316" y2="231" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <circle cx="316" cy="212" r="2.2" fill="#ffffff" opacity="0.85" />
        <circle
          cx="316"
          cy="231"
          r="19"
          fill={`url(#${idPrefix}-cyberSphere)`}
          stroke={cyanStroke}
          strokeWidth="1.35"
        />
      </g>

      {/* SPHERE 1 (Rightmost / Front - swings out to the right) */}
      <g>
        <line x1="378" y1="102" x2="348" y2="249" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <line x1="318" y1="137" x2="348" y2="249" stroke="#7ef9ff" strokeWidth="1.2" opacity="0.78" />
        <circle cx="348" cy="230" r="2.2" fill="#ffffff" opacity="0.85" />
        <circle
          cx="348"
          cy="249"
          r="19"
          fill={`url(#${idPrefix}-cyberSphere)`}
          stroke={cyanStroke}
          strokeWidth="1.35"
        />
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="-32 348 120; 0 348 120; 0 348 120; 0 348 120; -32 348 120"
          keyTimes="0; 0.25; 0.5; 0.75; 1"
          keySplines="0.42 0 1 1; 0 0 1 1; 0 0 1 1; 0 0 0.58 1"
          calcMode="spline"
          dur={dur}
          repeatCount="indefinite"
        />
      </g>

      {/* Kinetic Impact Sparks at collision instants (t = 0.25 right, t = 0.75 left) */}
      <circle cx="332" cy="240" r="10" fill={`url(#${idPrefix}-sparkGlow)`} opacity="0">
        <animate
          attributeName="opacity"
          values="0; 0; 0.95; 0; 0"
          keyTimes="0; 0.22; 0.25; 0.34; 1"
          dur={dur}
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="236" cy="184" r="10" fill={`url(#${idPrefix}-sparkGlow)`} opacity="0">
        <animate
          attributeName="opacity"
          values="0; 0; 0.95; 0; 0"
          keyTimes="0; 0.72; 0.75; 0.84; 1"
          dur={dur}
          repeatCount="indefinite"
        />
      </circle>

      {/* Front Arch Frame (TRON Cyan with bright white core & sockets) */}
      <g>
        <ellipse cx="150" cy="200" rx="6" ry="3" fill="#07111e" stroke={cyanStroke} strokeWidth="1.5" />
        <ellipse cx="350" cy="315" rx="6" ry="3" fill="#07111e" stroke={cyanStroke} strokeWidth="1.5" />
        <polyline
          points="150,200 150,40 350,155 350,315"
          stroke={cyanStroke}
          strokeWidth="4.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${idPrefix}-neonCyan)`}
        />
        <polyline
          points="150,200 150,40 350,155 350,315"
          stroke="#e6ffff"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        />
      </g>

      {/* Suspension Eyelets along Front Bar */}
      <g fill="#ffffff">
        {[
          { x: 190, y: 63 },
          { x: 222, y: 82 },
          { x: 254, y: 100 },
          { x: 286, y: 119 },
          { x: 318, y: 137 },
        ].map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r="2.2" />
        ))}
      </g>
    </svg>
  );
};
