import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Navigation } from 'lucide-react';
import { tronSounds } from '../utils/soundEffects';

export type CityDistrictId =
  | 'hafen'
  | 'konzern'
  | 'downtown'
  | 'unterstadt'
  | 'tech-sektor'
  | 'muellhalde';

interface DistrictInfo {
  id: CityDistrictId;
  name: string;
  subtitle: string;
  isCurrent?: boolean;
}

const DISTRICT_INFO: Record<CityDistrictId, DistrictInfo> = {
  downtown: {
    id: 'downtown',
    name: 'DOWNTOWN',
    subtitle: 'Aktueller Standort · Sektor 7 (Cyber-Café, Nacht-Kiosk & Parkdeck).',
    isCurrent: true,
  },
  hafen: {
    id: 'hafen',
    name: 'HAFEN',
    subtitle: 'Fracht-Docks & Container-Terminals im Nordwesten. (Per Taxi erreichbar, sobald freigeschaltet)',
  },
  konzern: {
    id: 'konzern',
    name: 'KONZERN-VIERTEL',
    subtitle: 'Hochsicherheits-Zitadelle & Megatower im Nordosten.',
  },
  unterstadt: {
    id: 'unterstadt',
    name: 'UNTERSTADT',
    subtitle: 'Verwinkelte Hinterhöfe & Schattenmarkt im Südwesten.',
  },
  'tech-sektor': {
    id: 'tech-sektor',
    name: 'TECH-SEKTOR',
    subtitle: 'Energie-Kuppeln, Relais-Stationen & Forschungslabore im Südosten.',
  },
  muellhalde: {
    id: 'muellhalde',
    name: 'MÜLLHALDE',
    subtitle: 'Abgegrenztes Schrott-Areal außerhalb des Haupt-Rasters.',
  },
};

interface CityMapModalProps {
  mode?: 'view' | 'taxi';
  onSelectDistrict?: (districtId: CityDistrictId, districtName: string) => void;
  onClose: () => void;
}

