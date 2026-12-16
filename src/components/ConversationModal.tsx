import React, { useEffect } from 'react';
import { MessageSquare, ArrowRight, X, Sparkles } from 'lucide-react';
import { tronSounds } from '../utils/soundEffects';

export type ConversationNpcId =
  | 'npc-woman'
  | 'cafe-npc'
  | 'cafe-barkeeper'
  | 'gasse-karton-npc'
  | 'foodtruck-chef'
  | 'taxi-driver'
  | 'delivery-robot';

export interface ActiveConversation {
  npcId: ConversationNpcId;
  npcName: string;
  npcRole: string;
  speaker: string;
  text: string;
  accent?: 'cyan' | 'magenta' | 'amber';
  canContinue?: boolean;
  actionLabel?: string;
}

interface ConversationModalProps {
  conversation: ActiveConversation;
  onContinue?: () => void;
  onAction?: () => void;
  onClose: () => void;
}

const ACCENT_STYLES: Record<
  'cyan' | 'magenta' | 'amber',
  {
    border: string;
    badgeBg: string;
    badgeText: string;
    glow: string;
    button: string;
  }
> = {
  cyan: {
    border: 'border-cyan-400/65',
    badgeBg: 'bg-cyan-950/80 border-cyan-400/50',
    badgeText: 'text-cyan-300',
    glow: 'shadow-[0_0_24px_rgba(0,242,255,0.22)]',
    button:
      'border-cyan-400/80 bg-cyan-950/80 hover:bg-cyan-900/90 text-cyan-100 hover:border-white',
  },
  magenta: {
    border: 'border-pink-400/65',
    badgeBg: 'bg-pink-950/80 border-pink-400/50',
    badgeText: 'text-pink-300',
    glow: 'shadow-[0_0_24px_rgba(255,0,127,0.22)]',
    button:
      'border-pink-400/80 bg-pink-950/80 hover:bg-pink-900/90 text-pink-100 hover:border-white',
  },
  amber: {
    border: 'border-amber-400/65',
    badgeBg: 'bg-amber-950/80 border-amber-400/50',
    badgeText: 'text-amber-300',
    glow: 'shadow-[0_0_24px_rgba(251,191,36,0.22)]',
    button:
      'border-amber-400/80 bg-amber-950/80 hover:bg-amber-900/90 text-amber-100 hover:border-white',
  },
};

/**
 * Nahaufnahme von Kai (Kopf & Oberkörper, blickt nach rechts zum Gesprächspartner)
 */
const KaiPortraitSvg: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="96 36 122 158"
    className="w-full h-full block select-none"
    preserveAspectRatio="xMidYMid meet"
  >
    <defs>
      <radialGradient id="conv-kai-bg" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stopColor="#0f2538" />
        <stop offset="100%" stopColor="#030712" />
      </radialGradient>
      <filter id="conv-kai-eye-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <rect x="96" y="36" width="122" height="158" fill="url(#conv-kai-bg)" />

    {/* Dezentes Hologitter im Hintergrund */}
    <path
      d="M96,68 H218 M96,100 H218 M96,132 H218 M96,164 H218 M126,36 V194 M158,36 V194 M190,36 V194"
      stroke="#00f3ff"
      strokeWidth="0.6"
      opacity="0.14"
    />

    {/* Kai horizontal gespiegelt, damit er nach RECHTS zum NPC schaut */}
    <g transform="translate(314, 0) scale(-1, 1)">
      {/* Hinterer Arm / Schulteransatz */}
      <path
        d="M 186 166 C 198 190, 204 214, 200 245 L 184 242 C 186 215, 182 192, 172 182 Z"
        fill="#121824"
      />
      {/* Oberkörper / Jacke */}
      <g id="conv-kai-torso">
        <path d="M 178 154 L 132 158 L 126 245 L 188 245 Z" fill="#0d121c" />
        <path d="M 144 175 L 143 240" stroke="#1fa2c4" strokeWidth="2.1" />
        <path
          d="M 192 164 C 184 150, 172 144, 158 144 L 146 148 L 152 235 L 190 235 C 192 200, 195 182, 192 164 Z"
          fill="#1a2436"
        />
        <path
          d="M 186 158 C 178 148, 168 144, 158 144 L 146 148 L 152 235 L 158 235 L 156 196 L 154 154 C 166 152, 178 154, 186 158 Z"
          fill="#2f4261"
        />
      </g>
      {/* Vorderer Schulteransatz */}
      <path
        d="M 142 158 C 122 164, 110 192, 108 228 L 132 228 C 134 202, 140 184, 146 172 Z"
        fill="#1e293d"
      />
      <path
        d="M 136 160 C 122 168, 112 192, 108 228 L 116 228 C 118 196, 126 174, 136 160 Z"
        fill="#364c70"
      />
      <path d="M 128 172 C 120 190, 116 212, 117 228" fill="none" stroke="#1fa2c4" strokeWidth="1.8" />

      {/* Hals & Kragen */}
      <path
        d="M 170 116 L 146 118 C 142 134, 138 148, 134 160 L 172 156 C 170 142, 170 128, 170 116 Z"
        fill="#8f7e75"
      />
      <path
        d="M 156 117 L 146 118 C 142 134, 138 148, 134 160 L 154 158 C 154 144, 155 130, 156 117 Z"
        fill="#b8a69c"
      />
      <path d="M 178 152 L 172 132 L 156 146 L 162 160 Z" fill="#24324a" />
      <path d="M 132 158 L 136 136 L 146 148 L 142 162 Z" fill="#2f4261" />

      {/* Kopf */}
      <path
        d="M 172 74 C 172 54, 134 54, 132 76 C 130 94, 132 112, 140 124 C 146 132, 158 132, 166 124 C 172 114, 174 94, 172 74 Z"
        fill="#8f7e75"
      />
      <path
        d="M 152 62 C 138 62, 133 68, 132 76 C 130 94, 132 112, 140 124 C 144 129, 150 131, 154 130 C 148 118, 146 102, 150 86 C 152 76, 154 68, 152 62 Z"
        fill="#b8a69c"
      />
      {/* Mundlinie */}
      <path d="M 136 112 Q 141 114 145 112" fill="none" stroke="#6b564d" strokeWidth="1.5" strokeLinecap="round" />

      {/* Haare */}
      <path
        d="M 174 80 C 178 62, 170 46, 152 44 C 138 44, 130 52, 132 66 C 142 62, 158 62, 168 72 L 170 86 Z"
        fill="#14171f"
      />
      <path
        d="M 162 54 C 158 42, 142 40, 134 50 C 140 54, 152 56, 162 54 Z"
        fill="#29b854"
      />

      {/* Cyborg-Auge */}
      <g filter="url(#conv-kai-eye-glow)">
        <path d="M 148 80 L 130 79 L 129 89 L 147 90 Z" fill="#12161f" />
        <circle cx="137" cy="84.5" r="3.4" fill="#39ff14" />
        <circle cx="136" cy="84" r="1.2" fill="#ffffff" />
      </g>
    </g>
  </svg>
);

