import React, { useState, useEffect } from 'react';
import { EARTH_FRAMES } from './data/earthFrames';
import { TronEarth } from './components/TronEarth';
import { CyberpunkAdventure } from './components/CyberpunkAdventure';
import { CharacterStudio } from './components/CharacterStudio';
import { IdeasContainer } from './components/IdeasContainer';
import { DinnerIntroScene } from './components/DinnerIntroScene';
import { tronSounds } from './utils/soundEffects';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Compass,
  Gamepad2,
  User,
  Globe,
  Lightbulb,
  Heart,
} from 'lucide-react';

type AppView = 'ADVENTURE' | 'PROLOGUE' | 'CHARACTER' | 'EARTH_ASSET' | 'IDEAS';

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message || 'Unbekannter Fehler' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020610] text-[#e2f1ff] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-cyan-500/40 bg-[#050a16] p-6 text-center space-y-4">
            <h2 className="font-orbitron font-bold text-lg text-cyan-300">
              NEON::GRID // ANZEIGE-NEUSTART
            </h2>
            <p className="text-xs font-mono-code text-slate-300">
              Die Szene hatte einen kurzen Darstellungsfehler ({this.state.errorMsg}).
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#00f2ff] text-black font-orbitron font-bold text-xs tracking-wider cursor-pointer"
            >
              Szene neu laden
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('ADVENTURE');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // State for the 3D Earth Asset viewer tab
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [isPlayingEarth, setIsPlayingEarth] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(6);
  const [neonColor, setNeonColor] = useState<string>('#00f2ff');

  useEffect(() => {
    if (!isPlayingEarth || view !== 'EARTH_ASSET') return;
    const timer = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % 8);
    }, 1000 / fps);
    return () => clearInterval(timer);
  }, [isPlayingEarth, fps, view]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    tronSounds.enabled = next;
    if (next) tronSounds.playBeep();
  };

  const COLOR_PALETTES = [
    { label: 'TRON Cyan', hex: '#00f2ff' },
    { label: 'Neon Pink', hex: '#ff0077' },
    { label: 'Solar Amber', hex: '#ffaa00' },
    { label: 'Matrix Grün', hex: '#00ff88' },
  ];

  return (
    <SceneErrorBoundary>
      <div className="min-h-screen bg-[#020610] text-[#e2f1ff] flex flex-col relative selection:bg-cyan-500 selection:text-black">
      {/* Subtle TRON Grid Backdrop */}
      <div className="fixed inset-0 tron-grid-floor opacity-25 pointer-events-none" />
      <div className="fixed inset-0 tron-scanlines opacity-30 pointer-events-none z-40" />

      {/* Top Navigation Bar */}
      <header className="relative z-30 flex items-center justify-between gap-6 px-4 sm:px-8 py-3.5 border-b border-cyan-500/20 bg-[#020610]/90 backdrop-blur-md">
        {/* Zone 1: Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setView('ADVENTURE');
          }}
          className="font-orbitron font-extrabold text-base sm:text-lg tracking-wider text-white whitespace-nowrap shrink-0"
        >
          NEON<span className="text-[#00f2ff]">::GRID</span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium">
          <button
            onClick={() => {
              setView('ADVENTURE');
              tronSounds.playTick();
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors flex items-center gap-1.5 ${
              view === 'ADVENTURE'
                ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] font-semibold'
                : 'text-slate-400 hover:text-cyan-200'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Szene 1: Neon-Straße</span>
          </button>
          <button
            onClick={() => {
              setView('PROLOGUE');
              tronSounds.playTick();
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors flex items-center gap-1.5 ${
              view === 'PROLOGUE'
                ? 'text-[#ff4da6] border-b-2 border-[#ff4da6] font-semibold'
                : 'text-slate-400 hover:text-pink-200'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Vorgeschichte</span>
          </button>
          <button
            onClick={() => {
              setView('CHARACTER');
              tronSounds.playTick();
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors flex items-center gap-1.5 ${
              view === 'CHARACTER'
                ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] font-semibold'
                : 'text-slate-400 hover:text-cyan-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Charakter-Test</span>
          </button>
          <button
            onClick={() => {
              setView('EARTH_ASSET');
              tronSounds.playTick();
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors flex items-center gap-1.5 ${
              view === 'EARTH_ASSET'
                ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] font-semibold'
                : 'text-slate-400 hover:text-cyan-200'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>3D Holo-Erde</span>
          </button>
          <button
            onClick={() => {
              setView('IDEAS');
              tronSounds.playTick();
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors flex items-center gap-1.5 ${
              view === 'IDEAS'
                ? 'text-[#00f2ff] border-b-2 border-[#00f2ff] font-semibold'
                : 'text-slate-400 hover:text-cyan-200'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Ideen-Container</span>
          </button>
        </nav>

        {/* Zone 3: Sound & Quick Mode Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={toggleSound}
            title={soundEnabled ? 'Audio stummschalten' : 'Audio aktivieren'}
            className="p-2 rounded-lg border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-950/40 transition-colors"
            aria-label="Sound umschalten"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
          <button
            onClick={() => {
              tronSounds.playHologramBoot();
              setView(view === 'ADVENTURE' ? 'CHARACTER' : 'ADVENTURE');
            }}
            className="px-4 py-2 text-xs font-bold font-orbitron tracking-wider text-black bg-[#00f2ff] rounded-lg transition-all shadow-[0_0_15px_rgba(0,242,255,0.35)] hover:brightness-110 whitespace-nowrap shrink-0"
          >
            {view === 'ADVENTURE' ? 'Figur testen' : 'Zur Szene'}
          </button>
        </div>
      </header>

      {/* Mobile Tab Strip */}
      <div className="relative z-20 flex md:hidden items-center justify-around gap-1 p-1.5 mx-4 mt-3 rounded-xl border border-cyan-500/20 bg-black/70 text-[11px] font-mono-code">
        <button
          onClick={() => setView('ADVENTURE')}
          className={`px-2.5 py-1.5 rounded-lg ${view === 'ADVENTURE' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/40' : 'text-slate-400'}`}
        >
          Szene 1
        </button>
        <button
          onClick={() => setView('PROLOGUE')}
          className={`px-2.5 py-1.5 rounded-lg ${view === 'PROLOGUE' ? 'bg-pink-950/70 text-pink-200 border border-pink-500/40' : 'text-slate-400'}`}
        >
          Intro
        </button>
        <button
          onClick={() => setView('CHARACTER')}
          className={`px-2.5 py-1.5 rounded-lg ${view === 'CHARACTER' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/40' : 'text-slate-400'}`}
        >
          Figur
        </button>
        <button
          onClick={() => setView('EARTH_ASSET')}
          className={`px-2.5 py-1.5 rounded-lg ${view === 'EARTH_ASSET' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/40' : 'text-slate-400'}`}
        >
          Erde
        </button>
        <button
          onClick={() => setView('IDEAS')}
          className={`px-2.5 py-1.5 rounded-lg ${view === 'IDEAS' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/40' : 'text-slate-400'}`}
        >
          Ideen
        </button>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-col">
        {view === 'ADVENTURE' && <CyberpunkAdventure />}

        {view === 'PROLOGUE' && (
          <DinnerIntroScene onContinueToAdventure={() => setView('ADVENTURE')} />
        )}

        {view === 'CHARACTER' && <CharacterStudio />}

        {view === 'IDEAS' && <IdeasContainer />}

        {view === 'EARTH_ASSET' && (
          <div className="flex flex-col gap-5 max-w-4xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-cyan-500/20 bg-[#040914]/90">
              <div>
                <h1 className="text-lg font-bold font-orbitron text-white">
                  3D Drahtgitter-Erde (8-Frame Asset)
                </h1>
                <p className="text-xs font-mono-code text-cyan-400/80">
                  Frame {currentFrame + 1}/8 · {EARTH_FRAMES[currentFrame].label}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {COLOR_PALETTES.map((p) => (
                  <button
                    key={p.hex}
                    onClick={() => {
                      setNeonColor(p.hex);
                      tronSounds.playTick(850);
                    }}
                    title={p.label}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      neonColor === p.hex ? 'scale-125 ring-2 ring-white/50' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: p.hex, borderColor: '#ffffff' }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-cyan-500/30 bg-[#040914]/90 p-6 flex flex-col items-center gap-4">
              <div className="w-72 h-72 sm:w-80 sm:h-80">
                <TronEarth
                  frameIndex={currentFrame}
                  neonColor={neonColor}
                  size="100%"
                  showScanSweep={true}
                  showAxisOverlay={false}
                  isInteractiveDrag={true}
                  onFrameChange={setCurrentFrame}
                  uniqueId="archive-earth"
                />
              </div>

              <div className="text-[11px] font-mono-code text-cyan-400/70 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>Horizontal ziehen zum manuellen Drehen</span>
              </div>

              <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-cyan-500/20">
                <button
                  onClick={() => {
                    tronSounds.playTick();
                    setIsPlayingEarth((prev) => !prev);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold font-orbitron text-xs border"
                  style={{ borderColor: neonColor, color: neonColor }}
                >
                  {isPlayingEarth ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlayingEarth ? 'Pause' : 'Rotation'}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      tronSounds.playTick();
                      setCurrentFrame((prev) => (prev + 7) % 8);
                    }}
                    className="p-2 rounded-lg border border-cyan-500/30 text-cyan-300 hover:bg-cyan-950"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      tronSounds.playTick();
                      setCurrentFrame((prev) => (prev + 1) % 8);
                    }}
                    className="p-2 rounded-lg border border-cyan-500/30 text-cyan-300 hover:bg-cyan-950"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-black/60 p-1 rounded-lg border border-cyan-950 text-xs font-mono-code">
                  {[2, 6, 12].map((val) => (
                    <button
                      key={val}
                      onClick={() => setFps(val)}
                      className={`px-2 py-1 rounded ${
                        fps === val ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400'
                      }`}
                    >
                      {val} FPS
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
    </SceneErrorBoundary>
  );
}
