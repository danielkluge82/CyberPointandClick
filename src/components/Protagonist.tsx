import React, { forwardRef } from 'react';

export type ProtagonistFishingPhase = 'idle' | 'casting' | 'waiting' | 'reeling';
export type ProtagonistFishingTool = 'none' | 'rod' | 'handline';

export interface ProtagonistProps {
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  fishingPhase?: ProtagonistFishingPhase;
  fishingTool?: ProtagonistFishingTool;
}

/**
 * Protagonist SVG component based on user's figur_ce26e440.svg.
 *
 * Original orientation:
 * - Body / Stance faces South-East (SE / down-right) in scaleX(1), or South-West (SW / down-left) in scaleX(-1).
 * - Head / Gaze naturally looks South-West (SW) when standing in SE stance (and SE when mirrored with scaleX(-1)).
 * - When .walking or .look-forward is active, #head turns forward to look in the movement/body direction.
 * - Articulated hip + knee joints (#leg-left/#shin-left, #leg-right/#shin-right) bend anatomically backward
 *   relative to the SE-facing stance. Right arm (#arm-front) extends forward when fishing at the quay wall.
 */
export const Protagonist = forwardRef<SVGSVGElement, ProtagonistProps>(
  (
    { id = 'protagonist', className = '', style, fishingPhase = 'idle', fishingTool = 'none' },
    ref
  ) => {
    const isFishingActive = fishingPhase !== 'idle';
    const fishingClass =
      fishingPhase === 'waiting'
        ? 'fishing fishing-waiting'
        : fishingPhase === 'reeling'
        ? 'fishing fishing-reeling'
        : fishingPhase === 'casting'
        ? 'fishing'
        : '';

    return (
      <svg
        ref={ref}
        id={id}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 640"
        className={`w-full h-full overflow-visible ${fishingClass} ${className}`.trim()}
        style={{
          transformOrigin: 'center center',
          ...style,
        }}
      >
        <style>{`
          /* Kopf-Ausrichtung: Beim Laufen (.walking), Vorwärtsblick (.look-forward) oder Angeln (.fishing) schaut der Kopf in Körperrichtung */
          #${id} #head {
            transition: transform 0.16s ease-out;
          }
          #${id}.walking #head,
          #${id}.look-forward #head,
          #${id}.fishing #head {
            transform: scaleX(-1);
          }

          /* Rechter Arm (#arm-front): streckt sich beim Magnetangeln sanft nach vorn über das Geländer */
          #${id} #arm-front {
            transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
          }
          #${id}.fishing #arm-front {
            transform: rotate(-76deg);
          }
          #${id}.fishing.fishing-waiting #arm-front {
            animation: protagonist-arm-wait 2.1s ease-in-out infinite;
          }
          #${id}.fishing.fishing-reeling #arm-front {
            transform: rotate(-88deg);
          }

          @keyframes protagonist-arm-wait {
            0%, 100% { transform: rotate(-76deg); }
            50% { transform: rotate(-72.5deg); }
          }

          /* Aktiviert sich NUR, wenn <svg class="walking"> gesetzt ist */
          #${id}.walking #leg-left {
            animation: protagonist-hip-left-se 0.68s linear infinite;
          }
          #${id}.walking #shin-left {
            animation: protagonist-knee-left-se 0.68s linear infinite;
          }
          #${id}.walking #leg-right {
            animation: protagonist-hip-right-se 0.68s linear infinite;
          }
          #${id}.walking #shin-right {
            animation: protagonist-knee-right-se 0.68s linear infinite;
          }
          #${id}.walking #upper-body {
            animation: protagonist-body-bob 0.68s ease-in-out infinite;
          }
          #${id}.walking #shadow {
            animation: protagonist-shadow-pulse 0.68s ease-in-out infinite;
          }

          /*
           * Körperrichtung = Süd-Ost (+X / rechts-unten):
           * Hüfte: negative Grad (-deg) = Bein schwingt nach VORNE (Süd-Ost / +X)
           *        positive Grad (+deg) = Bein stößt nach HINTEN (Nord-West / -X)
           * Knie:  positive Grad (+deg) = Unterschenkel beugt anatomisch nach HINTEN (-X)
           */

          /* Linkes (hinteres/näheres) Bein: 0% Abstoß hinten -> 25% Kniebeuge nach vorn -> 50% Aufsetzen vorn -> 75% Standphase */
          @keyframes protagonist-hip-left-se {
            0%   { transform: rotate(12deg); }
            25%  { transform: rotate(-10deg); }
            50%  { transform: rotate(-22deg); }
            75%  { transform: rotate(-3deg); }
            100% { transform: rotate(12deg); }
          }

          @keyframes protagonist-knee-left-se {
            0%   { transform: rotate(16deg); }
            25%  { transform: rotate(40deg); }
            50%  { transform: rotate(3deg); }
            75%  { transform: rotate(0deg); }
            100% { transform: rotate(16deg); }
          }

          /* Rechtes (vorderes/entfernteres) Bein: exakt um 50% phasenverschoben */
          @keyframes protagonist-hip-right-se {
            0%   { transform: rotate(-15deg); }
            25%  { transform: rotate(3deg); }
            50%  { transform: rotate(19deg); }
            75%  { transform: rotate(-4deg); }
            100% { transform: rotate(-15deg); }
          }

          @keyframes protagonist-knee-right-se {
            0%   { transform: rotate(3deg); }
            25%  { transform: rotate(0deg); }
            50%  { transform: rotate(16deg); }
            75%  { transform: rotate(40deg); }
            100% { transform: rotate(3deg); }
          }

          /* Leichtes Heben/Senken des Oberkörpers pro Schritt */
          @keyframes protagonist-body-bob {
            0%   { transform: translateY(1px); }
            25%  { transform: translateY(-4px); }
            50%  { transform: translateY(1px); }
            75%  { transform: translateY(-4px); }
            100% { transform: translateY(1px); }
          }

          @keyframes protagonist-shadow-pulse {
            0%   { transform: scaleX(1.04); opacity: 0.85; }
            25%  { transform: scaleX(0.94); opacity: 0.72; }
            50%  { transform: scaleX(1.04); opacity: 0.85; }
            75%  { transform: scaleX(0.94); opacity: 0.72; }
            100% { transform: scaleX(1.04); opacity: 0.85; }
          }
        `}</style>

        {/* ================= BODENSCHATTEN ================= */}
        <g id="shadow" style={{ transformOrigin: '164px 602px' }}>
          <ellipse cx="164" cy="602" rx="68" ry="15" fill="#04070d" opacity="0.85" />
        </g>

        {/* ================= HINTERER ARM (BLEIBT STILL) ================= */}
        <g id="arm-back" style={{ transformOrigin: '180px 172px' }}>
          <path d="M 186 166 C 202 205, 206 245, 198 292 L 184 290 C 188 248, 184 212, 172 182 Z" fill="#121824" />
          <path d="M 198 292 C 202 306, 198 318, 190 320 C 184 318, 182 304, 184 290 Z" fill="#7d6e66" />
        </g>

        {/* ================= UNTERKÖRPER MIT KNIEGELENKEN ================= */}
        <g id="lower-body">
          {/* Anatomisch linkes Bein (im Bild rechts, hintere Ebene) */}
          <g id="leg-right" style={{ transformOrigin: '176px 326px' }}>
            <path
              d="M 160 322 C 167 375, 173 415, 177 446 C 179 458, 204 456, 204 442 C 202 410, 199 385, 198 378 C 200 350, 196 330, 188 320 Z"
              fill="#192233"
            />
            <path
              d="M 180 320 C 188 345, 190 375, 188 402 C 191 418, 193 434, 193 453 C 200 453, 204 448, 204 442 C 202 410, 199 385, 198 378 C 200 350, 196 330, 188 320 Z"
              fill="#2b3d59"
            />
            <path
              d="M 188 330 C 192 365, 194 405, 195 446"
              fill="none"
              stroke="#1fa2c4"
              strokeWidth="2"
            />

            <g id="shin-right" style={{ transformOrigin: '190px 444px' }}>
              <path
                d="M 177 444 C 177 432, 203 432, 203 444 C 206 485, 207 525, 206 572 L 180 572 C 178 525, 177 485, 177 444 Z"
                fill="#192233"
              />
              <path
                d="M 191 434 C 198 434, 203 438, 203 444 C 206 485, 207 525, 206 572 L 194 572 C 195 525, 194 485, 191 434 Z"
                fill="#2b3d59"
              />
              <path
                d="M 195 444 C 196 485, 196 525, 196 566"
                fill="none"
                stroke="#1fa2c4"
                strokeWidth="2"
              />
              <g id="boot-right">
                <path d="M 180 572 L 206 572 L 216 592 L 184 594 L 178 584 Z" fill="#121824" />
                <path d="M 194 572 L 206 572 L 216 592 L 200 593 Z" fill="#2b3d59" />
                <path d="M 180 589 L 216 589 L 216 592 L 184 594 Z" fill="#1fa2c4" />
              </g>
            </g>
          </g>

          {/* Anatomisch rechtes Bein (im Bild links, vordere Ebene -> liegt über dem linken Bein) */}
          <g id="leg-left" style={{ transformOrigin: '140px 326px' }}>
            <path
              d="M 126 322 C 122 375, 120 420, 120 458 C 120 468, 148 468, 148 456 C 150 420, 152 380, 156 325 Z"
              fill="#141b29"
            />
            <path
              d="M 136 322 C 134 375, 134 420, 134 464 C 142 466, 148 462, 148 456 C 150 420, 152 380, 156 325 Z"
              fill="#222f45"
            />

            <g id="shin-left" style={{ transformOrigin: '134px 456px' }}>
              <path
                d="M 120 456 C 120 444, 148 444, 148 456 C 148 495, 146 540, 146 584 L 118 584 C 118 535, 120 495, 120 456 Z"
                fill="#141b29"
              />
              <path
                d="M 134 446 C 142 446, 148 450, 148 456 C 148 495, 146 540, 146 584 L 134 584 C 134 540, 134 495, 134 446 Z"
                fill="#222f45"
              />
              <g id="boot-left">
                <path d="M 118 584 L 146 584 L 154 606 L 122 608 L 116 598 Z" fill="#0e131d" />
                <path d="M 132 584 L 146 584 L 154 606 L 138 607 Z" fill="#1e293d" />
                <path d="M 118 603 L 154 603 L 154 607 L 122 608 Z" fill="#1fa2c4" />
              </g>
            </g>
          </g>
        </g>

        {/* ================= OBERKÖRPER ================= */}
        <g id="upper-body" style={{ transformOrigin: '160px 320px' }}>
          <g id="torso">
            <path d="M 178 154 L 132 158 L 126 324 L 188 324 Z" fill="#0d121c" />
            <path d="M 144 175 L 142 320" stroke="#1fa2c4" strokeWidth="1.8" />
            <path d="M 192 164 C 184 150, 172 144, 158 144 L 146 148 L 152 235 L 156 326 L 190 326 C 192 265, 196 210, 192 164 Z" fill="#1a2436" />
            <path d="M 186 158 C 178 148, 168 144, 158 144 L 146 148 L 152 235 L 156 326 L 162 326 L 158 235 L 154 154 C 166 152, 178 154, 186 158 Z" fill="#2f4261" />
          </g>

          <g id="neck-collar">
            <path d="M 170 116 L 146 118 C 142 134, 138 148, 134 160 L 172 156 C 170 142, 170 128, 170 116 Z" fill="#8f7e75" />
            <path d="M 156 117 L 146 118 C 142 134, 138 148, 134 160 L 154 158 C 154 144, 155 130, 156 117 Z" fill="#b8a69c" />
            <path d="M 178 152 L 172 132 L 156 146 L 162 160 Z" fill="#24324a" />
            <path d="M 132 158 L 136 136 L 146 148 L 142 162 Z" fill="#2f4261" />
          </g>

          <g id="head" style={{ transformOrigin: '154px 125px' }}>
            <path d="M 172 74 C 172 54, 134 54, 132 76 C 130 94, 132 112, 140 124 C 146 132, 158 132, 166 124 C 172 114, 174 94, 172 74 Z" fill="#8f7e75" />
            <path d="M 152 62 C 138 62, 133 68, 132 76 C 130 94, 132 112, 140 124 C 144 129, 150 131, 154 130 C 148 118, 146 102, 150 86 C 152 76, 154 68, 152 62 Z" fill="#b8a69c" />

            <g id="hair">
              <path d="M 174 80 C 178 62, 170 46, 152 44 C 138 44, 130 52, 132 66 C 142 62, 158 62, 168 72 L 170 86 Z" fill="#14171f" />
              <path d="M 162 54 C 158 42, 142 40, 134 50 C 140 54, 152 56, 162 54 Z" fill="#29b854" />
            </g>

            <g id="cyborg-eye">
              <path d="M 148 80 L 130 79 L 129 89 L 147 90 Z" fill="#12161f" />
              <circle cx="137" cy="84.5" r="3.2" fill="#39ff14" />
              <circle cx="136" cy="84" r="1.1" fill="#ffffff" />
            </g>
          </g>

          <g id="arm-front" style={{ transformOrigin: '138px 165px' }}>
            <path d="M 142 158 C 122 164, 108 195, 106 235 C 106 265, 114 290, 122 312 L 138 310 C 132 285, 128 260, 130 235 C 134 210, 142 190, 146 172 Z" fill="#1e293d" />
            <path d="M 136 160 C 120 168, 108 195, 106 235 C 106 265, 114 290, 122 312 L 128 311 C 120 288, 114 265, 114 235 C 116 198, 126 174, 136 160 Z" fill="#364c70" />
            <path d="M 128 172 C 116 198, 112 245, 124 308" fill="none" stroke="#1fa2c4" strokeWidth="1.6" />

            {/* Gehaltene Cyber-Magnetangel / Kevlar-Spule beim Angeln */}
            {isFishingActive && fishingTool === 'rod' && (
              <g id="protagonist-magnet-rod" strokeLinecap="round" strokeLinejoin="round">
                {/* Teleskop-Carbon-Stock durch die rechte Hand nach vorn-oben */}
                <line x1="116" y1="312" x2="276" y2="468" stroke="#0c1724" strokeWidth="9" />
                <line x1="116" y1="312" x2="276" y2="468" stroke="#1fa2c4" strokeWidth="3.2" />
                <line x1="146" y1="341" x2="276" y2="468" stroke="#7dd3fc" strokeWidth="1.4" />
                {/* Griffstück & Rollenhalter */}
                <line x1="118" y1="314" x2="146" y2="341" stroke="#ff6b00" strokeWidth="6.5" />
                <circle cx="152" cy="347" r="7" fill="#091523" stroke="#00f0ff" strokeWidth="2.2" />
                {/* Spitzenring der Angel */}
                <circle cx="276" cy="468" r="4.5" fill="#00f0ff" stroke="#ffffff" strokeWidth="1.5" />
              </g>
            )}

            {isFishingActive && fishingTool === 'handline' && (
              <g id="protagonist-handline-spool" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="132" cy="332" r="9.5" fill="#081421" stroke="#00f0ff" strokeWidth="2.5" />
                <circle cx="132" cy="332" r="4.5" fill="none" stroke="#ff6b00" strokeWidth="2" />
              </g>
            )}

            <g id="hand-front">
              <path d="M 138 310 L 122 312 C 118 326, 122 338, 130 342 C 138 340, 142 328, 138 310 Z" fill="#8f7e75" />
              <path d="M 129 311 L 122 312 C 118 326, 122 338, 129 342 Z" fill="#b8a69c" />
            </g>
          </g>
        </g>
      </svg>
    );
  }
);

Protagonist.displayName = 'Protagonist';