/**
 * Nahaufnahme des jeweiligen NPCs (blickt nach links zu Kai)
 */
const NpcPortraitSvg: React.FC<{ npcId: ConversationNpcId }> = ({ npcId }) => {
  if (npcId === 'npc-woman') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="96 36 122 158"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="conv-woman-bg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#26102d" />
            <stop offset="100%" stopColor="#040711" />
          </radialGradient>
          <filter id="conv-woman-cyan" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="b1" />
            <feMerge>
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="conv-woman-magenta" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.8" result="b1" />
            <feMerge>
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="conv-woman-visor" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.35" />
            <stop offset="65%" stopColor="#00f3ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>

        <rect x="96" y="36" width="122" height="158" fill="url(#conv-woman-bg)" />
        <path
          d="M96,68 H218 M96,100 H218 M96,132 H218 M96,164 H218 M126,36 V194 M158,36 V194 M190,36 V194"
          stroke="#ff007f"
          strokeWidth="0.6"
          opacity="0.14"
        />

        {/* Gespiegelt, damit sie nach LINKS zu Kai schaut */}
        <g transform="translate(314, 0) scale(-1, 1)">
          <path d="M 178 164 C 188 188, 192 212, 190 232 L 179 230 C 180 208, 177 190, 168 180 Z" fill="#0a0e17" />
          <path
            d="M 174 156 L 138 160 C 141 190, 141 215, 138 232 L 195 232 C 195 205, 195 190, 174 156 Z"
            fill="#080b14"
          />
          <path
            d="M 176 158 C 169 150, 163 148, 157 148 L 149 152 L 151 232 L 194 232 C 195 200, 182 172, 176 158 Z"
            fill="#111827"
          />
          <path
            d="M 145 170 C 146 196, 145 218, 144 232"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.9"
            filter="url(#conv-woman-cyan)"
          />
          <path d="M 147 194 C 156 189, 172 192, 176 205 C 179 217, 169 226, 155 224 C 147 222, 144 212, 147 194 Z" fill="#151f33" />
          <path d="M 150 176 C 155 186, 164 190, 174 192" fill="none" stroke="#00f3ff" strokeWidth="1.6" filter="url(#conv-woman-cyan)" />

          {/* Hals & hoher Kragen */}
          <path d="M 165 118 L 149 120 C 147 135, 144 148, 141 160 L 168 162 L 172 156 C 167 142, 165 128, 165 118 Z" fill="#a3897f" />
          <path d="M 165 118 L 157 119 C 156 132, 155 145, 155 159 L 168 162 L 172 156 C 167 142, 165 128, 165 118 Z" fill="#ccb2a7" />
          <path d="M 137 158 L 140 127 L 147 125 C 154 132, 159 145, 165 160 L 145 162 Z" fill="#1e2b45" />
          <path
            d="M 137 158 L 140 127 L 147 125 C 154 132, 159 145, 165 160"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.6"
            filter="url(#conv-woman-cyan)"
          />

          {/* Kopf & Gesicht */}
          <path
            d="M 137 76 C 137 56, 170 56, 172 78 C 174 94, 171 108, 164 119 C 159 126, 151 126, 144 119 C 138 110, 135 94, 137 76 Z"
            fill="#a3897f"
          />
          <path
            d="M 154 64 C 166 64, 171 70, 172 78 C 174 94, 171 108, 164 119 C 161 124, 157 125, 153 124 C 158 114, 159 100, 156 86 C 154 76, 152 70, 154 64 Z"
            fill="#ccb2a7"
          />
          <path d="M 162 110 Q 165 111, 168 109" fill="none" stroke="#8a5a5e" strokeWidth="1.5" strokeLinecap="round" />

          {/* Haare + Magenta-Strähne */}
          <path d="M 134 78 C 127 96, 125 128, 129 156 L 145 152 C 141 128, 139 100, 139 80 Z" fill="#090d16" />
          <path d="M 133 82 C 129 60, 138 44, 156 44 C 170 44, 178 54, 176 70 C 168 64, 150 64, 140 76 L 138 96 Z" fill="#111827" />
          <path d="M 146 54 C 152 44, 168 44, 175 56 C 169 58, 158 60, 146 54 Z" fill="#ff007f" filter="url(#conv-woman-magenta)" />
          <path d="M 133 88 C 130 106, 129 126, 132 148" fill="none" stroke="#ff007f" strokeWidth="2.3" filter="url(#conv-woman-magenta)" />

          {/* Cyber-Visor */}
          <path d="M 153 78 L 175 77 L 176 89 L 155 90 Z" fill="#080b14" opacity="0.9" />
          <path d="M 156 80 L 175 79 L 175.5 87 L 157 88 Z" fill="url(#conv-woman-visor)" filter="url(#conv-woman-cyan)" />
          <line x1="158" y1="83.5" x2="174" y2="82.5" stroke="#ffffff" strokeWidth="1.2" />

          {/* Vorderer Schulter/Arm-Ansatz */}
          <path d="M 143 160 C 127 166, 118 192, 116 226 L 134 226 C 135 202, 141 184, 145 170 Z" fill="#111827" />
          <path d="M 131 174 C 123 194, 120 212, 122 226" fill="none" stroke="#00f3ff" strokeWidth="1.8" filter="url(#conv-woman-cyan)" />
        </g>
      </svg>
    );
  }

  if (npcId === 'cafe-npc') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="16 2 66 86"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="conv-cafe-bg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#1b1433" />
            <stop offset="100%" stopColor="#040711" />
          </radialGradient>
          <filter id="conv-cafe-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="16" y="2" width="66" height="86" fill="url(#conv-cafe-bg)" />
        <path
          d="M16,22 H82 M16,42 H82 M16,62 H82 M32,2 V88 M50,2 V88 M68,2 V88"
          stroke="#00f0ff"
          strokeWidth="0.35"
          opacity="0.16"
        />

        {/* Stammgast (schaut von Natur aus nach LINKS zu Kai) */}
        <path d="M 42 66 L 30 90" fill="none" stroke="#111622" strokeWidth="8" strokeLinecap="round" />
        <path d="M 38 56 L 64 58 L 69 92 L 35 92 Z" fill="#161d2b" stroke="#2c374d" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="38,56 47,56 41,82" fill="#0d111a" />
        <line x1="41" y1="62" x2="43" y2="75" stroke="#00f0ff" strokeWidth="1.5" opacity="0.8" />
        <path d="M 41 46 L 63 48 L 64 59 L 44 58 Z" fill="#1c2536" stroke="#36445e" strokeWidth="1.2" strokeLinejoin="round" />
        <line x1="43" y1="48" x2="62" y2="50" stroke="#ff00aa" strokeWidth="1.8" filter="url(#conv-cafe-glow)" />
        <path d="M 64 58 L 67 90" fill="none" stroke="#ff00aa" strokeWidth="2.2" strokeLinecap="round" filter="url(#conv-cafe-glow)" />
        <path d="M 48 63 L 60 65 L 62 90 L 51 90 Z" fill="none" stroke="#00f0ff" strokeWidth="1.2" opacity="0.7" />
        <rect x="45" y="40" width="9" height="10" fill="#cf9c80" />
        <line x1="51" y1="41" x2="51" y2="48" stroke="#00f0ff" strokeWidth="1" opacity="0.8" />
        <path d="M 38 15 C 38 9, 59 9, 59 18 L 59 35 L 52 43 L 40 43 L 38 36 Z" fill="#e0b196" />
        <path d="M 40 36 L 52 36 L 59 28 L 59 35 L 52 43 L 40 43 Z" fill="#cfa085" opacity="0.6" />
        <line x1="38" y1="36" x2="43" y2="35.5" stroke="#8c5c45" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M 37 17 C 37 6, 61 6, 61 22 L 61 33 L 55 25 L 48 21 L 36 20 Z" fill="#10141c" />
        <path d="M 36 18 C 40 8, 54 8, 60 17" fill="none" stroke="#ff00aa" strokeWidth="2.6" strokeLinecap="round" filter="url(#conv-cafe-glow)" />
        <path d="M 36 19 L 33 24" fill="none" stroke="#ff00aa" strokeWidth="2" strokeLinecap="round" />
        <rect x="35" y="22" width="13" height="5.5" rx="1.5" fill="#00f0ff" stroke="#ffffff" strokeWidth="0.7" filter="url(#conv-cafe-glow)" />
        <line x1="48" y1="24.5" x2="55" y2="24.5" stroke="#00f0ff" strokeWidth="1.8" />
        <rect x="53" y="21" width="5" height="7" rx="1.5" fill="#1c2536" stroke="#00f0ff" strokeWidth="1" />
        <path d="M 54 27 L 45 34 L 40 34" fill="none" stroke="#7a8ba8" strokeWidth="1" />
        <circle cx="40" cy="34" r="1.2" fill="#ff00aa" />
        <path d="M 53 65 L 46 92" fill="none" stroke="#212b3d" strokeWidth="9" strokeLinecap="round" />
        <path d="M 53 65 L 47 92" fill="none" stroke="#00f0ff" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (npcId === 'cafe-barkeeper') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="96 28 372 279"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="conv-bk-bg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#0e2538" />
            <stop offset="100%" stopColor="#040711" />
          </radialGradient>
          <filter id="conv-bk-cyan-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.8" result="blur1" />
            <feGaussianBlur stdDeviation="5.5" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="conv-bk-orange-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur1" />
            <feGaussianBlur stdDeviation="5" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="conv-bk-shirt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e283a" />
            <stop offset="100%" stopColor="#0d131f" />
          </linearGradient>
          <linearGradient id="conv-bk-apron-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#141c2b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id="conv-bk-skin-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d8b29c" />
            <stop offset="100%" stopColor="#af8772" />
          </linearGradient>
          <linearGradient id="conv-bk-hair-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c222e" />
            <stop offset="100%" stopColor="#0d111a" />
          </linearGradient>
        </defs>

        <rect x="96" y="28" width="372" height="279" fill="url(#conv-bk-bg)" />
        <path
          d="M96,88 H468 M96,148 H468 M96,208 H468 M96,268 H468 M188,28 V307 M282,28 V307 M376,28 V307"
          stroke="#00f3ff"
          strokeWidth="1.2"
          opacity="0.14"
        />

        <g id="conv-barkeeper-true-3-4">
          {/* Torso & Collar */}
          <path
            d="M 192 262 C 175 275, 168 320, 164 380 L 160 610 L 385 610 L 392 310 C 392 268, 370 248, 330 242 C 280 236, 222 246, 192 262 Z"
            fill="url(#conv-bk-shirt-grad)"
            stroke="#070a12"
            strokeWidth="1.3"
          />
          <path
            d="M 308 244 C 345 250, 385 268, 392 310 L 385 610 L 302 610 L 305 320 Z"
            fill="#070a12"
            opacity="0.72"
          />
          <path d="M 218 246 L 192 262 L 210 296 L 238 282 Z" fill="#222e42" stroke="#090d16" strokeWidth="1.2" />
          <path d="M 296 240 L 330 246 L 304 288 L 260 280 Z" fill="#222e42" stroke="#090d16" strokeWidth="1.2" />
          <path d="M 238 282 L 248 294 L 260 280 L 248 332 Z" fill="#0d131f" />

          {/* Apron Straps & Right Arm */}
          <path d="M 204 264 L 192 344 L 208 346 L 218 268 Z" fill="#0e1420" stroke="#070a12" strokeWidth="1.2" />
          <path d="M 308 248 L 314 334 L 296 336 L 292 252 Z" fill="#0e1420" stroke="#070a12" strokeWidth="1.2" />
          <path
            d="M 332 254 C 378 265, 398 325, 392 396 L 352 402 C 355 358, 344 322, 326 296 Z"
            fill="url(#conv-bk-shirt-grad)"
            stroke="#070a12"
            strokeWidth="1.3"
          />

          {/* Head & Neck */}
          <path d="M 228 202 L 222 260 C 246 278, 282 276, 304 256 L 296 198 Z" fill="url(#conv-bk-skin-grad)" />
          <path
            d="M 228 202 C 244 234, 278 234, 296 198 L 293 218 C 276 240, 248 240, 230 220 Z"
            fill="#8f6753"
            opacity="0.65"
          />
          <path
            d="M 206 105 C 208 62, 326 62, 328 112 C 330 156, 316 194, 282 212 C 262 222, 240 220, 224 206 C 210 192, 206 172, 208 156 C 203 148, 203 136, 207 128 C 203 120, 204 112, 206 105 Z"
            fill="url(#conv-bk-skin-grad)"
            stroke="#8f6753"
            strokeWidth="0.9"
          />
          <path
            d="M 278 78 C 312 82, 326 100, 327 116 C 328 156, 315 192, 282 210 C 296 184, 298 148, 290 118 C 286 102, 282 90, 278 78 Z"
            fill="#966c58"
            opacity="0.32"
          />
          <path
            d="M 304 132 C 320 128, 324 166, 305 174 C 299 176, 296 168, 298 156 Z"
            fill="#c29780"
            stroke="#8f6753"
            strokeWidth="0.9"
          />
          <path d="M 306 142 C 313 142, 314 158, 306 162" fill="none" stroke="#8f6753" strokeWidth="1" />
          <circle
            cx="312"
            cy="172"
            r="3.5"
            fill="none"
            stroke="#00f3ff"
            strokeWidth="1.9"
            filter="url(#conv-bk-cyan-glow)"
          />

          {/* Beard & Mustache */}
          <g fill="#111622" opacity="0.95">
            <path d="M 298 134 L 304 134 C 306 175, 292 214, 254 220 C 232 222, 214 210, 208 190 C 206 182, 208 176, 212 176 C 216 192, 228 204, 244 204 L 244 191 L 226 191 L 226 202 C 254 202, 286 184, 294 150 Z" />
            <path d="M 231 185 L 241 185 L 238 197 L 233 197 Z" />
            <path d="M 212 177 C 218 169, 228 169, 234 173 C 242 169, 258 170, 268 180 C 261 184, 246 178, 234 177 C 224 177, 216 181, 212 177 Z" />
          </g>

          <path d="M 220 182 Q 235 187 254 183" fill="none" stroke="#7a4e40" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M 232 122 L 217 154 C 215 159, 221 163, 230 160 L 236 157"
            fill="url(#conv-bk-skin-grad)"
            stroke="#8f6753"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path d="M 207 118 Q 216 112 226 118" fill="none" stroke="#111622" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 248 119 Q 266 112 286 118" fill="none" stroke="#111622" strokeWidth="3.8" strokeLinecap="round" />

          <path d="M 209 129 Q 217 124 225 129 Q 217 134 209 129 Z" fill="#e8eef5" />
          <circle cx="215" cy="130" r="3.2" fill="#18202c" />
          <path d="M 208 129 Q 217 123 226 129" fill="none" stroke="#111622" strokeWidth="2" strokeLinecap="round" />
          <path d="M 250 129 Q 265 124 280 129 Q 265 134 250 129 Z" fill="#e8eef5" />
          <circle cx="261" cy="130" r="3.8" fill="#18202c" />
          <path d="M 249 129 Q 265 123 281 129" fill="none" stroke="#111622" strokeWidth="2" strokeLinecap="round" />

          <path
            d="M 205 104 C 204 62, 240 42, 282 44 C 318 46, 336 72, 332 114 L 324 146 L 314 134 L 304 134 C 302 104, 286 86, 258 84 C 236 82, 216 88, 205 104 Z"
            fill="url(#conv-bk-hair-grad)"
          />
          <path
            d="M 196 92 C 196 54, 242 32, 292 40 C 322 45, 338 68, 332 94 C 312 72, 276 68, 242 78 C 218 84, 204 90, 196 92 Z"
            fill="#1a2130"
            stroke="#0b0f17"
            strokeWidth="1.1"
          />
          <line
            x1="286"
            y1="88"
            x2="314"
            y2="80"
            stroke="#00f3ff"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#conv-bk-cyan-glow)"
          />
          <line
            x1="290"
            y1="97"
            x2="318"
            y2="89"
            stroke="#ff7b00"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#conv-bk-orange-glow)"
          />
          <line
            x1="293"
            y1="106"
            x2="320"
            y2="98"
            stroke="#ff00aa"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  if (npcId === 'gasse-karton-npc') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="205 290 250 280"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="conv-karton-bg" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#0a1622" />
            <stop offset="100%" stopColor="#020408" />
          </radialGradient>
          <filter id="conv-karton-cyan" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur1" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="conv-karton-eye" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur1" />
            <feGaussianBlur stdDeviation="12" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="205" y="290" width="250" height="280" fill="url(#conv-karton-bg)" />

        {/* Nahaufnahme Karton-Öffnung mit leuchtenden Augen (schaut nach links heraus) */}
        <polygon points="430,220 590,312 590,512 430,420" fill="#03050a" />
        <polygon points="240,330 430,220 430,420 240,530" fill="#020306" />
        <polygon points="240,530 430,420 590,512 400,622" fill="#04070e" />
        <polygon
          points="430,220 590,312 400,422 240,330"
          fill="#101a29"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#conv-karton-cyan)"
        />
        <polygon
          points="400,422 590,312 590,512 400,622"
          fill="#0c1420"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#conv-karton-cyan)"
        />
        <polyline points="325,315 385,350 355,368" fill="none" stroke="#00f3ff" strokeWidth="1.5" opacity="0.75" />
        <polyline points="430,255 495,292 435,327 460,342" fill="none" stroke="#ff007f" strokeWidth="1.8" />

        {/* Glühende Augen in der Dunkelheit */}
        <g filter="url(#conv-karton-eye)">
          <path d="M 326,454 Q 337,449 346,458 Q 336,462 326,454 Z" fill="#00f3ff" transform="translate(-3.3, 7.71)" />
          <circle cx="335" cy="464" r="2.2" fill="#ffffff" />
          <path d="M 358,472 Q 369,467 378,476 Q 368,480 358,472 Z" fill="#00f3ff" />
          <circle cx="368" cy="473" r="2.2" fill="#ffffff" />
        </g>

        <polygon
          points="240,330 400,422 375,355 215,263"
          fill="#132033"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#conv-karton-cyan)"
        />
        <polygon
          points="400,422 400,622 455,645 455,445"
          fill="#0f1928"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#conv-karton-cyan)"
        />
        <polygon
          points="240,330 240,530 185,508 185,308"
          fill="#0a111a"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#conv-karton-cyan)"
        />
        <polygon
          points="240,530 400,622 345,655 185,563"
          fill="#101a29"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#conv-karton-cyan)"
        />
      </svg>
    );
  }

  if (npcId === 'foodtruck-chef') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="462 178 146 178"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="conv-chef-bg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#291020" />
            <stop offset="100%" stopColor="#05080f" />
          </radialGradient>
          <filter id="conv-chef-cyan" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="conv-chef-pink" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="462" y="178" width="146" height="178" fill="url(#conv-chef-bg)" />
        <path
          d="M462,216 H608 M462,256 H608 M462,296 H608 M462,336 H608 M500,178 V356 M535,178 V356 M570,178 V356"
          stroke="#ff1e6e"
          strokeWidth="0.6"
          opacity="0.14"
        />

        {/* Cyber-Koch Nahaufnahme */}
        <path d="M 524 252 L 522 276 L 548 276 L 546 252 Z" fill="#735b50" />
        <path d="M 524 255 Q 535 263 546 255 L 546 263 Q 535 269 524 263 Z" fill="#4f3d35" opacity="0.55" />
        <path d="M 498 272 C 492 242 505 232 535 232 C 565 232 578 242 572 272 Z" fill="#0b1017" />
        <path
          d="M 480 282 C 496 271 516 269 535 269 C 554 269 574 271 590 282 L 584 365 L 486 365 Z"
          fill="#121924"
          stroke="#222f40"
          strokeWidth="2"
        />
        <line x1="535" y1="276" x2="535" y2="365" stroke="#1e2a3a" strokeWidth="2.5" />
        <path d="M 505 268 L 522 284 L 535 276 L 548 284 L 565 268 L 558 258 L 535 270 L 512 258 Z" fill="#16202e" stroke="#2a3a4f" strokeWidth="1.5" />
        <path d="M 507 265 L 522 280 L 548 280 L 563 265" fill="none" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" filter="url(#conv-chef-cyan)" />
        <path d="M 488 288 L 502 325 L 498 365" fill="none" stroke="#ff1e6e" strokeWidth="2.2" strokeLinecap="round" filter="url(#conv-chef-pink)" />
        <path d="M 582 288 L 568 325 L 572 365" fill="none" stroke="#ff1e6e" strokeWidth="2.2" strokeLinecap="round" filter="url(#conv-chef-pink)" />
        <path d="M 482 286 C 466 312 465 338 472 365" fill="none" stroke="#121924" strokeWidth="20" strokeLinecap="round" />
        <path d="M 588 286 C 604 312 605 338 598 365" fill="none" stroke="#121924" strokeWidth="20" strokeLinecap="round" />
        <path d="M 476 296 C 466 322 466 345 478 365" fill="none" stroke="#ff1e6e" strokeWidth="2" strokeLinecap="round" filter="url(#conv-chef-pink)" />
        <path d="M 594 296 C 604 322 604 345 592 365" fill="none" stroke="#ff1e6e" strokeWidth="2" strokeLinecap="round" filter="url(#conv-chef-pink)" />

        {/* Kopf & Visor */}
        <path d="M 505 262 C 496 238 498 192 535 192 C 572 192 574 238 565 262 L 556 254 C 562 234 560 202 535 202 C 510 202 508 234 514 254 Z" fill="#131b26" stroke="#263447" strokeWidth="1.8" />
        <path d="M 513 252 C 508 232 510 202 535 202 C 560 202 562 232 557 252" fill="none" stroke="#ff1e6e" strokeWidth="1.8" opacity="0.85" filter="url(#conv-chef-pink)" />
        <path d="M 513 216 L 514 236 C 515 247 525 256 535 257 C 545 256 555 247 556 236 L 557 216 Z" fill="#967a6c" />
        <path d="M 535 224 L 533 235 L 537 236" fill="none" stroke="#6e564a" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M 526 244 Q 535 242 544 244" fill="none" stroke="#523b31" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 530 248 Q 535 250 540 248" fill="none" stroke="#6e564a" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 511 215 L 559 215 L 556 225 L 538 225 L 535 222 L 532 225 L 514 225 Z" fill="#070d14" stroke="#00f0ff" strokeWidth="1.5" filter="url(#conv-chef-cyan)" />
        <line x1="516" y1="220" x2="531" y2="220" stroke="#00f0ff" strokeWidth="2.2" strokeLinecap="round" filter="url(#conv-chef-cyan)" />
      </svg>
    );
  }

  if (npcId === 'delivery-robot') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="162 215 162 175"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="conv-robot-bg" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#0b2235" />
            <stop offset="100%" stopColor="#040711" />
          </radialGradient>
          <filter id="conv-robot-cyan" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="conv-robot-orange" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="162" y="215" width="162" height="175" fill="url(#conv-robot-bg)" />
        <path d="M248,388 L328,388 L328,300 L248,300 Z" fill="#101827" stroke="#24334d" strokeWidth="1.6" />
        <polygon points="184,366 248,388 248,300 184,282" fill="#1a263a" stroke="#2b3d5c" strokeWidth="1.6" />
        <line x1="248" y1="300" x2="248" y2="388" stroke="#486494" strokeWidth="1.6" />
        <polygon points="248,300 330,300 322,248 262,248" fill="#101624" stroke="#273754" strokeWidth="1.5" />
        <polygon points="184,282 248,300 262,248 202,234" fill="#172033" stroke="#2d3f61" strokeWidth="1.5" />
        <polygon points="202,234 330,234 322,248 262,248" fill="#212e45" stroke="#384e75" strokeWidth="1.5" />
        <polygon points="196,250 248,264 242,292 190,278" fill="#082433" stroke="#23334f" strokeWidth="1.5" />
        <polygon points="204,254 224,260 218,282 198,276" fill="#00f3ff" opacity="0.22" />
        <line x1="198" y1="264" x2="236" y2="274" stroke="#00f3ff" strokeWidth="2.2" filter="url(#conv-robot-cyan)" />
        <polyline points="192,292 222,301 226,336" fill="none" stroke="#00f3ff" strokeWidth="2.8" filter="url(#conv-robot-cyan)" />
        <polyline points="242,354 224,348 218,368" fill="none" stroke="#ff6a00" strokeWidth="2.6" filter="url(#conv-robot-orange)" />
        <line x1="192" y1="364" x2="238" y2="380" stroke="#00f3ff" strokeWidth="2.4" filter="url(#conv-robot-cyan)" />
      </svg>
    );
  }

  // Fallback / taxi-driver portrait (Hover-Cab Fahrer am Bord-Terminal, schaut nach links)
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 156"
      className="w-full h-full block select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="conv-taxi-bg" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#26180a" />
          <stop offset="100%" stopColor="#040711" />
        </radialGradient>
        <filter id="conv-taxi-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="120" height="156" fill="url(#conv-taxi-bg)" />
      <path d="M0,34 H120 M0,68 H120 M0,102 H120 M0,136 H120 M30,0 V156 M60,0 V156 M90,0 V156" stroke="#ff9d00" strokeWidth="0.5" opacity="0.16" />

      {/* Schultern & Fliegerjacke */}
      <path d="M 22 156 C 24 126, 34 114, 62 114 C 90 114, 100 126, 102 156 Z" fill="#131924" stroke="#2c3a4f" strokeWidth="1.5" />
      <path d="M 38 116 L 52 134 L 68 134 L 82 116" fill="none" stroke="#ff9d00" strokeWidth="2" filter="url(#conv-taxi-glow)" />
      <path d="M 46 116 L 46 156 M 74 116 L 74 156" stroke="#00f3ff" strokeWidth="1.2" opacity="0.55" />

      {/* Hals */}
      <rect x="51" y="92" width="18" height="24" fill="#9c8070" />

      {/* Kopf (leicht nach links gedreht) */}
      <path d="M 41 52 C 41 34, 79 34, 79 56 C 79 76, 75 94, 62 99 C 50 100, 41 84, 41 52 Z" fill="#b39482" />
      {/* Kappe / Schirm nach links */}
      <path d="M 38 52 C 38 30, 82 30, 82 52 L 66 50 L 34 56 Z" fill="#0d121c" stroke="#29364a" strokeWidth="1.5" />
      <path d="M 42 46 H 78" stroke="#ff9d00" strokeWidth="2" filter="url(#conv-taxi-glow)" />
      {/* Sonnen-/AR-Visor */}
      <path d="M 39 58 L 68 57 L 68 68 L 41 69 Z" fill="#050b14" stroke="#00f3ff" strokeWidth="1.5" filter="url(#conv-taxi-glow)" />
      <line x1="43" y1="63" x2="62" y2="62" stroke="#00f3ff" strokeWidth="2.2" />
      {/* Headset */}
      <rect x="69" y="54" width="9" height="16" rx="3" fill="#1a2433" stroke="#ff9d00" strokeWidth="1.4" />
      <path d="M 70 67 L 54 83 L 46 83" fill="none" stroke="#8597b0" strokeWidth="1.4" />
      <circle cx="46" cy="83" r="1.8" fill="#ff9d00" />
    </svg>
  );
};