export const CityMapModal: React.FC<CityMapModalProps> = ({
  mode = 'view',
  onSelectDistrict,
  onClose,
}) => {
  const [selectedDistrict, setSelectedDistrict] = useState<CityDistrictId>('downtown');
  const [hoveredDistrict, setHoveredDistrict] = useState<CityDistrictId | null>(null);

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

  const activeInfo = DISTRICT_INFO[hoveredDistrict ?? selectedDistrict];

  const handleDistrictClick = (id: CityDistrictId) => {
    tronSounds.playTick(id === 'downtown' ? 780 : 640);
    setSelectedDistrict(id);
    if (onSelectDistrict) {
      onSelectDistrict(id, DISTRICT_INFO[id].name);
    }
  };

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col bg-[#03060e]/95 backdrop-blur-sm p-3 sm:p-4 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Map Header with Zurück Button */}
      <div className="flex items-center justify-between gap-3 pb-2.5 mb-2 border-b border-cyan-500/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg border border-cyan-400/50 bg-cyan-950/50 flex items-center justify-center shrink-0">
            <Navigation className="w-4 h-4 text-cyan-300" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-orbitron font-bold text-white tracking-wider truncate">
              {mode === 'taxi'
                ? 'CYBER-TAXI NAVIGATION // ZIEL WÄHLEN'
                : 'SEKTOR-STADTKARTE // TAXISTAND-TERMINAL'}
            </h2>
            <p className="text-[11px] font-mono-code text-cyan-300/80 truncate">
              {mode === 'taxi'
                ? 'Im Taxi · Klicke auf einen Bezirk auf der Karte als Reiseziel'
                : 'Bezirke inspizieren · Standort: Downtown (Sektor 7)'}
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
          <span>{mode === 'taxi' ? 'Aussteigen' : 'Zurück'}</span>
        </button>
      </div>

      {/* Main SVG Map Container */}
      <div className="relative flex-1 min-h-0 rounded-xl border border-cyan-500/35 bg-[#05070c] overflow-hidden flex items-center justify-center shadow-[inset_0_0_30px_rgba(0,242,255,0.08)]">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 680" className="w-full h-full">
          <defs>
            {/* Wiederverwendbarer Hochhaus-Block */}
            <g id="map-tower-block">
              <polygon points="0,20 35,40 35,100 0,80" fill="#09101d" stroke="#00f3ff" strokeWidth="1.5" />
              <polygon points="35,40 70,20 70,80 35,100" fill="#060b14" stroke="#00f3ff" strokeWidth="1.5" />
              <polygon points="0,20 35,0 70,20 35,40" fill="#0e1b30" stroke="#00f3ff" strokeWidth="1.5" />
            </g>

            {/* Wiederverwendbarer Container (Magenta) */}
            <g id="map-cargo-box">
              <polygon points="0,10 20,20 20,35 0,25" fill="#1a0612" stroke="#ff007f" strokeWidth="1.2" />
              <polygon points="20,20 45,8 45,23 20,35" fill="#12040c" stroke="#ff007f" strokeWidth="1.2" />
              <polygon points="0,10 25,-2 45,8 20,20" fill="#26091a" stroke="#ff007f" strokeWidth="1.2" />
            </g>

            {/* Wiederverwendbarer Schrotthaufen für die Müllhalde */}
            <g id="map-scrap-pile">
              <polygon points="0,25 22,5 48,18 65,30 30,40" fill="#120814" stroke="#ff007f" strokeWidth="1.3" />
              <polygon points="15,28 35,12 52,25 30,40" fill="#0a040b" stroke="#00f3ff" strokeWidth="1" />
              <line x1="22" y1="5" x2="32" y2="-8" stroke="#ff007f" strokeWidth="1.5" />
            </g>

            <style>{`
              .map-bg { fill: #05070c; }
              .map-grid-line { stroke: #0c2233; stroke-width: 1; }
              .map-road { stroke: #00f3ff; stroke-width: 2; fill: none; opacity: 0.7; }
              .map-district { cursor: pointer; transition: opacity 0.2s, filter 0.2s; }
              .map-district:hover { filter: drop-shadow(0 0 6px #00f3ff); opacity: 0.95; }
              .map-district-magenta:hover { filter: drop-shadow(0 0 6px #ff007f); }
              .map-label {
                font-family: 'Courier New', monospace;
                font-weight: bold;
                font-size: 15px;
                fill: #ffffff;
                letter-spacing: 1.5px;
                pointer-events: none;
              }
              .map-label-bg { fill: #05070c; stroke: #00f3ff; stroke-width: 1; opacity: 0.85; }
              .map-label-bg-magenta { fill: #05070c; stroke: #ff007f; stroke-width: 1; opacity: 0.85; }
            `}</style>
          </defs>

          {/* Hintergrund */}
          <rect width="1000" height="680" className="map-bg" />

          {/* Isometrisches Basis-Raster */}
          <g id="map-base-grid">
            <path d="M100,325 L500,125 L900,325 L500,525 Z" fill="none" stroke="#00f3ff" strokeWidth="1" opacity="0.25" />
            <line x1="300" y1="225" x2="700" y2="425" className="map-grid-line" />
            <line x1="200" y1="275" x2="600" y2="475" className="map-grid-line" />
            <line x1="400" y1="175" x2="800" y2="375" className="map-grid-line" />
            <line x1="300" y1="425" x2="700" y2="225" className="map-grid-line" />
            <line x1="200" y1="375" x2="600" y2="175" className="map-grid-line" />
            <line x1="400" y1="475" x2="800" y2="275" className="map-grid-line" />
          </g>

          {/* Hauptverbindungsstraßen */}
          <g id="map-roads">
            <polyline points="220,190 480,320 760,180" className="map-road" />
            <polyline points="480,320 480,480 280,430" className="map-road" />
            <polyline points="480,320 740,420" className="map-road" />
            {/* Zufahrt zur Müllhalde */}
            <polyline points="480,480 480,550" className="map-road" strokeDasharray="5,4" />
          </g>

          {/* 1. STADTGEBIET: HAFEN (Oben Links) */}
          <g
            id="hotspot-hafen"
            className="map-district map-district-magenta"
            onMouseEnter={() => setHoveredDistrict('hafen')}
            onMouseLeave={() => setHoveredDistrict(null)}
            onClick={() => handleDistrictClick('hafen')}
          >
            <polygon points="120,180 240,120 340,170 220,230" fill="#090d16" stroke="#00f3ff" strokeWidth="1.5" />
            <use href="#map-cargo-box" x="180" y="155" />
            <use href="#map-cargo-box" x="210" y="170" />
            <use href="#map-cargo-box" x="195" y="140" />
            <polyline points="250,165 250,95 300,120" fill="none" stroke="#ff007f" strokeWidth="2" />
            <line x1="285" y1="112" x2="285" y2="145" stroke="#ff007f" strokeWidth="1" strokeDasharray="3,2" />
            <rect x="175" y="70" width="90" height="24" rx="3" className="map-label-bg-magenta" />
            <text x="220" y="87" textAnchor="middle" className="map-label">HAFEN</text>
          </g>

          {/* 2. STADTGEBIET: KONZERN-VIERTEL (Oben Rechts) */}
          <g
            id="hotspot-konzern"
            className="map-district"
            onMouseEnter={() => setHoveredDistrict('konzern')}
            onMouseLeave={() => setHoveredDistrict(null)}
            onClick={() => handleDistrictClick('konzern')}
          >
            <use href="#map-tower-block" x="640" y="90" transform="scale(1.1)" />
            <use href="#map-tower-block" x="720" y="110" transform="scale(1.1)" />
            <g transform="translate(675, 50)">
              <polygon points="0,25 45,50 45,160 0,135" fill="#09101d" stroke="#00f3ff" strokeWidth="2" />
              <polygon points="45,50 90,25 90,135 45,160" fill="#060b14" stroke="#00f3ff" strokeWidth="2" />
              <polygon points="0,25 45,0 90,25 45,50" fill="#162847" stroke="#ff007f" strokeWidth="2" />
              <line x1="45" y1="25" x2="45" y2="-20" stroke="#ff007f" strokeWidth="2" />
            </g>
            <rect x="630" y="235" width="180" height="24" rx="3" className="map-label-bg" />
            <text x="720" y="252" textAnchor="middle" className="map-label">KONZERN-VIERTEL</text>
          </g>

          {/* 3. STADTGEBIET: DOWNTOWN (Zentrum) */}
          <g
            id="hotspot-downtown"
            className="map-district"
            onMouseEnter={() => setHoveredDistrict('downtown')}
            onMouseLeave={() => setHoveredDistrict(null)}
            onClick={() => handleDistrictClick('downtown')}
          >
            <use href="#map-tower-block" x="420" y="185" />
            <use href="#map-tower-block" x="495" y="205" />
            <g transform="translate(385, 240)">
              <path d="M0,30 A35,18 0 0,0 70,30 L70,75 A35,18 0 0,1 0,75 Z" fill="#0a1526" stroke="#00f3ff" strokeWidth="2" />
              <ellipse cx="35" cy="30" rx="35" ry="18" fill="#0e1f38" stroke="#00f3ff" strokeWidth="2" />
              <rect x="12" y="12" width="46" height="14" rx="2" fill="#1f0614" stroke="#ff007f" strokeWidth="1.5" />
              <text x="35" y="22" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#00f3ff" fontWeight="bold">CAFE</text>
            </g>
            <rect x="395" y="340" width="120" height="24" rx="3" className="map-label-bg" />
            <text x="455" y="357" textAnchor="middle" className="map-label">DOWNTOWN</text>
          </g>

          {/* 4. STADTGEBIET: UNTERSTADT (Unten Links) */}
          <g
            id="hotspot-unterstadt"
            className="map-district map-district-magenta"
            onMouseEnter={() => setHoveredDistrict('unterstadt')}
            onMouseLeave={() => setHoveredDistrict(null)}
            onClick={() => handleDistrictClick('unterstadt')}
          >
            <polygon points="160,380 230,345 300,380 230,415" fill="#120714" stroke="#ff007f" strokeWidth="1.5" />
            <polygon points="160,380 230,415 230,450 160,415" fill="#0c050e" stroke="#ff007f" strokeWidth="1.5" />
            <polygon points="230,415 300,380 300,415 230,450" fill="#080309" stroke="#ff007f" strokeWidth="1.5" />
            <use href="#map-cargo-box" x="240" y="340" />
            <use href="#map-cargo-box" x="190" y="365" />
            <rect x="165" y="465" width="135" height="24" rx="3" className="map-label-bg-magenta" />
            <text x="232" y="482" textAnchor="middle" className="map-label">UNTERSTADT</text>
          </g>

          {/* 5. STADTGEBIET: TECH-SEKTOR (Unten Rechts) */}
          <g
            id="hotspot-tech-sektor"
            className="map-district"
            onMouseEnter={() => setHoveredDistrict('tech-sektor')}
            onMouseLeave={() => setHoveredDistrict(null)}
            onClick={() => handleDistrictClick('tech-sektor')}
          >
            <polygon points="650,410 730,370 810,410 730,450" fill="#091322" stroke="#00f3ff" strokeWidth="1.5" />
            <polygon points="650,410 730,450 730,480 650,440" fill="#060d17" stroke="#00f3ff" strokeWidth="1.5" />
            <polygon points="730,450 810,410 810,440 730,480" fill="#040910" stroke="#00f3ff" strokeWidth="1.5" />
            <ellipse cx="730" cy="405" rx="25" ry="12" fill="#1a0612" stroke="#ff007f" strokeWidth="2" />
            <rect x="665" y="495" width="135" height="24" rx="3" className="map-label-bg" />
            <text x="732" y="512" textAnchor="middle" className="map-label">TECH-SEKTOR</text>
          </g>

          {/* 6. STADTGEBIET: MÜLLHALDE (Unten Mitte) */}
          <g
            id="hotspot-muellhalde"
            className="map-district map-district-magenta"
            onMouseEnter={() => setHoveredDistrict('muellhalde')}
            onMouseLeave={() => setHoveredDistrict(null)}
            onClick={() => handleDistrictClick('muellhalde')}
          >
            <polygon points="390,565 480,520 570,565 480,610" fill="#0c060e" stroke="#ff007f" strokeWidth="1.2" strokeDasharray="4,3" />
            <use href="#map-scrap-pile" x="435" y="545" />
            <use href="#map-scrap-pile" x="480" y="555" />
            <use href="#map-scrap-pile" x="455" y="565" />
            <rect x="415" y="625" width="130" height="24" rx="3" className="map-label-bg-magenta" />
            <text x="480" y="642" textAnchor="middle" className="map-label">MÜLLHALDE</text>
          </g>
        </svg>
      </div>

      {/* Bottom Selected District Info Bar */}
      <div className="mt-2.5 flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg border border-cyan-500/25 bg-[#060c19]/90">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className={`w-4 h-4 shrink-0 ${activeInfo.isCurrent ? 'text-emerald-400' : 'text-pink-400'}`} />
          <div className="text-xs font-mono-code truncate">
            <span className="font-bold text-white mr-2">{activeInfo.name}:</span>
            <span className="text-slate-300">{activeInfo.subtitle}</span>
          </div>
        </div>
        <span className="text-[10px] font-mono-code text-slate-400 hidden sm:inline shrink-0">
          {mode === 'taxi' ? 'ESC oder „Aussteigen“' : 'ESC oder „Zurück“ zum Schließen'}
        </span>
      </div>
    </div>
  );
};
