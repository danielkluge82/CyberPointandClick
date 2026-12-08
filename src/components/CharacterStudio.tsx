import React, { useState, useEffect, useRef } from 'react';
import { Protagonist } from './Protagonist';
import { tronSounds } from '../utils/soundEffects';
import { Play, Pause, ArrowLeft, ArrowRight, Eye } from 'lucide-react';

export const CharacterStudio: React.FC = () => {
  const playerRef = useRef<SVGSVGElement | null>(null);
  const [isWalking, setIsWalking] = useState<boolean>(true);
  const [bodyDir, setBodyDir] = useState<'se' | 'sw'>('se');
  const [lookForward, setLookForward] = useState<boolean>(false);

  useEffect(() => {
    const player = document.getElementById('protagonist') || playerRef.current;
    if (!player) return;

    if (isWalking) {
      player.classList.add('walking');
    } else {
      player.classList.remove('walking');
    }

    if (!isWalking && lookForward) {
      player.classList.add('look-forward');
    } else {
      player.classList.remove('look-forward');
    }

    // Originalkörper steht Süd-Ost (scaleX(1)); gespiegelt steht er Süd-West (scaleX(-1))
    player.style.transform = bodyDir === 'sw' ? 'scaleX(-1)' : 'scaleX(1)';
  }, [isWalking, bodyDir, lookForward]);

  const effectiveGaze =
    isWalking || lookForward
      ? bodyDir === 'se'
        ? 'Süd-Ost (in Laufrichtung)'
        : 'Süd-West (in Laufrichtung)'
      : bodyDir === 'se'
      ? 'Süd-West (Original-Pose)'
      : 'Süd-Ost (gespiegelt)';

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: Stage */}
      <div className="lg:col-span-6 rounded-2xl border border-cyan-500/30 bg-[#040914]/90 p-6 flex flex-col items-center justify-between relative overflow-hidden">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono-code text-cyan-400 pb-3 border-b border-cyan-500/20">
          <span>CHARAKTER-TESTSTAND · #protagonist</span>
          <span>
            Stand: {bodyDir === 'se' ? 'Süd-Ost' : 'Süd-West'} · Blick: {effectiveGaze.split(' ')[0]}
          </span>
        </div>

        {/* Neon Floor */}
        <div className="relative w-full h-96 flex items-center justify-center my-4">
          <div className="absolute bottom-8 w-56 h-12 rounded-full border border-cyan-500/40 bg-cyan-950/20 shadow-[0_0_25px_rgba(0,242,255,0.2)]" />
          <div className="w-44 h-88 relative z-10">
            <Protagonist ref={playerRef} id="protagonist" />
          </div>
        </div>

        {/* Controls */}
        <div className="w-full flex flex-col gap-2.5 pt-4 border-t border-cyan-500/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => {
                tronSounds.playTick();
                setIsWalking((prev) => !prev);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-orbitron font-bold border transition-colors ${
                isWalking
                  ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200'
                  : 'border-slate-700 bg-black/60 text-slate-300 hover:border-cyan-500/50'
              }`}
            >
              {isWalking ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isWalking ? 'Bewegung stoppen' : 'Bewegung starten'}</span>
            </button>

            <button
              disabled={isWalking}
              onClick={() => {
                tronSounds.playTick();
                setLookForward((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono-code border transition-colors ${
                isWalking
                  ? 'border-slate-800 bg-black/30 text-slate-600 cursor-not-allowed'
                  : lookForward
                  ? 'border-emerald-400 bg-emerald-950/40 text-emerald-200'
                  : 'border-slate-800 bg-black/50 text-slate-300 hover:border-cyan-500/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{lookForward ? 'Blick: Vorwärts' : 'Blick: Über Schulter (Original)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                tronSounds.playTick(720);
                setBodyDir('sw');
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono-code border transition-colors ${
                bodyDir === 'sw'
                  ? 'border-pink-500 bg-pink-950/50 text-pink-100'
                  : 'border-slate-800 bg-black/50 text-slate-400 hover:text-pink-200'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Süd-West (scaleX(-1))</span>
            </button>
            <button
              onClick={() => {
                tronSounds.playTick(820);
                setBodyDir('se');
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono-code border transition-colors ${
                bodyDir === 'se'
                  ? 'border-cyan-400 bg-cyan-950/80 text-cyan-100'
                  : 'border-slate-800 bg-black/50 text-slate-400 hover:text-cyan-200'
              }`}
            >
              <span>Süd-Ost (scaleX(1))</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Code & Spec */}
      <div className="lg:col-span-6 rounded-2xl border border-cyan-500/30 bg-[#040914]/90 p-6 flex flex-col justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold font-orbitron text-white mb-1">
            Süd-Ost Stand &amp; Süd-West Blickrichtung
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            Berücksichtigt die exakte Ausgangsperspektive deiner Zeichnung: Im Original (<span className="font-mono-code text-cyan-300">scaleX(1)</span>) steht der Körper nach <strong className="text-white">Süd-Ost</strong>, während der Kopf nach <strong className="text-white">Süd-West</strong> schaut.
          </p>

          <pre className="p-4 rounded-xl bg-black/90 border border-cyan-900/70 text-xs font-mono-code text-cyan-200 overflow-x-auto leading-relaxed">
{`const player = document.getElementById('protagonist');

// Körperrichtung (Schrittrichtung + Kniebeuge):
${bodyDir === 'se' ? '▶ ' : '  '}player.style.transform = 'scaleX(1)';  // Süd-Ost (rechts)
${bodyDir === 'sw' ? '▶ ' : '  '}player.style.transform = 'scaleX(-1)'; // Süd-West (links)

// Bewegung & automatische Blickrichtung beim Gehen:
${isWalking ? '▶ ' : '  '}player.classList.add('walking');    // Beine + Kopf in Laufrichtung
${!isWalking ? '▶ ' : '  '}player.classList.remove('walking'); // Standpose

// Aktueller Blick: ${effectiveGaze}`}
          </pre>
        </div>

        <div className="p-4 rounded-xl border border-cyan-500/20 bg-cyan-950/20 text-xs font-mono-code text-slate-300 space-y-1.5">
          <div className="text-cyan-300 font-bold">Was dadurch jetzt korrekt funktioniert:</div>
          <div>· Beim Laufen nach Süd-Ost/Rechts (scaleX(1)) schreiten die Beine vorwärts nach Süd-Ost und die Knie beugen anatomisch nach hinten</div>
          <div>· Beim Laufen nach Süd-West/Links (scaleX(-1)) spiegelt sich der Körper passend in Laufrichtung Süd-West</div>
          <div>· Beim Laufen dreht sich #head automatisch in Laufrichtung, im Stand nimmt er wieder seine coole 3/4-Blickpose ein</div>
        </div>
      </div>
    </div>
  );
};
