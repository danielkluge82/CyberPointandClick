import React, { useState } from 'react';
import { TronEarth } from './TronEarth';
import { tronSounds } from '../utils/soundEffects';
import { Play, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';

interface AdventureTestRoomProps {
  currentFrame: number;
  neonColor: string;
  onNextFrame: () => void;
  onPrevFrame: () => void;
}

export const AdventureTestRoom: React.FC<AdventureTestRoomProps> = ({
  currentFrame,
  neonColor,
  onNextFrame,
}) => {
  const [dialogText, setDialogText] = useState<string>(
    'SYSTEM ONLINE: Du stehst im Hauptreaktorsaal der Grid-Station. In der Mitte rotiert die holografische Projektion der Erde.'
  );
  const [inventory, setInventory] = useState<string[]>(['Photonen-Schlüssel', 'Gravitations-Prisma']);
  const [solvedPuzzles, setSolvedPuzzles] = useState<Record<string, boolean>>({
    pendulum: false,
    terminal: false,
    prism: false,
  });
  const [cursorExamining, setCursorExamining] = useState<string | null>(null);

  const handleInteract = (objectId: string) => {
    tronSounds.playBeep();
    if (objectId === 'holo-earth') {
      setDialogText(
        'HOLO-ERDE: Die Drahtgitter-Projektion zeigt die Erdrotation (24h pro Umdrehung). Durch die Drehung entsteht die Corioliskraft – wichtig für die Ausrichtung der Partikelströme!'
      );
      onNextFrame();
    } else if (objectId === 'foucault-pendulum') {
      tronSounds.playLaserScan();
      setSolvedPuzzles(prev => ({ ...prev, pendulum: true }));
      setDialogText(
        'FOUCAULT-PENDEL: Die Schwingungsebene des Pendels bleibt im Raum fixiert, während sich der Boden unter ihm mit der Erde dreht. Ein historischer Beweis der Erdrotation von 1851!'
      );
    } else if (objectId === 'terminal') {
      tronSounds.playTick(800);
      setSolvedPuzzles(prev => ({ ...prev, terminal: true }));
      setDialogText(
        'STATIONS-TERMINAL: Fluchtgeschwindigkeit v_esc = 11.2 km/s. Raketen starten nahe dem Äquator nach Osten, um die Rotationsgeschwindigkeit der Erde (~1670 km/h) als kostenlosen Schwung mitzunehmen!'
      );
    } else if (objectId === 'light-conduit') {
      tronSounds.playLaserScan();
      if (!solvedPuzzles.prism) {
        setSolvedPuzzles(prev => ({ ...prev, prism: true }));
        setInventory(prev => [...prev, 'Polarisations-Filter']);
        setDialogText(
          'LICHT-KONDUKTOR: Du lenkst den Laser über das Gravitations-Prisma um. Totalreflexion und Lichtbrechung leiten die Energie ins Terminal! (Neues Item: Polarisations-Filter erhalten)'
        );
      } else {
        setDialogText('LICHT-KONDUKTOR: Der Photonenstrahl läuft stabil durch das Prisma.');
      }
    }
  };

  return (
    <div className="relative w-full rounded-2xl border border-cyan-500/30 bg-[#030914] p-4 md:p-6 overflow-hidden">
      {/* TRON Scene Background Perspective Lines */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="280" x2="100%" y2="280" stroke={neonColor} strokeWidth="1" />
          <line x1="0" y1="360" x2="100%" y2="360" stroke={neonColor} strokeWidth="1.5" />
          <line x1="0" y1="460" x2="100%" y2="460" stroke={neonColor} strokeWidth="2" />
          {/* Vanishing perspective lines */}
          <line x1="50%" y1="240" x2="0%" y2="500" stroke={neonColor} strokeWidth="1" strokeDasharray="4,4" />
          <line x1="50%" y1="240" x2="25%" y2="500" stroke={neonColor} strokeWidth="1" strokeDasharray="4,4" />
          <line x1="50%" y1="240" x2="75%" y2="500" stroke={neonColor} strokeWidth="1" strokeDasharray="4,4" />
          <line x1="50%" y1="240" x2="100%" y2="500" stroke={neonColor} strokeWidth="1" strokeDasharray="4,4" />
        </svg>
      </div>

      {/* Room Header / Zone Title */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-cyan-500/20">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#00ffff]" />
          <div>
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono-code">Sektor 01 · Physik-Grid</span>
            <h3 className="text-lg font-bold tracking-wider text-white font-orbitron">Labor der Erdbewegung</h3>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono-code text-cyan-300/80">
          <span>Rätsel-Status:</span>
          <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-200">
            {Object.values(solvedPuzzles).filter(Boolean).length}/3 Gelöst
          </span>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative min-h-[380px] md:min-h-[440px] flex items-center justify-center border border-cyan-950 rounded-xl bg-gradient-to-b from-[#020712] via-[#041021] to-[#01040a] overflow-hidden">
        {/* Hologram Pedestal / Projector Ring */}
        <div className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 md:w-96 md:h-96 rounded-full border border-cyan-500/30 bg-cyan-950/10 pointer-events-none">
          <div className="w-full h-full rounded-full border border-dashed border-cyan-400/20 animate-spin" style={{ animationDuration: '30s' }} />
        </div>

        {/* Centerpiece: The 3D Earth Hologram Terminal */}
        <div
          onClick={() => handleInteract('holo-earth')}
          onMouseEnter={() => setCursorExamining('Holo-Erde (Klicken für Rotationsanalyse)')}
          onMouseLeave={() => setCursorExamining(null)}
          className="relative z-10 cursor-pointer group transition-transform duration-200 hover:scale-105"
        >
          <div className="w-56 h-56 md:w-64 md:h-64">
            <TronEarth
              frameIndex={currentFrame}
              neonColor={neonColor}
              size="100%"
              showScanSweep={true}
              uniqueId="adventure-room"
              isInteractiveDrag={false}
            />
          </div>
          {/* Hologram Floating Tag */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/80 border border-cyan-500/50 rounded text-center whitespace-nowrap shadow-[0_0_10px_rgba(0,255,255,0.3)]">
            <span className="text-[11px] font-mono-code text-cyan-300 font-bold tracking-wider">
              [ TERRA HOLOPROJEKTOR: FRAME {currentFrame + 1}/8 ]
            </span>
          </div>
        </div>

        {/* Left Interactive Object: Foucault Pendulum */}
        <div
          onClick={() => handleInteract('foucault-pendulum')}
          onMouseEnter={() => setCursorExamining('Foucaultsches Pendel (Beweis der Erdrotation)')}
          onMouseLeave={() => setCursorExamining(null)}
          className="absolute left-6 md:left-12 top-14 md:top-20 z-10 cursor-pointer group"
        >
          <div className="flex flex-col items-center">
            {/* Cable */}
            <div className="w-0.5 h-24 bg-gradient-to-b from-cyan-400 to-cyan-200 origin-top animate-pulse" />
            {/* Heavy Brass/Neon Ball */}
            <div className={`w-8 h-8 rounded-full border ${solvedPuzzles.pendulum ? 'border-emerald-400 bg-emerald-950/80 shadow-[0_0_12px_#34d399]' : 'border-cyan-400 bg-cyan-950/80 shadow-[0_0_12px_#00ffff]'} flex items-center justify-center transition-all`}>
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <span className="mt-2 text-[11px] font-mono-code text-cyan-300/90 bg-black/70 px-2 py-0.5 rounded border border-cyan-500/30">
              Foucault-Pendel
            </span>
          </div>
        </div>

        {/* Right Interactive Object: Physics Computer Terminal */}
        <div
          onClick={() => handleInteract('terminal')}
          onMouseEnter={() => setCursorExamining('Terminal: Raketenstart & Fluchtgeschwindigkeit')}
          onMouseLeave={() => setCursorExamining(null)}
          className="absolute right-6 md:right-12 top-14 md:top-20 z-10 cursor-pointer group"
        >
          <div className="w-28 md:w-36 p-3 rounded-lg border border-cyan-500/40 bg-black/80 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(0,255,255,0.4)] transition-all">
            <div className="flex items-center justify-between pb-1 mb-1 border-b border-cyan-900 text-[10px] font-mono-code text-cyan-400">
              <span>TERMINAL</span>
              {solvedPuzzles.terminal ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
            </div>
            <div className="text-[11px] font-mono-code text-cyan-200 leading-tight">
              v_esc = 11.2 km/s
              <br />
              v_rot = +465 m/s
            </div>
            <div className="mt-2 text-[10px] text-center text-cyan-300 uppercase tracking-widest bg-cyan-950/60 rounded py-0.5 border border-cyan-800">
              [Analysieren]
            </div>
          </div>
        </div>

        {/* Bottom Interactive Object: Light Conduit / Laser Prism */}
        <div
          onClick={() => handleInteract('light-conduit')}
          onMouseEnter={() => setCursorExamining('Licht-Konduktor: Optische Brechung')}
          onMouseLeave={() => setCursorExamining(null)}
          className="absolute bottom-6 right-16 md:right-32 z-10 cursor-pointer group"
        >
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-black/80 hover:border-amber-400 transition-all">
            <div className={`w-3 h-3 rounded-sm rotate-45 ${solvedPuzzles.prism ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' : 'bg-cyan-400'}`} />
            <span className="text-[11px] font-mono-code text-cyan-200">
              Laser-Prisma {solvedPuzzles.prism ? '(Aktiv)' : '(Ausrichten)'}
            </span>
          </div>
        </div>

        {/* Hover inspection toast */}
        {cursorExamining && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-cyan-950/90 border border-cyan-400/80 text-cyan-100 text-xs font-mono-code shadow-[0_0_15px_rgba(0,255,255,0.3)] pointer-events-none z-20">
            🔍 {cursorExamining}
          </div>
        )}
      </div>

      {/* Point & Click Adventure Dialog Box */}
      <div className="mt-4 p-4 rounded-xl border border-cyan-500/30 bg-black/90 shadow-[0_0_20px_rgba(0,20,40,0.8)]">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-cyan-900/60">
          <span className="text-xs font-bold text-cyan-400 font-orbitron tracking-wider">
            GRID-COMM // ADVENTURE LOG
          </span>
          <span className="text-[11px] font-mono-code text-slate-400">
            Klicke auf Objekte im Raum, um Alltagsphysik-Rätsel zu erforschen
          </span>
        </div>
        <p className="text-sm md:text-base text-cyan-100 font-mono-code leading-relaxed min-h-[48px]">
          {dialogText}
        </p>
      </div>

      {/* Inventory Bar (Classic Point & Click Style) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-cyan-900/60 bg-[#020610]">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase font-mono-code text-cyan-400/70">Inventar:</span>
          <div className="flex flex-wrap gap-2">
            {inventory.map((item, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 text-xs font-mono-code text-cyan-200 bg-cyan-950/60 border border-cyan-500/30 rounded"
              >
                🎒 {item}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => {
            tronSounds.playTick();
            setSolvedPuzzles({ pendulum: false, terminal: false, prism: false });
            setInventory(['Photonen-Schlüssel', 'Gravitations-Prisma']);
            setDialogText('SYSTEM: Raumzustand und Physik-Sensoren zurückgesetzt.');
          }}
          className="flex items-center gap-1.5 px-3 py-1 text-xs font-mono-code text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50 border border-slate-800 rounded transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Szene zurücksetzen
        </button>
      </div>
    </div>
  );
};