export const ConversationModal: React.FC<ConversationModalProps> = ({
  conversation,
  onContinue,
  onAction,
  onClose,
}) => {
  const accent = ACCENT_STYLES[conversation.accent ?? 'cyan'];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        tronSounds.playTick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#02050d]/82 backdrop-blur-md p-3 sm:p-5 select-none"
      onClick={(e) => {
        e.stopPropagation();
        tronSounds.playTick();
        onClose();
      }}
    >
      <div
        className={`w-full max-w-[660px] rounded-2xl border ${accent.border} bg-[#040914]/95 ${accent.glow} p-3.5 sm:p-4 flex flex-col gap-3`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-cyan-500/25 pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-7 h-7 rounded-lg border ${accent.badgeBg} flex items-center justify-center shrink-0`}>
              <MessageSquare className={`w-3.5 h-3.5 ${accent.badgeText}`} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono-code uppercase tracking-[0.2em] text-slate-400">
                COMM-LINK // NAHAUFNAHME
              </div>
              <div className="text-xs sm:text-sm font-orbitron font-bold text-white truncate">
                Kai &amp; {conversation.npcName}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              tronSounds.playTick();
              onClose();
            }}
            className="p-1.5 rounded-lg border border-slate-700/80 bg-black/50 text-slate-300 hover:border-white hover:text-white transition-colors cursor-pointer"
            title="Gespräch schließen (ESC)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two Side-by-Side Portrait Windows (Kai left, NPC right) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Left Portrait: Kai */}
          <div className="relative rounded-xl border border-cyan-500/45 bg-[#050b16] overflow-hidden shadow-[inset_0_0_24px_rgba(0,242,255,0.1)]">
            <div className="aspect-[4/3] w-full max-h-[195px] mx-auto">
              <KaiPortraitSvg />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#030711] via-[#030711]/85 to-transparent px-2.5 py-1.5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-orbitron font-bold text-white tracking-wider">
                  KAI
                </div>
                <div className="text-[10px] font-mono-code text-emerald-300/90">
                  Protagonist
                </div>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>
          </div>

          {/* Right Portrait: Active NPC */}
          <div className={`relative rounded-xl border ${accent.border} bg-[#050b16] overflow-hidden shadow-[inset_0_0_24px_rgba(255,0,127,0.1)]`}>
            <div className="aspect-[4/3] w-full max-h-[195px] mx-auto">
              <NpcPortraitSvg npcId={conversation.npcId} />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#030711] via-[#030711]/85 to-transparent px-2.5 py-1.5 flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-[11px] font-orbitron font-bold text-white tracking-wider truncate">
                  {conversation.npcName}
                </div>
                <div className={`text-[10px] font-mono-code truncate ${accent.badgeText}`}>
                  {conversation.npcRole}
                </div>
              </div>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#00f3ff] shrink-0" />
            </div>
          </div>
        </div>

        {/* Bottom Dialogue Box */}
        <div className="rounded-xl border border-cyan-500/35 bg-[#060d1c]/95 p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-orbitron font-bold tracking-wider ${accent.badgeBg} ${accent.badgeText}`}
            >
              <Sparkles className="w-3 h-3" />
              <span>{conversation.speaker}</span>
            </span>
          </div>

          <p className="text-xs sm:text-sm font-mono-code text-slate-100 leading-relaxed min-h-[3.5rem]">
            {conversation.text}
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-slate-800/80">
            {conversation.actionLabel && onAction && (
              <button
                type="button"
                onClick={() => {
                  tronSounds.playHologramBoot();
                  onAction();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/75 bg-amber-950/70 hover:bg-amber-900/85 hover:border-white text-amber-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer"
              >
                <span>{conversation.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {conversation.canContinue && onContinue && (
              <button
                type="button"
                onClick={() => {
                  onContinue();
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer ${accent.button}`}
              >
                <span>Weiter reden</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                tronSounds.playTick();
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-black/50 hover:border-cyan-400/70 hover:text-white text-slate-300 text-xs font-mono-code transition-colors cursor-pointer"
            >
              Beenden
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
