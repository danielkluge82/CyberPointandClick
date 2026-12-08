import React, { useEffect } from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { tronSounds } from '../utils/soundEffects';

interface ShopNoteModalProps {
  onClose: () => void;
}

export const ShopNoteModal: React.FC<ShopNoteModalProps> = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        tronSounds.playTick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col bg-[#03060e]/95 backdrop-blur-sm p-3 sm:p-4 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-2.5 mb-2 border-b border-cyan-500/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg border border-amber-400/60 bg-amber-950/40 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-orbitron font-bold text-white tracking-wider truncate">
              NOTIZ AM SCHAUFENSTER // ELEKTRO-LADEN
            </h2>
            <p className="text-[11px] font-mono-code text-cyan-300/80 truncate">
              Nahaufnahme · Gelber Zettel an der Schaufensterscheibe
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            tronSounds.playTick();
            onClose();
          }}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-cyan-950/70 hover:bg-cyan-900/80 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shrink-0 shadow-[0_0_12px_rgba(0,242,255,0.25)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Zurück</span>
        </button>
      </div>

      {/* SVG Close-up of the Note taped to the Shop Window */}
      <div className="relative flex-1 min-h-0 rounded-xl border border-cyan-500/35 bg-[#040912] overflow-hidden flex items-center justify-center shadow-[inset_0_0_30px_rgba(0,242,255,0.08)]">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 580" className="w-full h-full block">
          <defs>
            <linearGradient id="note-glass-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#05101d" />
              <stop offset="50%" stopColor="#081a2b" />
              <stop offset="100%" stopColor="#040b14" />
            </linearGradient>
            <linearGradient id="note-paper-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe95a" />
              <stop offset="60%" stopColor="#ffd43b" />
              <stop offset="100%" stopColor="#f5b800" />
            </linearGradient>
            <linearGradient id="note-tape-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#8cffff" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#00f2ff" stopOpacity="0.48" />
            </linearGradient>
            <filter id="note-glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="note-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="8" dy="14" stdDeviation="12" floodColor="#000000" floodOpacity="0.72" />
            </filter>
          </defs>

          {/* Dunkle Schaufensterscheibe im Hintergrund */}
          <rect width="900" height="580" fill="url(#note-glass-bg)" />

          {/* Schemenhafte CRT-Displays & Schaltkreise hinter der Scheibe */}
          <g opacity="0.22" stroke="#00f2ff" fill="none" strokeWidth="2">
            <rect x="65" y="75" width="190" height="140" rx="10" fill="#082032" />
            <rect x="82" y="92" width="156" height="90" rx="4" />
            <polyline points="94,148 122,126 146,154 176,112 214,136" stroke="#00f2ff" strokeWidth="2.5" />
            <rect x="655" y="340" width="185" height="150" rx="10" fill="#082032" />
            <line x1="680" y1="380" x2="815" y2="380" strokeDasharray="8 6" />
            <line x1="680" y1="410" x2="785" y2="410" strokeDasharray="12 6" />
            <circle cx="135" cy="435" r="46" stroke="#ff0077" />
            <circle cx="135" cy="435" r="22" stroke="#00f2ff" />
          </g>

          {/* Diagonale Glas-Spiegelungen auf dem Schaufenster */}
          <g opacity="0.1" fill="#8cffff">
            <polygon points="120,0 205,0 45,580 -40,580" />
            <polygon points="235,0 272,0 112,580 75,580" />
            <polygon points="690,0 770,0 610,580 530,580" />
          </g>

          {/* Schaufenster-Neonrahmen */}
          <rect
            x="24"
            y="24"
            width="852"
            height="532"
            rx="14"
            fill="none"
            stroke="#00f2ff"
            strokeWidth="2.5"
            opacity="0.55"
            filter="url(#note-glow-cyan)"
          />

          {/* GELBE NOTIZ (leicht schräg an die Scheibe geklebt) */}
          <g transform="translate(450, 292) rotate(-2.2)" filter="url(#note-shadow)">
            {/* Papier-Körper mit umgeknickter Ecke unten rechts */}
            <polygon
              points="-225,-215 225,-215 225,170 175,215 -225,215"
              fill="url(#note-paper-grad)"
              stroke="#b88200"
              strokeWidth="2.5"
            />
            {/* Umgeknickte Ecke */}
            <polygon points="175,215 175,170 225,170" fill="#d99b00" stroke="#a37000" strokeWidth="1.5" />

            {/* Feine Notizblock-Linien */}
            <g stroke="#d49b00" strokeWidth="1.2" opacity="0.45">
              <line x1="-195" y1="-125" x2="195" y2="-125" />
              <line x1="-195" y1="-72" x2="195" y2="-72" />
              <line x1="-195" y1="-26" x2="195" y2="-26" />
              <line x1="-195" y1="20" x2="195" y2="20" />
              <line x1="-195" y1="66" x2="195" y2="66" />
              <line x1="-195" y1="112" x2="195" y2="112" />
            </g>

            {/* Cyankrepp-Streifen oben links & oben rechts */}
            <rect
              x="-190"
              y="-232"
              width="95"
              height="28"
              rx="2"
              transform="rotate(-11 -142 -218)"
              fill="url(#note-tape-grad)"
              stroke="#00f2ff"
              strokeWidth="1.5"
            />
            <rect
              x="95"
              y="-232"
              width="95"
              height="28"
              rx="2"
              transform="rotate(9 142 -218)"
              fill="url(#note-tape-grad)"
              stroke="#00f2ff"
              strokeWidth="1.5"
            />

            {/* Stempel-Balken oben */}
            <rect x="-195" y="-185" width="390" height="40" rx="5" fill="#181204" />
            <text
              x="0"
              y="-159"
              textAnchor="middle"
              fontFamily="'Courier New', Courier, monospace"
              fontWeight="bold"
              fontSize="20"
              fill="#ffd43b"
              letterSpacing="2.5"
            >
              KEYCARD GEFUNDEN!
            </text>

            {/* Handschrift-artiger Hinweis-Text */}
            <g
              fontFamily="'Courier New', Courier, monospace"
              fontWeight="bold"
              fill="#1b1404"
              textAnchor="middle"
            >
              <text x="0" y="-92" fontSize="22">
                Habe eine Grid-Keycard vor
              </text>
              <text x="0" y="-46" fontSize="22">
                dem Laden gefunden und beim
              </text>
              <text x="0" y="0" fontSize="24" fill="#a8004f">
                NACHT-KIOSK abgegeben.
              </text>
              <text x="0" y="46" fontSize="21">
                Wer sich dort ausweisen kann,
              </text>
              <text x="0" y="92" fontSize="21">
                kann sie einfach abholen!
              </text>
            </g>

            {/* Kleiner Kiosk-Abholcode Box unten */}
            <g transform="translate(0, 152)">
              <rect
                x="-145"
                y="-26"
                width="290"
                height="48"
                rx="6"
                fill="#111622"
                stroke="#ff0077"
                strokeWidth="2.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fontFamily="'Courier New', Courier, monospace"
                fontWeight="bold"
                fontSize="20"
                fill="#00f2ff"
                letterSpacing="1.5"
              >
                KIOSK-PIN: 7742
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Bottom Caption */}
      <div className="mt-2.5 flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg border border-cyan-500/25 bg-[#060c19]/90">
        <span className="text-xs font-mono-code text-amber-200">
          „Keycard gefunden – wurde im Nacht-Kiosk abgegeben. Abhol-PIN: 7742.“
        </span>
        <span className="text-[10px] font-mono-code text-slate-400 hidden sm:inline shrink-0">
          ESC oder „Zurück“ zum Schließen
        </span>
      </div>
    </div>
  );
};
