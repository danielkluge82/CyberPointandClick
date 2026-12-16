import React, { useEffect, useMemo, useRef, useState } from 'react';
import { tronSounds } from '../utils/soundEffects';
import {
  CompanionEmotions,
  getContextualQuickReplies,
  HERZ_FAILURE_LINE,
  HERZ_OPENING_QUESTION,
  HerzCompanionBot,
  INITIAL_COMPANION_EMOTIONS,
  ProloguePhase,
} from '../utils/herzEliza';
import { ArrowRight, Flame, HeartCrack, RotateCcw, Send, Sparkles } from 'lucide-react';

interface ChatMessage {
  id: number;
  sender: 'HERZ' | 'KAI';
  text: string;
  isFailure?: boolean;
}

interface DinnerIntroSceneProps {
  onContinueToAdventure?: () => void;
}

const TOTAL_PROLOGUE_SECONDS = 150; // 2:30 Minuten max. Vorgeschichte

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const DinnerIntroScene: React.FC<DinnerIntroSceneProps> = ({ onContinueToAdventure }) => {
  const [warmCandleBoost, setWarmCandleBoost] = useState<boolean>(true);
  const [heartPulseActive, setHeartPulseActive] = useState<boolean>(true);

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, sender: 'HERZ', text: HERZ_OPENING_QUESTION },
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [phase, setPhase] = useState<ProloguePhase>('warm');
  const [secondsLeft, setSecondsLeft] = useState<number>(TOTAL_PROLOGUE_SECONDS);
  const [turnCount, setTurnCount] = useState<number>(0);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [fadeOverlayVisible, setFadeOverlayVisible] = useState<boolean>(false);

  const [emotions, setEmotions] = useState<CompanionEmotions>({ ...INITIAL_COMPANION_EMOTIONS });

  const chatLogRef = useRef<HTMLDivElement | null>(null);
  const companionRef = useRef<HerzCompanionBot>(new HerzCompanionBot('HERZ', 'Kai'));
  const replyTimeoutRef = useRef<number | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);

  const clearPendingTimeouts = () => {
    if (replyTimeoutRef.current !== null) {
      window.clearTimeout(replyTimeoutRef.current);
      replyTimeoutRef.current = null;
    }
    if (fadeTimeoutRef.current !== null) {
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }
  };

  const triggerFailureTwist = () => {
    clearPendingTimeouts();
    setIsTyping(false);
    setPhase((currentPhase) => {
      if (currentPhase === 'offline') return currentPhase;
      tronSounds.playError();
      setEmotions(companionRef.current.adjustEmotions({ angst: 40 }));
      setMessages((prev) => {
        if (prev.some((m) => m.isFailure)) return prev;
        return [
          ...prev,
          {
            id: Date.now() + 2,
            sender: 'HERZ',
            text: HERZ_FAILURE_LINE,
            isFailure: true,
          },
        ];
      });
      fadeTimeoutRef.current = window.setTimeout(() => {
        setFadeOverlayVisible(true);
      }, 1800);
      return 'offline';
    });
  };

  const handleRestartPrologue = () => {
    clearPendingTimeouts();
    tronSounds.playHologramBoot();
    companionRef.current.reset('Kai');
    setEmotions(companionRef.current.getEmotions());
    setMessages([{ id: Date.now(), sender: 'HERZ', text: HERZ_OPENING_QUESTION }]);
    setInputText('');
    setPhase('warm');
    setSecondsLeft(TOTAL_PROLOGUE_SECONDS);
    setTurnCount(0);
    setIsTyping(false);
    setFadeOverlayVisible(false);
    setHeartPulseActive(true);
  };

  // Auto-scroll chat log when messages or typing indicator update
  useEffect(() => {
    const el = chatLogRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isTyping]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      clearPendingTimeouts();
    };
  }, []);

  // 2:30 Prologue countdown & glitch transition
  useEffect(() => {
    if (phase === 'offline') return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'warm' && (secondsLeft <= 45 || turnCount >= 5)) {
      setPhase('glitch');
      setEmotions(companionRef.current.adjustEmotions({ angst: 18 }));
      tronSounds.playTick(320);
    } else if (phase !== 'offline' && secondsLeft <= 0) {
      triggerFailureTwist();
    }
  }, [secondsLeft, turnCount, phase]);

  const sendUserMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text || phase === 'offline' || isTyping) return;

    tronSounds.playTick(760);
    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);
    setMessages((prev) => [...prev, { id: Date.now(), sender: 'KAI', text }]);
    setInputText('');
    setIsTyping(true);

    const activePhase: ProloguePhase =
      phase === 'warm' && (secondsLeft <= 45 || nextTurn >= 5) ? 'glitch' : phase;

    if (nextTurn >= 9) {
      replyTimeoutRef.current = window.setTimeout(() => {
        setIsTyping(false);
        triggerFailureTwist();
      }, 450);
      return;
    }

    const botResponse = companionRef.current.getResponse(text, activePhase, nextTurn);

    replyTimeoutRef.current = window.setTimeout(() => {
      setIsTyping(false);
      if (activePhase === 'glitch') {
        tronSounds.playLaserScan();
      } else {
        tronSounds.playBeep();
      }
      setEmotions(botResponse.emotions);
      setMessages((prev) => [...prev, { id: Date.now() + 1, sender: 'HERZ', text: botResponse.text }]);
    }, botResponse.delay);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendUserMessage(inputText);
  };

  const contextualReplies = useMemo(() => {
    const lastHerz = [...messages].reverse().find((m) => m.sender === 'HERZ');
    const previousKai = messages.filter((m) => m.sender === 'KAI').map((m) => m.text);
    return getContextualQuickReplies(
      lastHerz?.text || HERZ_OPENING_QUESTION,
      phase,
      turnCount,
      previousKai,
      emotions
    );
  }, [messages, phase, turnCount, emotions]);

  return (
    <div className="flex flex-col gap-4 max-w-5xl mx-auto w-full">
      {/* Top Prologue Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-cyan-500/30 bg-[#040914]/90">
        <div>
          <h1 className="text-base sm:text-lg font-bold font-orbitron text-white tracking-wide">
            VORGESCHICHTE // ABENDESSEN MIT HERZ
          </h1>
          <p className="text-xs font-mono-code text-cyan-300/80">
            {phase === 'warm' && 'Ruhiger Abend bei Kerzenschein – plaudert noch kurz miteinander.'}
            {phase === 'glitch' && 'Ihr HERZ-Kern flackert unregelmäßig… die Zeit wird knapp.'}
            {phase === 'offline' && 'Signalverlust – ihr HERZ-Kern ist ausgefallen.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-code border ${
              phase === 'offline'
                ? 'border-rose-500/50 bg-rose-950/50 text-rose-300'
                : phase === 'glitch'
                ? 'border-amber-400/60 bg-amber-950/40 text-amber-200'
                : 'border-cyan-500/35 bg-black/50 text-cyan-200'
            }`}
            title="Maximale Dauer der Vorgeschichte"
          >
            {phase === 'offline' ? '00:00' : formatCountdown(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={() => {
              tronSounds.playTick(820);
              const nextWarm = !warmCandleBoost;
              setWarmCandleBoost(nextWarm);
              if (phase !== 'offline') {
                setEmotions(
                  companionRef.current.adjustEmotions(
                    nextWarm ? { zuneigung: 3, angst: -4 } : { angst: 4 }
                  )
                );
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
              warmCandleBoost
                ? 'border-amber-400/70 bg-amber-950/50 text-amber-200'
                : 'border-slate-700 bg-black/50 text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Kerzenlicht</span>
          </button>
          <button
            type="button"
            onClick={() => {
              tronSounds.playBeep();
              const nextHeart = !heartPulseActive;
              setHeartPulseActive(nextHeart);
              if (phase !== 'offline') {
                setEmotions(
                  companionRef.current.adjustEmotions(
                    nextHeart ? { vertrauen: 2, angst: -3 } : { angst: 6 }
                  )
                );
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
              heartPulseActive
                ? 'border-pink-400/70 bg-pink-950/50 text-pink-200'
                : 'border-slate-700 bg-black/50 text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>HERZ-Kern</span>
          </button>
          {phase !== 'offline' && (
            <button
              type="button"
              onClick={triggerFailureTwist}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-rose-500/50 bg-rose-950/40 text-rose-200 hover:bg-rose-900/50 transition-colors cursor-pointer"
            >
              <HeartCrack className="w-3.5 h-3.5" />
              <span>Zur Wendung</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRestartPrologue}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-slate-700 bg-black/50 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Neu</span>
          </button>
        </div>
      </div>

      {/* Main SVG Viewport with Fade-Out Twist Overlay */}
      <div className="relative w-full rounded-2xl border border-cyan-500/40 bg-[#05070f] overflow-hidden shadow-[0_0_40px_rgba(0,242,255,0.12)]">
        <svg
          id="cyberpunk-dinner"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 800"
          className="w-full h-auto block select-none"
        >
          <defs>
            <filter id="dinner-neon-cyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="dinner-neon-orange" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="dinner-neon-heart" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="dinner-candle-glow" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="15" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            <linearGradient id="dinner-sky-left" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0a1324" />
              <stop offset="55%" stopColor="#172742" />
              <stop offset="100%" stopColor="#263854" />
            </linearGradient>
            <linearGradient id="dinner-sky-right" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#08101e" />
              <stop offset="60%" stopColor="#142238" />
              <stop offset="100%" stopColor="#1e2d47" />
            </linearGradient>
            <linearGradient id="dinner-glass-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8cf2ff" stopOpacity="0.14" />
              <stop offset="45%" stopColor="#8cf2ff" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#1fa2c4" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="dinner-wall-right" x1="0%" y1="30%" x2="100%" y2="40%">
              <stop offset="0%" stopColor="#141e2e" />
              <stop offset="52%" stopColor="#1c2c3d" />
              <stop offset="100%" stopColor="#263c4a" />
            </linearGradient>
            <radialGradient id="dinner-warm-ambient" cx="52%" cy="62%" r="36%">
              <stop
                offset="0%"
                stopColor="#ffaa44"
                stopOpacity={phase === 'offline' ? '0.07' : warmCandleBoost ? '0.24' : '0.08'}
              />
              <stop
                offset="55%"
                stopColor="#ff7b29"
                stopOpacity={phase === 'offline' ? '0.02' : warmCandleBoost ? '0.09' : '0.02'}
              />
              <stop offset="100%" stopColor="#ff7b29" stopOpacity="0" />
            </radialGradient>

            <clipPath id="dinner-win-left-clip">
              <path d="M 0 105 L 480 175 L 480 460 L 0 480 Z" />
            </clipPath>
            <clipPath id="dinner-win-right-clip">
              <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" />
            </clipPath>
          </defs>

          <style>{`
            #dinner-candle-flame {
              transform-origin: 625px 468px;
              animation: dinner-flame-flicker 1.8s ease-in-out infinite alternate;
            }
            #dinner-candle-halo {
              transform-origin: 625px 526px;
              animation: dinner-halo-pulse 1.8s ease-in-out infinite alternate;
            }
            #dinner-flying-car-left {
              animation: dinner-hover-craft 4s ease-in-out infinite alternate;
            }
            #dinner-flying-car-right {
              animation: dinner-hover-craft 5s ease-in-out infinite alternate-reverse;
            }
            #dinner-herz-core.herz-core-warm {
              transform-origin: 939px 409px;
              animation: dinner-heart-beat 1.7s ease-in-out infinite;
            }
            #dinner-herz-core.herz-core-glitch {
              transform-origin: 939px 409px;
              animation: dinner-heart-glitch 0.35s steps(2) infinite;
            }
            #dinner-herz-core.herz-core-offline {
              transform-origin: 939px 409px;
              opacity: 0.45;
              animation: none;
            }
            #dinner-kai-head {
              transform-origin: 312px 330px;
              animation: dinner-subtle-breathe 5.2s ease-in-out infinite alternate;
            }
            #dinner-herz-head.herz-head-alive {
              transform-origin: 966px 338px;
              animation: dinner-subtle-breathe 5.6s ease-in-out infinite alternate-reverse;
              transition: transform 1.2s ease-in-out;
            }
            #dinner-herz-head.herz-head-offline {
              transform-origin: 966px 338px;
              animation: none;
              transform: rotate(-7deg) translateY(5px);
              transition: transform 1.2s ease-in-out;
            }

            @keyframes dinner-flame-flicker {
              0%   { transform: scale(1, 1) rotate(-2deg); }
              50%  { transform: scale(0.95, 1.07) rotate(1.5deg); }
              100% { transform: scale(1.04, 0.96) rotate(-1deg); }
            }
            @keyframes dinner-halo-pulse {
              0%   { opacity: 0.32; transform: scale(1); }
              100% { opacity: 0.5; transform: scale(1.09); }
            }
            @keyframes dinner-hover-craft {
              0%   { transform: translateY(0px); }
              100% { transform: translateY(-6px); }
            }
            @keyframes dinner-heart-beat {
              0%, 100% { transform: scale(1); opacity: 0.85; }
              18% { transform: scale(1.16); opacity: 1; }
              32% { transform: scale(1.03); opacity: 0.88; }
              48% { transform: scale(1.12); opacity: 0.98; }
            }
            @keyframes dinner-heart-glitch {
              0%   { transform: scale(1.14) translate(-1px, 0px); opacity: 0.95; }
              33%  { transform: scale(0.86) translate(1px, 0px); opacity: 0.25; }
              66%  { transform: scale(1.05); opacity: 0.78; }
              100% { transform: scale(0.9); opacity: 0.15; }
            }
            @keyframes dinner-subtle-breathe {
              0%   { transform: translateY(0px); }
              100% { transform: translateY(2px); }
            }
          `}</style>

          {/* ================= 1. EBENE: RAUM & ARCHITEKTUR ================= */}
          <g id="room-architecture">
            <rect width="1200" height="800" fill="#0d121c" />
            <path d="M 0 0 L 660 110 L 660 610 L 0 680 Z" fill="#141b29" stroke="#080b12" strokeWidth="2" />
            <path d="M 660 110 L 1200 135 L 1200 645 L 660 610 Z" fill="url(#dinner-wall-right)" stroke="#080b12" strokeWidth="2" />
            <path d="M 0 0 L 1200 0 L 1200 135 L 660 110 Z" fill="#0a0e17" stroke="#080b12" strokeWidth="2" />
            <path d="M 0 680 L 660 610 L 1200 645 L 1200 800 L 0 800 Z" fill="#090d14" />

            {/* Subtle perspective floor grid lines */}
            <g stroke="#1fa2c4" strokeWidth="1" opacity="0.12">
              <line x1="660" y1="610" x2="480" y2="800" />
              <line x1="880" y1="624" x2="820" y2="800" />
              <line x1="160" y1="663" x2="0" y2="755" />
              <line x1="0" y1="735" x2="1200" y2="710" />
            </g>

            {/* Wall Panel Seams */}
            <line x1="160" y1="27" x2="160" y2="663" stroke="#080b12" strokeWidth="2" />
            <line x1="530" y1="88" x2="530" y2="624" stroke="#080b12" strokeWidth="2" />
            <line x1="940" y1="123" x2="940" y2="628" stroke="#080b12" strokeWidth="2" />

            {/* Helleres Petrol-Schiefer-Wandfeld hinter ihr (für klaren Kontrast zu ihren dunklen Haaren) */}
            <polygon points="944,148 1192,160 1192,360 944,350" fill="#29404f" opacity="0.72" />
            <line x1="944" y1="148" x2="1192" y2="160" stroke="#3be8ff" strokeWidth="1.2" opacity="0.35" />

            {/* Ceiling & Wall Neon Strips */}
            <path d="M 110 0 L 165 0 L 655 88 L 635 92 Z" fill="#1fa2c4" filter="url(#dinner-neon-cyan)" />
            <path d="M 920 42 L 1020 48 L 1000 58 L 900 52 Z" fill="#1fa2c4" filter="url(#dinner-neon-cyan)" />
            <path d="M 950 64 L 1050 70 L 1030 80 L 930 74 Z" fill="#1fa2c4" filter="url(#dinner-neon-cyan)" />
            <line x1="940" y1="365" x2="1200" y2="375" stroke="#1fa2c4" strokeWidth="3" filter="url(#dinner-neon-cyan)" />

            {/* Wandkonsole rechts außen versetzt, damit sie nicht mehr hinter ihrem Haar liegt */}
            <polygon points="1088,264 1184,269 1184,334 1088,329" fill="#101826" stroke="#25394f" strokeWidth="1.5" />
            <line x1="1100" y1="289" x2="1156" y2="292" stroke="#1fa2c4" strokeWidth="1.5" opacity="0.65" />
            <circle cx="1170" cy="291" r="3" fill="#ff007f" opacity="0.85" />
          </g>

          {/* ================= 2. EBENE: FENSTER & SKYLINE ================= */}
          <g id="windows-and-skyline">
            {/* Left Panorama Window (clipped cleanly to frame) */}
            <g clipPath="url(#dinner-win-left-clip)">
              <path d="M 0 105 L 480 175 L 480 460 L 0 480 Z" fill="url(#dinner-sky-left)" />
              {/* Distant skyline */}
              <path d="M 0 310 L 70 310 L 70 477 L 0 480 Z" fill="#141c2c" />
              <path d="M 70 218 L 155 248 L 155 473 L 70 477 Z" fill="#202e47" />
              <path d="M 155 276 L 275 276 L 275 468 L 155 473 Z" fill="#162033" />
              <path d="M 275 335 L 415 335 L 415 463 L 275 468 Z" fill="#111927" />
              <path d="M 415 262 L 480 278 L 480 460 L 415 463 Z" fill="#1b263b" />

              {/* Subtle lit skyscraper windows */}
              <g fill="#6be8ff" opacity="0.38">
                <rect x="86" y="268" width="12" height="5" />
                <rect x="108" y="272" width="12" height="5" />
                <rect x="86" y="286" width="12" height="5" />
                <rect x="176" y="302" width="18" height="4" />
                <rect x="206" y="302" width="18" height="4" />
                <rect x="176" y="320" width="18" height="4" />
                <rect x="434" y="302" width="22" height="5" fill="#ff9d42" opacity="0.7" />
              </g>

              <line x1="275" y1="355" x2="415" y2="355" stroke="#1fa2c4" strokeWidth="2" filter="url(#dinner-neon-cyan)" />
              <circle cx="35" cy="405" r="10" fill="none" stroke="#1fa2c4" strokeWidth="2" opacity="0.8" />

              {/* Hover car left + subtle taillight trail */}
              <g id="dinner-flying-car-left">
                <line x1="255" y1="297" x2="322" y2="297" stroke="#ff5e3a" strokeWidth="1.5" opacity="0.35" />
                <path d="M 335 290 L 405 290 L 418 300 L 322 300 Z" fill="#2f4261" stroke="#0d121c" strokeWidth="1.5" />
                <line x1="350" y1="297" x2="390" y2="297" stroke="#ff5e3a" strokeWidth="2.4" filter="url(#dinner-neon-orange)" />
              </g>

              {/* Window vertical mullions & glass sheen */}
              <line x1="165" y1="129" x2="165" y2="473" stroke="#0b1019" strokeWidth="4" />
              <line x1="335" y1="154" x2="335" y2="466" stroke="#0b1019" strokeWidth="4" />
              <path d="M 0 105 L 480 175 L 480 460 L 0 480 Z" fill="url(#dinner-glass-sheen)" />
            </g>
            <path d="M 0 105 L 480 175 L 480 460 L 0 480" fill="none" stroke="#e8833a" strokeWidth="5" strokeLinejoin="round" filter="url(#dinner-neon-orange)" />

            {/* Right Window (clipped cleanly) */}
            <g clipPath="url(#dinner-win-right-clip)">
              <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" fill="url(#dinner-sky-right)" />
              <path d="M 695 210 L 790 210 L 790 545 L 695 555 Z" fill="#161f2e" />
              <path d="M 835 300 L 895 300 L 895 535 L 835 540 Z" fill="#221e36" />
              <path d="M 695 490 L 895 470 L 895 535 L 695 555 Z" fill="#101622" />

              <path d="M 768 275 L 818 275 L 818 292 L 800 292 L 800 345 L 786 345 L 786 292 L 768 292 Z" fill="none" stroke="#b359ff" strokeWidth="2.5" filter="url(#dinner-neon-cyan)" />
              <rect x="768" y="370" width="34" height="48" rx="2" fill="#29b854" opacity="0.85" filter="url(#dinner-neon-cyan)" />
              <circle cx="835" cy="405" r="8" fill="none" stroke="#1fa2c4" strokeWidth="2" />

              <g id="dinner-flying-car-right">
                <ellipse cx="835" cy="348" rx="22" ry="6" fill="#364c70" stroke="#0d121c" strokeWidth="1.5" />
                <line x1="825" y1="349" x2="845" y2="349" stroke="#1fa2c4" strokeWidth="1.8" />
              </g>
              <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" fill="url(#dinner-glass-sheen)" />
            </g>
            <path d="M 695 165 L 895 178 L 895 535 L 695 555 Z" fill="none" stroke="#080b12" strokeWidth="4" />
          </g>

          {/* ================= 3. EBENE: STÜHLE (HINTER DEN BEINEN) ================= */}
          <g id="chairs-layer">
            {/* Linker Stuhl – Rückenlehne & Sitzfläche passend zu Kai */}
            <g id="chair-left">
              {/* Rückenlehne hinter Kai */}
              <path d="M 206 368 C 236 368, 260 375, 266 392 L 274 552 L 222 558 Z" fill="#182234" stroke="#080b12" strokeWidth="2" />
              <path d="M 255 384 L 266 392 L 274 552 L 260 554 Z" fill="#2b3d59" />
              {/* Sitzpolster direkt unter Kai */}
              <polygon points="222,550 342,540 374,565 248,578" fill="#1c273b" stroke="#080b12" strokeWidth="2" />
              {/* Stuhl-Gestell mit Neon-Cyan-Kufe */}
              <path d="M 248 578 L 248 728 M 342 568 L 326 742" stroke="#121824" strokeWidth="6" strokeLinecap="round" />
              <path d="M 225 718 L 326 742 L 218 776 L 326 776" fill="none" stroke="#1fa2c4" strokeWidth="3.2" strokeLinejoin="round" filter="url(#dinner-neon-cyan)" />
            </g>

            {/* Rechter Stuhl – Rückenlehne & Sitzfläche passend zum HERZ-Roboter */}
            <g id="chair-right">
              {/* Ergonomische Rückenlehne hinter dem HERZ-Roboter */}
              <path d="M 994 366 C 1020 364, 1044 374, 1050 394 L 1038 574 L 986 570 Z" fill="#162030" stroke="#080b12" strokeWidth="2" />
              <path d="M 1036 382 L 1050 394 L 1038 574 L 1024 573 Z" fill="#273852" />
              <line x1="1044" y1="400" x2="1032" y2="562" stroke="#1fa2c4" strokeWidth="2" opacity="0.7" filter="url(#dinner-neon-cyan)" />
              {/* Sitzfläche direkt unter der Figur */}
              <polygon points="894,560 1038,552 1044,580 906,588" fill="#1a2436" stroke="#080b12" strokeWidth="2" />
              <polygon points="894,560 1038,552 1038,560 894,568" fill="#26354d" />
              {/* Kräftige Standbeine bis zum Boden */}
              <path d="M 922 586 L 896 776" stroke="#0d121c" strokeWidth="10" strokeLinecap="round" />
              <path d="M 1018 580 L 1068 776" stroke="#0d121c" strokeWidth="10" strokeLinecap="round" />
              <path d="M 906 668 L 992 730 L 1044 668" fill="none" stroke="#1e293d" strokeWidth="4.5" strokeLinejoin="round" />
              <path d="M 896 776 L 950 776" stroke="#1fa2c4" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" filter="url(#dinner-neon-cyan)" />
            </g>
          </g>

          {/* ================= 4. EBENE: UNTERKÖRPER (UNTER DEM GLASTISCH) ================= */}
          <g id="characters-lower">
            {/* Kais Beine & Stiefel – facettierte Sitzhaltung auf #chair-left unter dem Glastisch */}
            <g id="lower-body">
              {/* Linkes (hinteres) Bein für echte 3D-Tiefe */}
              <path
                d="M 280 542 L 388 552 L 422 722 L 398 724 L 368 576 L 274 568 Z"
                fill="#101724"
                stroke="#080b12"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path d="M 398 724 L 422 722 L 444 742 L 444 750 L 398 749 Z" fill="#0d131f" stroke="#080b12" strokeWidth="1.2" />

              {/* Rechtes (vorderes) Bein: Hüfte -> Oberschenkel -> Knie -> Schienbein */}
              <path
                d="M 254 542 L 340 546 L 378 564 L 408 726 L 378 728 L 348 584 L 252 574 Z"
                fill="#162133"
                stroke="#080b12"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Facettierte Oberschenkel- & Schienbein-Lichtflächen */}
              <path d="M 254 542 L 340 546 L 378 564 L 352 574 L 254 558 Z" fill="#243652" />
              <path d="M 358 566 L 378 564 L 408 726 L 394 727 Z" fill="#243652" />
              {/* Durchgehende Cyan-Anzugnaht */}
              <path
                d="M 264 554 L 360 572 L 394 724"
                fill="none"
                stroke="#3be8ff"
                strokeWidth="2"
                strokeLinejoin="round"
                filter="url(#dinner-neon-cyan)"
              />
              <g id="boot-seated">
                <path d="M 378 726 L 408 724 L 436 746 L 436 756 L 382 754 L 376 742 Z" fill="#101724" stroke="#080b12" strokeWidth="1.2" />
                <path d="M 394 725 L 408 724 L 436 746 L 410 748 Z" fill="#273a57" />
                <path d="M 380 749 L 436 749 L 436 755 L 382 754 Z" fill="#3be8ff" filter="url(#dinner-neon-cyan)" />
              </g>
            </g>

            {/* HERZ-Roboter Beine – nahtloser Hüftanschluss & anatomische Sitzhaltung auf #chair-right */}
            <g id="cyborg-legs">
              {/* Rechtes (hinteres) Bein für echte 3D-Tiefe */}
              <path
                d="M 920 536 L 832 544 L 826 734 L 848 734 L 856 576 L 934 566 Z"
                fill="#111927"
                stroke="#080b12"
                strokeWidth="1.2"
              />
              <path d="M 800 746 L 826 732 L 848 734 L 848 752 L 800 752 Z" fill="#0d131f" stroke="#080b12" strokeWidth="1.2" />

              {/* Linkes (vorderes) Bein: fließt direkt aus der Hüftbeuge (932,535) nach vorn unter den Tisch */}
              <path
                d="M 932 535 L 1014 544 L 1014 570 L 974 580 L 882 578 L 872 742 L 846 742 L 848 546 Z"
                fill="#152030"
                stroke="#080b12"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Facettierte Oberschenkel- & Schienbein-Lichtfläche */}
              <path
                d="M 932 535 L 982 542 L 948 558 L 848 546 Z"
                fill="#22334d"
              />
              <path
                d="M 848 546 L 866 550 L 858 742 L 846 742 Z"
                fill="#22334d"
              />
              {/* Durchgehende Cyan-Anzugnaht von der Hüfte über Oberschenkel & Knie bis zum Stiefel */}
              <path
                d="M 1012 548 L 948 558 L 864 560 L 858 738"
                fill="none"
                stroke="#3be8ff"
                strokeWidth="1.9"
                strokeLinejoin="round"
                filter="url(#dinner-neon-cyan)"
              />
              {/* Eleganter Cyberpunk-Stiefel auf dem Boden */}
              <g id="cyborg-boot-seated">
                <path d="M 846 738 L 872 740 L 874 764 L 814 764 L 816 753 L 844 740 Z" fill="#101724" stroke="#080b12" strokeWidth="1.2" />
                <path d="M 846 738 L 860 739 L 850 754 L 816 753 Z" fill="#23344f" />
                <path d="M 814 759 L 874 759 L 874 764 L 814 764 Z" fill="#3be8ff" filter="url(#dinner-neon-cyan)" />
              </g>
            </g>
          </g>

          {/* ================= 5. EBENE: ESSTISCH (TRANSLUZENTER GLASTISCH) & ITEMS ================= */}
          <g id="furniture-table">
            <g id="dining-table">
              {/* Tischfuß (zentriert unter der angepassten Tischplatte) */}
              <path d="M 520 603 L 710 582 L 750 800 L 555 800 Z" fill="#0d121c" stroke="#080b12" strokeWidth="2" />
              <path d="M 520 603 L 588 596 L 570 800 L 555 800 Z" fill="#1a2436" />
              <line x1="588" y1="596" x2="570" y2="800" stroke="#1fa2c4" strokeWidth="4" filter="url(#dinner-neon-cyan)" />

              {/* Rauchglas-Tischplatte (startet bei x=344 klar vor Kai und endet bei x=892 klar vor ihr) */}
              <path d="M 344 505 L 540 482 L 892 512 L 595 600 Z" fill="#222f45" fillOpacity="0.68" stroke="#080b12" strokeWidth="2" />
              <path d="M 366 508 L 540 489 L 665 500 L 478 552 Z" fill="#2f4261" fillOpacity="0.32" />

              {/* Tischkante (3D-Tiefe) */}
              <path d="M 344 505 L 595 600 L 595 615 L 344 518 Z" fill="#141b29" stroke="#080b12" strokeWidth="2" />
              <path d="M 595 600 L 892 512 L 892 525 L 595 615 Z" fill="#0e131d" stroke="#080b12" strokeWidth="2" />
              <path d="M 344 511 L 595 607 L 892 518" fill="none" stroke="#1fa2c4" strokeWidth="5" strokeLinejoin="round" filter="url(#dinner-neon-cyan)" />

              {/* Platzset (nur bei Kai – sauber innerhalb der Tischplatte) */}
              <path d="M 384 508 L 534 494 L 580 522 L 430 536 Z" fill="none" stroke="#e8833a" strokeWidth="2" filter="url(#dinner-neon-orange)" />
            </g>

            {/* Warmes Kerzenlicht auf Tisch & Umgebung */}
            <rect width="1200" height="800" fill="url(#dinner-warm-ambient)" className="pointer-events-none" />

            <g id="table-items">
              {/* Kerze */}
              <g id="candle">
                <ellipse
                  id="dinner-candle-halo"
                  cx="625"
                  cy="526"
                  rx="64"
                  ry="20"
                  fill="#ff9d42"
                  opacity={warmCandleBoost ? '0.42' : '0.2'}
                  filter="url(#dinner-candle-glow)"
                />
                <rect x="615" y="534" width="20" height="32" rx="3" fill="#ff9d42" opacity="0.28" />
                <path d="M 625 568 L 620 578 L 630 578 Z" fill="#ffe066" opacity="0.35" />
                <rect x="600" y="462" width="50" height="66" rx="6" fill="#ffaa44" fillOpacity="0.16" stroke="#e8833a" strokeWidth="1.5" />
                <rect x="614" y="486" width="22" height="40" rx="2" fill="#e6a856" stroke="#b87328" strokeWidth="1" />
                <rect x="614" y="486" width="11" height="40" rx="1" fill="#ffcf75" />
                <line x1="625" y1="486" x2="625" y2="480" stroke="#12161f" strokeWidth="1.5" />
                <path id="dinner-candle-flame" d="M 625 464 C 632 472, 632 480, 625 481 C 618 480, 618 472, 625 464 Z" fill="#fff5b8" filter="url(#dinner-candle-glow)" />
              </g>

              {/* Teller links (sauber auf Kais Platzset positioniert) */}
              <g id="food-left">
                <ellipse cx="476" cy="520" rx="64" ry="12" fill="#1e293d" stroke="#5c7280" strokeWidth="2" />
                <ellipse cx="476" cy="519" rx="50" ry="8" fill="#121824" />
                <path d="M 442 518 L 457 506 L 474 509 L 467 520 Z" fill="#e8833a" stroke="#080b12" strokeWidth="1" />
                <path d="M 467 520 L 474 509 L 494 507 L 489 520 Z" fill="#ff5e3a" stroke="#080b12" strokeWidth="1" />
                <path d="M 489 520 L 494 507 L 511 513 L 504 520 Z" fill="#d93848" stroke="#080b12" strokeWidth="1" />
                <path d="M 457 506 L 476 501 L 494 507 L 474 509 Z" fill="#ffb703" stroke="#080b12" strokeWidth="1" />
              </g>

              {/* Kais Cyber-Glas (ihre Tischseite bleibt frei, um ihr Roboter-Dasein zu betonen) */}
              <g id="dinner-glass-left" transform="translate(550, 488)">
                <ellipse cx="10" cy="28" rx="8" ry="2.5" fill="#1fa2c4" opacity="0.4" />
                <line x1="10" y1="16" x2="10" y2="28" stroke="#8cf2ff" strokeWidth="1.5" />
                <path d="M 2 2 L 18 2 L 14 16 L 6 16 Z" fill="#1fa2c4" fillOpacity="0.28" stroke="#8cf2ff" strokeWidth="1.2" />
                <path d="M 4 8 L 16 8 L 14 15 L 6 15 Z" fill="#ff9d42" opacity="0.72" />
              </g>
            </g>
          </g>

          {/* ================= 6. EBENE: OBERKÖRPER, KÖPFE & ARME (ÜBER DEM TISCH) ================= */}
          <g id="characters-upper">
            {/* Kai (Links, im gleichen facettierten Cyberpunk-Stil wie HERZ) */}
            <g id="protagonist-seated">
              {/* Hinterer (linker) Arm mit Gabel */}
              <g id="arm-back" style={{ transformOrigin: '335px 380px' }}>
                <path
                  d="M 332 376 L 392 406 L 478 468 L 468 481 L 382 422 L 324 396 Z"
                  fill="#192538"
                  stroke="#080b12"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <path d="M 332 376 L 392 406 L 478 468 L 474 473 L 387 412 L 330 384 Z" fill="#2a3e5c" />
                <path d="M 386 411 L 470 470" fill="none" stroke="#1fa2c4" strokeWidth="1.5" opacity="0.85" />
                {/* Hand mit Gabel */}
                <path d="M 468 466 L 488 462 L 502 468 L 500 480 L 480 483 L 467 477 Z" fill="#9c8578" stroke="#080b12" strokeWidth="0.9" />
                <path d="M 468 466 L 488 462 L 500 468 L 496 473 L 470 473 Z" fill="#cfb4a4" />
                <line x1="488" y1="470" x2="478" y2="504" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 474 504 L 482 504 L 482 512 M 478 504 L 478 512 M 474 504 L 474 512" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
              </g>

              <g id="upper-body" style={{ transformOrigin: '300px 540px' }}>
                <g id="torso">
                  {/* Facettierte Cyberpunk-Jacke (sitzt sauber links vor der Tischkante) */}
                  <path
                    d="M 276 365 L 336 370 L 340 448 L 338 548 L 254 548 L 260 456 Z"
                    fill="#141e2e"
                    stroke="#080b12"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  {/* Schulter- & Brust-Lichtfacette */}
                  <path d="M 276 365 L 326 369 L 328 456 L 324 548 L 296 548 L 296 452 L 272 414 Z" fill="#21324a" />
                  <path d="M 314 368 L 326 369 L 328 456 L 326 548 L 318 548 L 318 456 Z" fill="#2e4466" />
                  {/* Dunkle Rückenfacette */}
                  <path d="M 276 365 L 260 456 L 254 548 L 274 548 L 284 446 Z" fill="#0d141f" />
                  {/* Markante Neon-Cyan-Jackennähte */}
                  <path d="M 310 375 L 314 544" fill="none" stroke="#3be8ff" strokeWidth="1.9" filter="url(#dinner-neon-cyan)" />
                  <path d="M 330 378 L 332 544" fill="none" stroke="#3be8ff" strokeWidth="1.7" opacity="0.85" filter="url(#dinner-neon-cyan)" />
                  <path d="M 258 530 L 338 534" fill="none" stroke="#3be8ff" strokeWidth="1.6" opacity="0.7" />
                </g>

                <g id="neck-collar">
                  {/* Markanter Hals & aufgestellter Jackenkragen */}
                  <path d="M 294 322 L 320 324 L 322 366 L 290 366 Z" fill="#9c8578" />
                  <path d="M 294 322 L 306 323 L 304 366 L 290 366 Z" fill="#cfb4a4" />
                  {/* Aufgestellter Stehkragen links & rechts */}
                  <path d="M 272 366 L 286 334 L 308 354 L 300 370 Z" fill="#263957" stroke="#080b12" strokeWidth="1.2" strokeLinejoin="round" />
                  <path d="M 336 370 L 328 340 L 312 356 L 318 370 Z" fill="#1e2e47" stroke="#080b12" strokeWidth="1.2" strokeLinejoin="round" />
                  <path d="M 274 364 L 286 336 L 306 355" fill="none" stroke="#3be8ff" strokeWidth="1.5" filter="url(#dinner-neon-cyan)" />
                </g>

                <g id="dinner-kai-head">
                  {/* Hinterkopf-Haar */}
                  <path d="M 284 282 L 286 254 L 308 242 L 334 246 L 336 266 L 296 276 L 292 302 Z" fill="#0b111c" />

                  {/* Facettierte Kopfebene (gleiche warme Haut-Palette wie HERZ) */}
                  <path
                    d="M 290 272 L 306 258 L 332 260 L 341 282 L 338 314 L 326 332 L 304 334 L 292 314 Z"
                    fill="#9c8578"
                  />
                  {/* Helle Stirn-/Nasen-/Kinn-Facette rechts (Richtung Tisch/Kerze) */}
                  <path
                    d="M 314 259 L 332 260 L 341 282 L 338 314 L 326 332 L 314 333 L 320 306 L 316 280 Z"
                    fill="#cfb4a4"
                  />
                  {/* Mittlere Wangen-Facette */}
                  <path d="M 304 260 L 316 280 L 320 306 L 314 333 L 304 334 L 298 302 Z" fill="#b89e8f" />
                  {/* Dezentes Ohr & Nacken-Implantat */}
                  <path d="M 294 290 C 288 286, 284 292, 286 303 C 287 310, 291 312, 296 309 Z" fill="#9c8578" />
                  <path d="M 291 314 L 297 326" stroke="#3be8ff" strokeWidth="1.4" opacity="0.85" />
                  {/* Dezentes Lächeln Richtung HERZ */}
                  <path d="M 331 315 L 338 314" fill="none" stroke="#855a45" strokeWidth="1.5" strokeLinecap="round" />

                  {/* Scharfe, gestylte Cyberpunk-Frisur mit markantem Neon-Grün-Schwung */}
                  <g id="hair">
                    <path
                      d="M 282 288 L 281 262 L 296 244 L 322 239 L 341 250 L 336 266 L 312 262 L 296 274 L 292 296 Z"
                      fill="#0b111c"
                    />
                    <path d="M 296 244 L 322 239 L 338 248 L 316 254 L 292 258 Z" fill="#172336" />
                    {/* Markante grüne Cyber-Strähne vorn */}
                    <path d="M 298 250 L 324 240 L 344 248 L 334 260 L 312 257 Z" fill="#29b854" />
                    <path d="M 312 246 L 343 248 L 336 256 L 316 254 Z" fill="#39ff14" opacity="0.65" />
                    <path d="M 281 262 L 296 244 L 322 239" fill="none" stroke="#5bc6db" strokeWidth="1" opacity="0.35" />
                  </g>

                  {/* Integrierter Cyborg-Visor & leuchtendes grünes Auge */}
                  <g id="cyborg-eye">
                    <path d="M 296 286 L 314 282 L 342 278 L 344 290 L 316 292 L 296 293 Z" fill="#0d131f" stroke="#2f4261" strokeWidth="1" />
                    <path d="M 298 289 L 315 286" stroke="#39ff14" strokeWidth="1.2" opacity="0.7" />
                    <circle cx="332" cy="284.5" r="3.6" fill="#39ff14" filter="url(#dinner-neon-cyan)" />
                    <circle cx="333.2" cy="283.5" r="1.3" fill="#ffffff" />
                  </g>
                </g>

                {/* Vorderer (rechter) Arm mit spitzem Ellbogen & Messer auf der Tischplatte */}
                <g id="arm-front" style={{ transformOrigin: '278px 380px' }}>
                  {/* Durchgehende Schulter & Oberarm bis zum Ellbogen */}
                  <path
                    d="M 272 372 L 296 374 L 294 414 L 266 462 L 240 462 L 252 396 Z"
                    fill="#1b283d"
                    stroke="#080b12"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <path d="M 272 372 L 285 374 L 262 456 L 240 462 L 252 396 Z" fill="#2d4263" />
                  {/* Kräftiger Unterarm auf Tischhöhe */}
                  <path
                    d="M 240 462 L 264 460 L 368 484 L 363 502 L 242 480 Z"
                    fill="#192538"
                    stroke="#080b12"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <path d="M 240 462 L 260 461 L 367 485 L 365 492 L 244 470 Z" fill="#2b3f5e" />
                  {/* Cyan-Chevron am Oberarm & Unterarmkante */}
                  <path d="M 254 406 L 274 420 L 292 406" fill="none" stroke="#3be8ff" strokeWidth="1.9" strokeLinejoin="round" filter="url(#dinner-neon-cyan)" />
                  <path d="M 244 466 L 365 489" fill="none" stroke="#3be8ff" strokeWidth="1.8" filter="url(#dinner-neon-cyan)" />

                  <g id="hand-front">
                    <path d="M 364 482 L 386 480 L 401 487 L 398 502 L 376 504 L 362 496 Z" fill="#9c8578" stroke="#080b12" strokeWidth="0.9" />
                    <path d="M 364 482 L 386 480 L 398 487 L 394 493 L 366 490 Z" fill="#cfb4a4" />
                  </g>
                  {/* Messer auf Tischhöhe Richtung Teller */}
                  <path d="M 396 491 L 444 507 C 449 509, 449 514, 442 514 L 393 496 Z" fill="#cbd5e1" stroke="#080b12" strokeWidth="1" />
                </g>
              </g>
            </g>

            {/* HERZ-Roboter (Rechts, angelehnt an dein Pixel/Vektor-Original) */}
            <g id="cyborg-woman-seated">
              {/* Rechter (hinterer) Arm – volleres Volumen über Oberarm & Unterarm bis zur Hand auf dem Tisch */}
              <g id="cyborg-arm-back">
                {/* Durchgehender Ober- und Unterarm */}
                <path
                  d="M 933 382 L 954 398 L 924 457 L 822 511 L 814 492 L 898 434 Z"
                  fill="#1a263a"
                  stroke="#080b12"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                {/* Facettierte Oberkante für plastische Tiefe */}
                <path
                  d="M 933 382 L 943 390 L 910 442 L 816 499 L 814 492 L 898 434 Z"
                  fill="#2b3f5e"
                />
                <path
                  d="M 902 440 L 820 496"
                  fill="none"
                  stroke="#1fa2c4"
                  strokeWidth="1.6"
                  opacity="0.85"
                />
                {/* Entspannte rechte Hand auf dem Tisch */}
                <path
                  d="M 772 495 L 794 489 L 816 492 L 821 510 L 794 513 L 771 504 Z"
                  fill="#9c8578"
                  stroke="#080b12"
                  strokeWidth="0.9"
                />
                <path d="M 772 495 L 794 489 L 814 492 L 812 500 L 775 500 Z" fill="#cfb4a4" />
              </g>

              <g id="cyborg-torso">
                {/* Fließender Oberkörper-zu-Bein-Übergang: endet sauber in Hüftbeuge (932,535) & Sitzpolster (1014,570) ohne harte Quernaht */}
                <path
                  d="M 948 370 L 986 368 L 1005 396 L 1008 456 L 1009 506 L 1015 546 L 1014 570 L 966 568 L 932 536 L 948 506 L 952 476 L 936 446 L 923 414 L 935 386 Z"
                  fill="#152030"
                />
                {/* Außenkontur nur an Vorder- und Rückseite (damit die Hüfte nahtlos in den Oberschenkel übergeht) */}
                <path
                  d="M 948 370 L 935 386 L 923 414 L 936 446 L 952 476 L 948 506 L 932 536"
                  fill="none"
                  stroke="#080b12"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M 986 368 L 1005 396 L 1008 456 L 1009 506 L 1015 546 L 1014 570"
                  fill="none"
                  stroke="#080b12"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                {/* Facettierte Lichtfläche auf Brust & oberem Torso */}
                <path
                  d="M 948 370 L 968 370 L 960 418 L 936 446 L 923 414 L 935 386 Z"
                  fill="#243652"
                />
                {/* Dezente Unterbrust- & Taillen-Facette */}
                <path
                  d="M 936 446 L 960 418 L 952 476 Z"
                  fill="#19273b"
                />
                {/* Seitliche Rücken-/Becken-Facette */}
                <path
                  d="M 986 368 L 1005 396 L 1008 456 L 990 488 L 986 422 Z"
                  fill="#101826"
                />
                {/* Übergangsfacette in der Hüftbeuge */}
                <path
                  d="M 948 506 L 976 506 L 960 546 L 932 536 Z"
                  fill="#1d2c42"
                />
                {/* Markante Neon-Cyan-Anzuglinien (Rückenlinie & einheitliche Hüft-Gürtel-Naht) */}
                <path
                  d="M 992 384 L 1005 446 L 1005 508"
                  fill="none"
                  stroke="#3be8ff"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                  filter="url(#dinner-neon-cyan)"
                />
                <path
                  d="M 943 526 L 976 504 L 1009 524"
                  fill="none"
                  stroke="#3be8ff"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  filter="url(#dinner-neon-cyan)"
                />
                <path
                  d="M 1013 548 L 948 558"
                  fill="none"
                  stroke="#3be8ff"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  filter="url(#dinner-neon-cyan)"
                />

                {/* Leuchtender HERZ-Kern dezent auf der Brust */}
                {heartPulseActive && (
                  <g
                    id="dinner-herz-core"
                    className={
                      phase === 'offline'
                        ? 'herz-core-offline'
                        : phase === 'glitch'
                        ? 'herz-core-glitch'
                        : 'herz-core-warm'
                    }
                    filter={phase === 'offline' ? undefined : 'url(#dinner-neon-heart)'}
                  >
                    {phase !== 'offline' && (
                      <circle cx="939" cy="409" r="8.5" fill="#ff007f" opacity="0.24" />
                    )}
                    <path
                      d="M 939 414 C 939 414, 933 410.2, 933 406.5 C 933 404.4, 934.7 403, 936.6 403 C 937.8 403, 938.6 403.7, 939 404.5 C 939.4 403.7, 940.2 403, 941.4 403 C 943.3 403, 945 404.4, 945 406.5 C 945 410.2, 939 414, 939 414 Z"
                      fill={phase === 'offline' ? '#3d1828' : '#ff2a85'}
                      stroke={phase === 'offline' ? '#613448' : '#ffd1e8'}
                      strokeWidth="0.85"
                    />
                  </g>
                )}
              </g>

              {/* Kompakter Hals & anliegender Stehkragen */}
              <g id="cyborg-neck">
                {/* Vorderer Haut-Hals */}
                <path d="M 946 334 L 966 332 L 967 356 L 949 356 Z" fill="#9c8578" />
                <path d="M 946 334 L 955 334 L 955 356 L 949 356 Z" fill="#cfb4a4" />
                {/* Anliegender dunkler Stehkragen */}
                <path d="M 948 354 L 986 352 L 992 372 L 946 372 Z" fill="#172336" stroke="#080b12" strokeWidth="1.4" />
                <path d="M 948 354 L 964 354 L 962 372 L 946 372 Z" fill="#23344f" />
                <line x1="948" y1="355" x2="985" y2="353" stroke="#2c4161" strokeWidth="1.2" />
              </g>

              {/* Kopf: Langer Haar-Seitenschwung links, Cyber-Sidecut rechts & facettierte Gesichtsebene */}
              <g
                id="dinner-herz-head"
                className={phase === 'offline' ? 'herz-head-offline' : 'herz-head-alive'}
              >
                {/* 1. Langer dunkler Haar-Seitenschwung auf der linken Gesichtsseite (mit Cyan-Spitze unten) */}
                <path
                  d="M 956 242 L 929 250 L 915 288 L 915 330 L 930 358 L 948 367 L 940 344 L 934 316 L 935 274 Z"
                  fill="#0b111c"
                />
                <path
                  d="M 956 242 L 929 250 L 921 274 L 938 264 Z"
                  fill="#172336"
                />
                {/* Cyan-Spitze am unteren Ende des langen Haar-Schwungs */}
                <path
                  d="M 933 348 L 946 365 L 938 352 Z"
                  fill="#1fa2c4"
                  opacity={phase === 'offline' ? 0.18 : 1}
                  filter={phase === 'offline' ? undefined : 'url(#dinner-neon-cyan)'}
                />

                {/* 2. Rasierte graue Cyber-Sidecut-Platte (Schläfe bis Nacken) mit leuchtenden Leiterbahnen */}
                <path
                  d="M 956 264 L 989 262 L 1002 288 L 995 332 L 984 356 L 964 356 L 964 334 L 971 312 L 965 282 Z"
                  fill="#4e5d70"
                />
                <path d="M 966 322 L 988 320 L 984 356 L 964 356 Z" fill="#394657" />

                {/* Cyan-Leiterbahnen an Schläfe & Nacken */}
                <g
                  fill="none"
                  stroke="#3be8ff"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={phase === 'offline' ? 0.18 : phase === 'glitch' ? 0.55 : 1}
                >
                  <path d="M 963 274 L 977 274 L 985 282 L 993 282" strokeWidth="1.4" filter={phase === 'offline' ? undefined : 'url(#dinner-neon-cyan)'} />
                  <path d="M 966 280 L 975 280 L 982 287 L 982 302" strokeWidth="1.2" opacity="0.88" />
                  <path d="M 974 322 L 974 336 L 969 342 L 969 355" strokeWidth="1.3" filter={phase === 'offline' ? undefined : 'url(#dinner-neon-cyan)'} />
                  <path d="M 979 318 L 979 340 L 975 346 L 975 355" strokeWidth="1.2" opacity="0.88" />
                </g>
                <circle cx="963" cy="274" r="1.5" fill="#8cf5ff" opacity={phase === 'offline' ? 0.18 : 1} />
                <circle cx="993" cy="282" r="1.5" fill="#8cf5ff" opacity={phase === 'offline' ? 0.18 : 1} />
                <circle cx="974" cy="322" r="1.4" fill="#8cf5ff" opacity={phase === 'offline' ? 0.18 : 1} />

                {/* 3. Facettierte, gesichtslose Kopfebene (ohne Auge/Mund, exakt wie dein Original) */}
                <path
                  d="M 935 266 L 952 260 L 975 282 L 971 316 L 958 336 L 936 338 L 929 314 L 928 288 Z"
                  fill="#9c8578"
                />
                {/* Helle Stirn-/Nasen-/Kinn-Facette links */}
                <path
                  d="M 935 266 L 952 260 L 961 278 L 954 308 L 948 337 L 936 338 L 929 314 L 928 288 Z"
                  fill="#cfb4a4"
                />
                {/* Mittlere Wangen-Facette */}
                <path
                  d="M 952 260 L 968 276 L 964 312 L 948 337 L 954 308 L 961 278 Z"
                  fill="#b89e8f"
                />

                {/* Stilisiertes Ohr am Rand des Sidecuts */}
                <path
                  d="M 967 290 C 974 285, 980 290, 978 302 C 977 310, 972 313, 967 310 Z"
                  fill="#9c8578"
                />
                <path
                  d="M 970 291 C 975 288, 978 293, 977 302 C 976 308, 972 310, 969 308 Z"
                  fill="#b89e8f"
                />

                {/* 4. Oberkopf- & Hinterkopf-Haar (eckig-facettierter Übergang über dem Sidecut) */}
                <path
                  d="M 950 261 L 948 247 L 966 239 L 996 243 L 1013 266 L 1014 306 L 1005 338 L 994 330 L 998 302 L 994 274 L 972 265 Z"
                  fill="#0b111c"
                />
                {/* Markante helle Oberkopf-Facetten, kleine Hinterkopf-Spitze & dezente Lichtkante */}
                <path d="M 948 247 L 966 239 L 992 243 L 976 254 L 954 256 Z" fill="#172336" />
                <path d="M 954 256 L 986 254 L 994 268 L 970 264 Z" fill="#111b2b" />
                <polygon points="1008,308 1016,315 1008,325" fill="#18263b" />
                <path
                  d="M 948 247 L 966 239 L 996 243 L 1013 266 L 1014 306"
                  fill="none"
                  stroke="#5bc6db"
                  strokeWidth="1.1"
                  opacity="0.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M 929 250 L 915 288 L 915 330 L 930 358"
                  fill="none"
                  stroke="#5bc6db"
                  strokeWidth="1"
                  opacity="0.32"
                  strokeLinejoin="round"
                />
              </g>

              {/* Linker (vorderer) Arm – vollständige Schulterkappe, kräftigerer Unterarm & Hand auf dem Tisch */}
              <g id="cyborg-arm-front">
                {/* Durchgehende Schulterkappe + Oberarm bis zum spitzen Ellbogen */}
                <path
                  d="M 962 374 L 986 374 L 993 398 L 971 469 L 943 462 L 946 410 Z"
                  fill="#1b283d"
                  stroke="#080b12"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                {/* Facettierte Lichtkante über Schulter & vorderen Oberarm */}
                <path
                  d="M 962 374 L 979 374 L 961 460 L 943 462 L 946 410 Z"
                  fill="#2d4263"
                />
                {/* Kräftigerer, breiterer Unterarm vom Ellbogen bis zum Handgelenk */}
                <path
                  d="M 944 456 L 972 469 L 830 521 L 824 502 Z"
                  fill="#192538"
                  stroke="#080b12"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M 944 456 L 959 462 L 827 510 L 824 502 Z" fill="#2b3f5e" />
                {/* Charakteristische Cyan-Chevron-Linie am Oberarm + Unterarmkante */}
                <path
                  d="M 947 412 L 965 426 L 989 410"
                  fill="none"
                  stroke="#3be8ff"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  filter="url(#dinner-neon-cyan)"
                />
                <path
                  d="M 947 458 L 827 506"
                  fill="none"
                  stroke="#3be8ff"
                  strokeWidth="1.8"
                  filter="url(#dinner-neon-cyan)"
                />
                {/* Entspannte facettierte Hand auf der Tischplatte */}
                <path d="M 784 503 L 806 498 L 826 502 L 830 520 L 803 523 L 782 514 Z" fill="#9c8578" stroke="#080b12" strokeWidth="0.9" />
                <path d="M 784 503 L 806 498 L 824 502 L 822 510 L 786 510 Z" fill="#cfb4a4" />
              </g>
            </g>
          </g>
        </svg>

        {/* Fade-out Twist Overlay when HERZ-Kern fails */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#03060d]/92 backdrop-blur-[3px] transition-opacity duration-[1800ms] ${
            fadeOverlayVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="max-w-lg flex flex-col items-center gap-4">
            <HeartCrack className="w-10 h-10 text-rose-400" />
            <h2 className="text-xl sm:text-2xl font-bold font-orbitron tracking-wider text-rose-200">
              HERZ-KERN // SIGNALVERLUST
            </h2>
            <p className="text-sm sm:text-base font-mono-code text-slate-300 leading-relaxed">
              Mitten im Gespräch erlischt das warme Leuchten in ihrer Brust. Ihr Kopf sinkt leicht nach vorn – keine Antwort, kein Puls mehr. Wenn Kai sie nicht aufgeben will, muss er jetzt hinaus in die Neon-Straße und ein neues Herz für sie finden.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestartPrologue}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-orbitron tracking-wider border border-slate-600 bg-black/70 text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Vorgeschichte neu starten</span>
              </button>
              {onContinueToAdventure && (
                <button
                  type="button"
                  onClick={() => {
                    tronSounds.playHologramBoot();
                    onContinueToAdventure();
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold font-orbitron tracking-wider bg-[#00f2ff] text-black shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>Weiter zu Szene 1: Neon-Straße</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Companion AI Dinner Chat Panel */}
      <div className="flex flex-col rounded-2xl border border-cyan-500/35 bg-[#040914]/95 overflow-hidden shadow-[0_0_28px_rgba(0,242,255,0.08)]">
        <div
          ref={chatLogRef}
          className="h-52 sm:h-60 overflow-y-auto px-4 py-3 flex flex-col gap-2.5 font-mono-code text-xs sm:text-sm"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[88%] rounded-xl px-3.5 py-2 border ${
                msg.sender === 'KAI'
                  ? 'self-end border-cyan-500/40 bg-cyan-950/35 text-cyan-100'
                  : msg.isFailure
                  ? 'self-start border-rose-500/60 bg-rose-950/45 text-rose-200'
                  : 'self-start border-pink-400/35 bg-pink-950/25 text-pink-100'
              }`}
            >
              <span
                className={`text-[10px] font-bold tracking-wider mb-0.5 ${
                  msg.sender === 'KAI'
                    ? 'text-cyan-400'
                    : msg.isFailure
                    ? 'text-rose-400'
                    : 'text-pink-300'
                }`}
              >
                {msg.sender === 'KAI' ? 'KAI' : 'HERZ'}
              </span>
              <span className="leading-relaxed">{msg.text}</span>
            </div>
          ))}

          {isTyping && (
            <div className="self-start rounded-xl px-3.5 py-2 border border-pink-400/25 bg-pink-950/15 text-pink-200/80 text-xs">
              HERZ antwortet…
            </div>
          )}
        </div>

        {/* Dynamic context-aware quick-reply prompts */}
        {phase !== 'offline' && (
          <div className="flex flex-wrap gap-2 px-4 py-2 border-t border-cyan-500/15 bg-black/35">
            {contextualReplies.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isTyping}
                onClick={() => sendUserMessage(prompt)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono-code border border-cyan-500/30 bg-[#081224] text-cyan-200/90 hover:border-cyan-400 hover:bg-cyan-950/50 transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Chat Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-4 py-3 border-t border-cyan-500/25 bg-[#02060e]"
        >
          <span className="font-mono-code text-cyan-400 font-bold select-none">&gt;</span>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={phase === 'offline'}
            placeholder={
              phase === 'offline'
                ? 'Keine Verbindung zu HERZ…'
                : 'Antworte ihr und drücke Enter…'
            }
            className="flex-1 bg-transparent text-xs sm:text-sm font-mono-code text-cyan-100 placeholder:text-slate-500 outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={phase === 'offline' || isTyping || !inputText.trim()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold font-orbitron tracking-wider bg-[#00f2ff] text-black hover:brightness-110 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            <span>SENDEN</span>
          </button>
        </form>
      </div>
    </div>
  );
};
