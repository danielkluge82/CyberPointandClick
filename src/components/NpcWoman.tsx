import React from 'react';

export interface NpcWomanProps {
  id?: string;
  isWalking: boolean;
  facing: 'se' | 'sw';
  isHovered?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: (e: React.MouseEvent) => void;
  onContextMenu?: (e: React.MouseEvent) => void;
}

/**
 * Animated Cyberpunk NPC Woman ported from /public/assets/aistudio/npcFrau1_fd9eb611.svg.
 * Uses the exact 320x640 viewBox and (164, 602) ground-shadow anchor as Protagonist.
 */
export const NpcWoman: React.FC<NpcWomanProps> = ({
  id = 'npc-woman',
  isWalking,
  facing,
  isHovered = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
  onContextMenu,
}) => {
  return (
    <svg
      id={id}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 640"
      className={`w-full h-full overflow-visible cursor-pointer select-none ${
        isWalking ? 'walking' : ''
      }`}
      style={{
        transform: facing === 'sw' ? 'scaleX(-1)' : 'scaleX(1)',
        transformOrigin: 'center center',
        filter: isHovered ? 'drop-shadow(0 0 8px rgba(0, 243, 255, 0.75))' : undefined,
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      <defs>
        <filter id="npc-w-neon-cyan" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur1" />
          <feGaussianBlur stdDeviation="5.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="npc-w-neon-magenta" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id="npc-w-visor-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.35" />
          <stop offset="65%" stopColor="#00f3ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
      </defs>

      <style>{`
        #${id}.walking #npc-leg-left {
          animation: npc-w-hip-left-se 0.68s linear infinite;
        }
        #${id}.walking #npc-shin-left {
          animation: npc-w-knee-left-se 0.68s linear infinite;
        }
        #${id}.walking #npc-leg-right {
          animation: npc-w-hip-right-se 0.68s linear infinite;
        }
        #${id}.walking #npc-shin-right {
          animation: npc-w-knee-right-se 0.68s linear infinite;
        }
        #${id}.walking #npc-upper-body {
          animation: npc-w-body-bob 0.68s ease-in-out infinite;
        }
        #${id}.walking #npc-shadow {
          animation: npc-w-shadow-pulse 0.68s ease-in-out infinite;
        }

        /* Exakt dieselbe artikulierte 4-Phasen-Laufmechanik wie Kai (Arme bleiben ruhig) */
        @keyframes npc-w-hip-left-se {
          0%   { transform: rotate(12deg); }
          25%  { transform: rotate(-10deg); }
          50%  { transform: rotate(-22deg); }
          75%  { transform: rotate(-3deg); }
          100% { transform: rotate(12deg); }
        }

        @keyframes npc-w-knee-left-se {
          0%   { transform: rotate(16deg); }
          25%  { transform: rotate(40deg); }
          50%  { transform: rotate(3deg); }
          75%  { transform: rotate(0deg); }
          100% { transform: rotate(16deg); }
        }

        @keyframes npc-w-hip-right-se {
          0%   { transform: rotate(-15deg); }
          25%  { transform: rotate(3deg); }
          50%  { transform: rotate(19deg); }
          75%  { transform: rotate(-4deg); }
          100% { transform: rotate(-15deg); }
        }

        @keyframes npc-w-knee-right-se {
          0%   { transform: rotate(3deg); }
          25%  { transform: rotate(0deg); }
          50%  { transform: rotate(16deg); }
          75%  { transform: rotate(40deg); }
          100% { transform: rotate(3deg); }
        }

        @keyframes npc-w-body-bob {
          0%   { transform: translateY(1px); }
          25%  { transform: translateY(-4px); }
          50%  { transform: translateY(1px); }
          75%  { transform: translateY(-4px); }
          100% { transform: translateY(1px); }
        }

        @keyframes npc-w-shadow-pulse {
          0%   { transform: scaleX(1.04); opacity: 0.85; }
          25%  { transform: scaleX(0.94); opacity: 0.72; }
          50%  { transform: scaleX(1.04); opacity: 0.85; }
          75%  { transform: scaleX(0.94); opacity: 0.72; }
          100% { transform: scaleX(1.04); opacity: 0.85; }
        }
      `}</style>

      {/* Generous transparent click/hover area around the silhouette */}
      <rect x="88" y="36" width="144" height="578" fill="transparent" />

      {/* ================= BODENSCHATTEN ================= */}
      <g id="npc-shadow" style={{ transformOrigin: '164px 602px' }}>
        <ellipse cx="164" cy="602" rx="64" ry="14" fill="#03050a" opacity="0.9" />
        <ellipse
          cx="164"
          cy="602"
          rx="50"
          ry="9"
          fill="none"
          stroke={isHovered ? '#ffffff' : '#00f3ff'}
          strokeWidth={isHovered ? '1.6' : '1'}
          opacity={isHovered ? 0.75 : 0.35}
          filter="url(#npc-w-neon-cyan)"
        />
      </g>

      {/* ================= HINTERER ARM (BLEIBT STILL) ================= */}
      <g id="npc-arm-back" style={{ transformOrigin: '174px 168px' }}>
        <path
          d="M 178 164 C 191 202, 195 242, 189 286 L 179 284 C 182 246, 177 210, 168 180 Z"
          fill="#0a0e17"
        />
        <path
          d="M 179 278 L 190 280"
          stroke="#00f3ff"
          strokeWidth="1.8"
          filter="url(#npc-w-neon-cyan)"
        />
        <path
          d="M 189 286 C 191 298, 188 309, 182 311 C 178 309, 177 297, 179 284 Z"
          fill="#161d2e"
        />
      </g>

      {/* ================= UNTERKÖRPER MIT KNIEGELENKEN ================= */}
      <g id="npc-lower-body">
        {/* Anatomisch linkes Bein (im Bild rechts, hintere Ebene) */}
        <g id="npc-leg-right" style={{ transformOrigin: '174px 320px' }}>
          <path
            d="M 157 314 C 164 365, 169 408, 173 444 C 173 456, 199 456, 199 444 C 199 415, 197 390, 195 376 C 203 346, 201 324, 189 312 Z"
            fill="#0d1320"
          />
          <path
            d="M 178 312 C 190 340, 192 372, 189 400 C 192 422, 192 438, 191 453 C 196 453, 199 449, 199 444 C 199 415, 197 390, 195 376 C 203 346, 201 324, 189 312 Z"
            fill="#182338"
          />
          <path
            d="M 186 320 C 195 352, 195 400, 194 444"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="2.3"
            filter="url(#npc-w-neon-cyan)"
          />
          <path
            d="M 186 320 C 195 352, 195 400, 194 444"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.85"
          />

          <g id="npc-shin-right" style={{ transformOrigin: '186px 444px' }}>
            <path
              d="M 173 444 C 173 432, 199 432, 199 444 C 200 485, 199 526, 197 568 L 178 568 C 176 526, 174 485, 173 444 Z"
              fill="#0d1320"
            />
            <path
              d="M 189 434 C 195 435, 199 439, 199 444 C 200 485, 199 526, 197 568 L 189 568 C 191 526, 191 485, 189 434 Z"
              fill="#182338"
            />
            <path
              d="M 194 444 C 193 485, 192 524, 191 562"
              fill="none"
              stroke="#00f3ff"
              strokeWidth="2.3"
              filter="url(#npc-w-neon-cyan)"
            />
            <path
              d="M 194 444 C 193 485, 192 524, 191 562"
              fill="none"
              stroke="#ffffff"
              strokeWidth="0.85"
            />
            <g id="npc-boot-right">
              <path
                d="M 178 568 L 197 568 L 211 592 L 192 593 L 188 586 L 183 586 L 182 593 L 177 593 L 176 582 Z"
                fill="#080b14"
              />
              <path d="M 188 568 L 197 568 L 211 592 L 196 593 Z" fill="#1c2942" />
              <path
                d="M 178 570 L 197 570"
                stroke="#00f3ff"
                strokeWidth="1.5"
                filter="url(#npc-w-neon-cyan)"
              />
              <path
                d="M 191 590 L 211 590 L 211 592 L 192 593 Z"
                fill="#00f3ff"
                filter="url(#npc-w-neon-cyan)"
              />
              <path
                d="M 177 591 L 182 591 L 182 593 L 177 593 Z"
                fill="#00f3ff"
                filter="url(#npc-w-neon-cyan)"
              />
            </g>
          </g>
        </g>

        {/* Anatomisch rechtes Bein (im Bild links, vordere Ebene) */}
        <g id="npc-leg-left" style={{ transformOrigin: '142px 320px' }}>
          <path
            d="M 129 314 C 123 360, 124 410, 124 450 C 124 460, 147 460, 147 448 C 149 405, 151 360, 155 320 Z"
            fill="#090d16"
          />
          <path
            d="M 138 314 C 135 360, 134 410, 135 456 C 142 458, 147 454, 147 448 C 149 405, 151 360, 155 320 Z"
            fill="#131c2e"
          />
          <path
            d="M 136 335 L 135.5 446"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.1"
            opacity="0.45"
          />

          <g id="npc-shin-left" style={{ transformOrigin: '136px 448px' }}>
            <path
              d="M 124 448 C 124 436, 147 436, 147 448 C 146 495, 145 538, 143 580 L 124 580 C 124 538, 124 495, 124 448 Z"
              fill="#090d16"
            />
            <path
              d="M 135 439 C 142 439, 147 443, 147 448 C 146 495, 145 538, 143 580 L 135 580 C 134 538, 134 495, 135 439 Z"
              fill="#131c2e"
            />
            <path
              d="M 135.5 448 L 135 568"
              fill="none"
              stroke="#00f3ff"
              strokeWidth="1.1"
              opacity="0.45"
            />
            <g id="npc-boot-left">
              <path
                d="M 124 580 L 143 580 L 154 606 L 136 607 L 133 600 L 128 600 L 127 607 L 122 607 L 121 596 Z"
                fill="#060910"
              />
              <path d="M 134 580 L 143 580 L 154 606 L 139 607 Z" fill="#182338" />
              <path
                d="M 124 582 L 143 582"
                stroke="#00f3ff"
                strokeWidth="1.5"
                filter="url(#npc-w-neon-cyan)"
              />
              <path
                d="M 135 604 L 154 604 L 154 607 L 136 607 Z"
                fill="#00f3ff"
                filter="url(#npc-w-neon-cyan)"
              />
              <path
                d="M 122 605 L 127 605 L 127 607 L 122 607 Z"
                fill="#00f3ff"
                filter="url(#npc-w-neon-cyan)"
              />
            </g>
          </g>
        </g>
      </g>

      {/* ================= OBERKÖRPER ================= */}
      <g id="npc-upper-body" style={{ transformOrigin: '160px 320px' }}>
        <g id="npc-torso">
          <path
            d="M 174 156 L 138 160 C 141 190, 141 225, 138 254 C 135 280, 129 298, 128 316 L 190 316 C 188 292, 178 274, 177 254 C 176 238, 195 225, 195 206 C 195 188, 182 172, 174 156 Z"
            fill="#080b14"
          />
          <path
            d="M 176 158 C 169 150, 163 148, 157 148 L 149 152 L 151 232 L 154 316 L 190 316 C 188 292, 178 274, 177 254 C 176 238, 195 225, 195 206 C 195 188, 182 172, 176 158 Z"
            fill="#111827"
          />
          <path
            d="M 176 158 C 169 150, 163 148, 157 148 L 149 152 L 151 232 L 154 316 L 159 316 L 156 232 L 155 156 C 163 154, 170 155, 176 158 Z"
            fill="#1e2b45"
          />
          <path
            d="M 145 170 C 146 205, 144 232, 142 254 C 140 278, 136 296, 135 314"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.8"
            filter="url(#npc-w-neon-cyan)"
          />
          <path
            d="M 145 170 C 146 205, 144 232, 142 254 C 140 278, 136 296, 135 314"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.65"
          />

          <g id="npc-bust">
            <path
              d="M 172 192 C 185 190, 195 197, 195 207 C 195 218, 185 224, 173 221 Z"
              fill="#182338"
            />
            <path
              d="M 174 193 C 185 191, 193 197, 194 204 C 189 199, 181 197, 174 198 Z"
              fill="#283959"
            />
            <path
              d="M 173 221 C 184 224, 193 218, 195 208"
              fill="none"
              stroke="#05070d"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M 147 194 C 156 189, 172 192, 176 205 C 179 217, 169 226, 155 224 C 147 222, 144 212, 147 194 Z"
              fill="#151f33"
            />
            <path
              d="M 149 195 C 158 190, 170 193, 174 202 C 167 198, 157 197, 149 201 Z"
              fill="#253554"
            />
            <path
              d="M 147 216 C 153 225, 169 226, 176 208"
              fill="none"
              stroke="#05070d"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M 150 176 C 155 186, 164 190, 174 192"
              fill="none"
              stroke="#00f3ff"
              strokeWidth="1.6"
              filter="url(#npc-w-neon-cyan)"
            />
            <path
              d="M 148 218 C 156 226, 169 225, 176 211 C 182 221, 190 221, 194 211"
              fill="none"
              stroke="#00f3ff"
              strokeWidth="1.5"
              filter="url(#npc-w-neon-cyan)"
            />
          </g>

          <path
            d="M 138 253 L 154 257 L 177 253"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.6"
            filter="url(#npc-w-neon-cyan)"
          />
        </g>

        {/* Schlanker Hals & Hoher Kragen (Öffnung zeigt nach vorn-rechts in Richtung Oberweite) */}
        <g id="npc-neck-collar">
          {/* Hintere/rechte Kragenkante auf der abgewandten Schulter */}
          <path d="M 160 144 C 166 145, 172 150, 176 157 L 167 161 L 158 152 Z" fill="#131c2e" />
          <path
            d="M 164 145 C 169 148, 173 152, 176 157"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.4"
            filter="url(#npc-w-neon-cyan)"
          />

          {/* Hals & freies Dekolleté nach vorn */}
          <path
            d="M 165 118 L 149 120 C 147 135, 144 148, 141 160 L 168 162 L 172 156 C 167 142, 165 128, 165 118 Z"
            fill="#a3897f"
          />
          <path
            d="M 165 118 L 157 119 C 156 132, 155 145, 155 159 L 168 162 L 172 156 C 167 142, 165 128, 165 118 Z"
            fill="#ccb2a7"
          />

          {/* Hoher Kragen am Nacken / der Seite, fällt nach vorn zur Brust-Öffnung hin ab */}
          <path
            d="M 137 158 L 140 127 L 147 125 C 154 132, 159 145, 165 160 L 145 162 Z"
            fill="#1e2b45"
          />
          <path
            d="M 137 158 L 140 127 L 147 125 C 154 132, 159 145, 165 160"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.6"
            strokeLinejoin="round"
            filter="url(#npc-w-neon-cyan)"
          />
        </g>

        {/* Kopf, Gesicht & Haare */}
        <g id="npc-head" style={{ transformOrigin: '156px 125px' }}>
          <path
            d="M 137 76 C 137 56, 170 56, 172 78 C 174 94, 171 108, 164 119 C 159 126, 151 126, 144 119 C 138 110, 135 94, 137 76 Z"
            fill="#a3897f"
          />
          <path
            d="M 154 64 C 166 64, 171 70, 172 78 C 174 94, 171 108, 164 119 C 161 124, 157 125, 153 124 C 158 114, 159 100, 156 86 C 154 76, 152 70, 154 64 Z"
            fill="#ccb2a7"
          />
          <path
            d="M 162 110 Q 165 111, 168 109"
            fill="none"
            stroke="#8a5a5e"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          <g id="npc-hair">
            <path
              d="M 134 78 C 127 96, 125 128, 129 156 L 145 152 C 141 128, 139 100, 139 80 Z"
              fill="#090d16"
            />
            <path
              d="M 133 82 C 129 60, 138 44, 156 44 C 170 44, 178 54, 176 70 C 168 64, 150 64, 140 76 L 138 96 Z"
              fill="#111827"
            />
            <path
              d="M 146 54 C 152 44, 168 44, 175 56 C 169 58, 158 60, 146 54 Z"
              fill="#ff007f"
              filter="url(#npc-w-neon-magenta)"
            />
            <path
              d="M 133 88 C 130 106, 129 126, 132 148"
              fill="none"
              stroke="#ff007f"
              strokeWidth="2.2"
              filter="url(#npc-w-neon-magenta)"
            />
            <path
              d="M 133 88 C 130 106, 129 126, 132 148"
              fill="none"
              stroke="#ffb3d9"
              strokeWidth="0.7"
            />
          </g>

          <g id="npc-cyber-visor">
            <path d="M 153 78 L 175 77 L 176 89 L 155 90 Z" fill="#080b14" opacity="0.9" />
            <path
              d="M 156 80 L 175 79 L 175.5 87 L 157 88 Z"
              fill="url(#npc-w-visor-grad)"
              filter="url(#npc-w-neon-cyan)"
            />
            <line x1="158" y1="83.5" x2="174" y2="82.5" stroke="#ffffff" strokeWidth="1.2" />
          </g>
        </g>

        {/* Vorderer Arm */}
        <g id="npc-arm-front" style={{ transformOrigin: '141px 164px' }}>
          <path
            d="M 143 160 C 127 166, 116 194, 114 232 C 114 260, 120 284, 126 304 L 138 302 C 133 278, 130 256, 132 232 C 135 208, 141 188, 145 170 Z"
            fill="#111827"
          />
          <path
            d="M 139 162 C 125 170, 116 194, 114 232 C 114 260, 120 284, 126 304 L 130 303 C 124 282, 120 258, 120 232 C 122 196, 130 174, 139 162 Z"
            fill="#1e2b45"
          />
          <path
            d="M 131 174 C 121 200, 118 244, 128 298"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.8"
            filter="url(#npc-w-neon-cyan)"
          />
          <path
            d="M 131 174 C 121 200, 118 244, 128 298"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.65"
          />
          <g id="npc-hand-front">
            <path
              d="M 125 299 L 138 297"
              stroke="#00f3ff"
              strokeWidth="1.8"
              filter="url(#npc-w-neon-cyan)"
            />
            <path
              d="M 138 302 L 126 304 C 123 316, 126 327, 132 331 C 138 329, 141 318, 138 302 Z"
              fill="#161d2e"
            />
            <path
              d="M 131 303 L 126 304 C 123 316, 126 327, 131 331 Z"
              fill="#24314d"
            />
          </g>
        </g>
      </g>
    </svg>
  );
};
