import React from 'react';

interface CyberTaxiOverlayProps {
  tx: number;
  ty: number;
  zIndexClass: string;
  isHovered: boolean;
  isArriving: boolean;
  isDeparting?: boolean;
  onHover: (hovered: boolean) => void;
  onClick: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const CyberTaxiOverlay: React.FC<CyberTaxiOverlayProps> = ({
  tx,
  ty,
  zIndexClass,
  isHovered,
  isArriving,
  isDeparting = false,
  onHover,
  onClick,
  onContextMenu,
}) => {
  const isMoving = isArriving || isDeparting;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 850"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${zIndexClass}`}
    >
      <defs>
        <filter id="cyber-taxi-glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="cyber-taxi-glow-orange" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="cyber-taxi-window-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0051ff" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id="cyber-taxi-shadow">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#00f3ff" stopOpacity="0" />
        </radialGradient>
        <style>{`
          @keyframes cyber-taxi-bob {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-4px); }
          }
          .cyber-taxi-hover-bob {
            animation: cyber-taxi-bob 2.4s ease-in-out infinite;
          }
        `}</style>
      </defs>

      {/* Aligned to the same isometric angle as the building & taxi stand: scale(0.25, 0.297) */}
      <g
        transform={`translate(${tx}, ${ty}) scale(0.25, 0.297)`}
        className={isMoving ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'}
        onMouseEnter={() => {
          if (!isMoving) onHover(true);
        }}
        onMouseLeave={() => onHover(false)}
        onClick={(e) => {
          if (isMoving) return;
          e.stopPropagation();
          onClick(e);
        }}
        onContextMenu={(e) => {
          if (isMoving) return;
          e.preventDefault();
          e.stopPropagation();
          onContextMenu(e);
        }}
      >
        {/* Speed streaks trailing behind as the taxi continues up-left */}
        {isDeparting && (
          <g opacity="0.85" filter="url(#cyber-taxi-glow-orange)">
            <line x1="646" y1="362" x2="732" y2="412" stroke="#ff6a00" strokeWidth="4" strokeLinecap="round" />
            <line x1="540" y1="402" x2="618" y2="447" stroke="#00f3ff" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {/* Subtle ground hover glow under the taxi */}
        <ellipse
          cx="390"
          cy="355"
          rx="215"
          ry="45"
          transform="rotate(26 390 355)"
          fill="url(#cyber-taxi-shadow)"
        />

        <g className="cyber-taxi-hover-bob">
          <g id="hover-pods">
            <ellipse
              cx="245"
              cy="285"
              rx="34"
              ry="20"
              transform="rotate(30 245 285)"
              fill="#0b111e"
              stroke={isHovered ? '#ffffff' : '#00f3ff'}
              strokeWidth="2.5"
              filter="url(#cyber-taxi-glow-cyan)"
            />
            <ellipse
              cx="245"
              cy="285"
              rx="18"
              ry="10"
              transform="rotate(30 245 285)"
              fill="none"
              stroke="#ff6a00"
              strokeWidth="2"
            />
            <ellipse
              cx="445"
              cy="400"
              rx="34"
              ry="20"
              transform="rotate(30 445 400)"
              fill="#0b111e"
              stroke={isHovered ? '#ffffff' : '#00f3ff'}
              strokeWidth="2.5"
              filter="url(#cyber-taxi-glow-cyan)"
            />
            <ellipse
              cx="445"
              cy="400"
              rx="18"
              ry="10"
              transform="rotate(30 445 400)"
              fill="none"
              stroke="#ff6a00"
              strokeWidth="2"
            />
          </g>

          <polygon
            points="155,225 180,190 250,195 315,175 430,241 485,315 535,360 525,405 155,255"
            fill="#101829"
            stroke={isHovered ? '#ffffff' : '#00f3ff'}
            strokeWidth="2.5"
            filter="url(#cyber-taxi-glow-cyan)"
          />
          <polygon
            points="535,360 645,332.5 635,377.5 525,405"
            fill="#0c1322"
            stroke={isHovered ? '#ffffff' : '#00f3ff'}
            strokeWidth="2.5"
            filter="url(#cyber-taxi-glow-cyan)"
          />
          <polygon
            points="538,370 642,344 640,354 536,380"
            fill="#ff6a00"
            filter="url(#cyber-taxi-glow-orange)"
          />
          <polygon
            points="485,315 595,287.5 645,332.5 535,360"
            fill="#152036"
            stroke="#00f3ff"
            strokeWidth="2"
          />
          <line x1="520" y1="306" x2="570" y2="351" stroke="#ff6a00" strokeWidth="2.5" />
          <line x1="532" y1="303" x2="582" y2="348" stroke="#ff6a00" strokeWidth="2.5" />
          <polygon
            points="430,241 540,213.5 595,287.5 485,315"
            fill="url(#cyber-taxi-window-grad)"
            stroke="#00f3ff"
            strokeWidth="2"
          />
          <polygon
            points="315,175 425,147.5 540,213.5 430,241"
            fill="#131d31"
            stroke="#00f3ff"
            strokeWidth="2.5"
          />
          <polygon
            points="250,195 360,167.5 425,147.5 315,175"
            fill="url(#cyber-taxi-window-grad)"
            stroke="#00f3ff"
            strokeWidth="2"
          />
          <polygon
            points="180,190 290,162.5 360,167.5 250,195"
            fill="#152036"
            stroke="#00f3ff"
            strokeWidth="2"
          />
          <line
            x1="158"
            y1="232"
            x2="176"
            y2="205"
            stroke="#ff6a00"
            strokeWidth="4"
            filter="url(#cyber-taxi-glow-orange)"
          />
          <polygon
            points="265,205 318,190 422,250 465,305 265,230"
            fill="url(#cyber-taxi-window-grad)"
            stroke="#00f3ff"
            strokeWidth="1.5"
          />
          <line x1="358" y1="213" x2="358" y2="265" stroke="#00f3ff" strokeWidth="2.5" />
          <line
            x1="175"
            y1="242"
            x2="515"
            y2="385"
            stroke="#ff6a00"
            strokeWidth="3.5"
            filter="url(#cyber-taxi-glow-orange)"
          />
          <g fill="#ff6a00" opacity="0.9">
            <polygon points="285,280 298,285.5 298,292 285,286.5" />
            <polygon points="311,291 324,296.5 324,303 311,297.5" />
            <polygon points="337,302 350,307.5 350,314 337,308.5" />
            <polygon points="363,313 376,318.5 376,325 363,319.5" />
          </g>
          <g id="roof-taxi-sign">
            <polygon
              points="390,175 445,207 470,200.75 415,168.75"
              fill="#090d16"
              stroke="#00f3ff"
              strokeWidth="1.5"
            />
            <polygon
              points="390,152 445,184 445,207 390,175"
              fill="#090d16"
              stroke="#ff6a00"
              strokeWidth="2"
              filter="url(#cyber-taxi-glow-orange)"
            />
            <polygon
              points="445,184 470,177.75 470,200.75 445,207"
              fill="#131b2e"
              stroke="#ff6a00"
              strokeWidth="2"
            />
            <polygon
              points="390,152 415,145.75 470,177.75 445,184"
              fill="#1b263b"
              stroke="#00f3ff"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="0"
              transform="matrix(0.866, 0.5, 0, 1, 417, 183)"
              fontFamily="'Courier New', Courier, monospace"
              fontSize="14"
              fontWeight="bold"
              fill="#ff6a00"
              textAnchor="middle"
              letterSpacing="1"
              filter="url(#cyber-taxi-glow-orange)"
            >
              TAXI
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
};
