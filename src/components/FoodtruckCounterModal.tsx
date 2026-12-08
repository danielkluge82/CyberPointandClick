import React, { useState, useEffect } from 'react';
import { ArrowLeft, UtensilsCrossed } from 'lucide-react';
import { tronSounds } from '../utils/soundEffects';

export type FoodtruckOrderId = 'circuit-ramen' | 'glitch-gyoza' | 'neon-bao';

interface MenuItemDef {
  id: FoodtruckOrderId;
  name: string;
  price: string;
  chefLine: string;
  eatLine: string;
}

const MENU_ITEMS: MenuItemDef[] = [
  {
    id: 'circuit-ramen',
    name: 'CIRCUIT RAMEN',
    price: '12 CR',
    chefLine: '„Eine Schüssel glühende Circuit Ramen! Frisch aus der Neon-Pfanne – pass auf, die Brühe hat 900 Volt.“',
    eatLine: 'Du schlürfst die leuchtenden Synth-Nudeln. Scharf, salzig und genau richtig für eine lange Hafennacht!',
  },
  {
    id: 'glitch-gyoza',
    name: 'GLITCH GYOZA',
    price: '9 CR',
    chefLine: '„Sechs knusprige Glitch Gyoza mit Cyan-Ingwer-Dip! Kommen sofort heiß auf die Theke.“',
    eatLine: 'Knusprig angebraten mit leicht prickelnder Chili-Note. Deine Cyberware-Sensoren schnurren zufrieden.',
  },
  {
    id: 'neon-bao',
    name: 'NEON BAO',
    price: '8 CR',
    chefLine: '„Drei gedämpfte Neon Bao mit Magenta-Glasur! Bester Snack zwischen zwei Container-Schichten.“',
    eatLine: 'Fluffig, dampfend und überraschend würzig. Der Koch versteht sein Handwerk!',
  },
];

interface FoodtruckCounterModalProps {
  onClose: () => void;
  onOrderComplete?: (itemName: string, message: string) => void;
}

export const FoodtruckCounterModal: React.FC<FoodtruckCounterModalProps> = ({
  onClose,
  onOrderComplete,
}) => {
  const [hoveredTarget, setHoveredTarget] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<FoodtruckOrderId | null>(null);
  const [speaker, setSpeaker] = useState<string>('CYBER-KOCH // BESTELLFENSTER');
  const [message, setMessage] = useState<string>(
    '„Nabend, Choom! Klick rechts auf die Menütafel für eine Bestellung oder sprich mich direkt an.“'
  );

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

  const handleOrder = (item: MenuItemDef) => {
    tronSounds.playHologramBoot();
    setActiveOrder(item.id);
    setSpeaker(`CYBER-KOCH // ${item.name}`);
    setMessage(item.chefLine);
    onOrderComplete?.(item.name, item.chefLine);
  };

  const handleChefClick = () => {
    tronSounds.playBeep();
    setSpeaker('CYBER-KOCH // BESTELLFENSTER');
    if (activeOrder) {
      const current = MENU_ITEMS.find((m) => m.id === activeOrder);
      setMessage(
        `„Lass es dir schmecken! ${current?.name ?? 'Dein Essen'} steht direkt vor dir auf der Theke – oder willst du noch was von der Tafel?“`
      );
    } else {
      setMessage(
        '„Heute frisch im Angebot: Circuit Ramen, Glitch Gyoza und Neon Bao. Die Hafenarbeiter schwören drauf – klick einfach auf die Tafel rechts!“'
      );
    }
  };

  const handlePanClick = () => {
    tronSounds.playLaserScan();
    setSpeaker('KAI // ANALYSE');
    setMessage(
      'Auf dem Induktionsring brutzelt Neon-Brühe in einer dampfenden Pfanne. Der Geruch nach geröstetem Sesam und Ozon liegt in der Luft.'
    );
  };

  const handleServedDishClick = () => {
    if (!activeOrder) return;
    const item = MENU_ITEMS.find((m) => m.id === activeOrder);
    if (!item) return;
    tronSounds.playTick(840);
    setSpeaker(`KAI // ${item.name}`);
    setMessage(item.eatLine);
  };

  const activeOrderDef = activeOrder ? MENU_ITEMS.find((m) => m.id === activeOrder) : null;

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col bg-[#03060e]/95 backdrop-blur-sm p-3 sm:p-4 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 pb-2.5 mb-2 border-b border-cyan-500/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg border border-pink-500/50 bg-pink-950/40 flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-4 h-4 text-pink-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-orbitron font-bold text-white tracking-wider truncate">
              CYBER FOOD // EGO-BESTELLUNG AM TRESEN
            </h2>
            <p className="text-[11px] font-mono-code text-cyan-300/80 truncate">
              Hafen-Kai · Klicke auf die Menütafel rechts oder auf den Koch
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
          <span>Zurück zum Kai</span>
        </button>
      </div>

      {/* Main SVG Ego Counter Scene */}
      <div className="relative flex-1 min-h-0 rounded-xl border border-cyan-500/35 bg-[#05080f] overflow-hidden flex items-center justify-center shadow-[inset_0_0_30px_rgba(0,242,255,0.08)]">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" className="w-full h-full block">
          <defs>
            <style>{`
              @keyframes ft-steam-rise {
                0% { transform: translateY(4px); opacity: 0.55; }
                50% { transform: translateY(-6px); opacity: 0.9; }
                100% { transform: translateY(4px); opacity: 0.55; }
              }
              .ft-ego-steam {
                animation: ft-steam-rise 3.2s ease-in-out infinite;
              }
            `}</style>
            <linearGradient id="ft-ego-bgGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05080f" />
              <stop offset="100%" stopColor="#0b1320" />
            </linearGradient>

            <linearGradient id="ft-ego-interiorGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071521" />
              <stop offset="100%" stopColor="#0d1e2d" />
            </linearGradient>

            <linearGradient id="ft-ego-counterGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#141d2b" />
              <stop offset="100%" stopColor="#0b1018" />
            </linearGradient>

            <filter id="ft-ego-glowCyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="ft-ego-glowPink" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id="ft-ego-steamGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. HINTERGRUND */}
          <rect width="1200" height="750" fill="url(#ft-ego-bgGrad)" />
          <g fill="#080e1a">
            <rect x="0" y="60" width="120" height="690" />
            <rect x="1080" y="30" width="120" height="720" />
            <rect x="140" y="20" width="920" height="80" />
          </g>
          <g fill="#12243a" opacity="0.6">
            <rect x="25" y="110" width="18" height="6" />
            <rect x="55" y="110" width="18" height="6" />
            <rect x="25" y="150" width="18" height="6" />
            <rect x="1115" y="90" width="18" height="6" />
            <rect x="1145" y="130" width="18" height="6" />
          </g>
          <line x1="0" y1="520" x2="140" y2="520" stroke="#00f0ff" strokeWidth="2" filter="url(#ft-ego-glowCyan)" />
          <line x1="1060" y1="520" x2="1200" y2="520" stroke="#00f0ff" strokeWidth="2" filter="url(#ft-ego-glowCyan)" />

          {/* 2. FOODTRUCK GEHÄUSE */}
          <rect x="150" y="55" width="900" height="695" rx="35" fill="#090d14" stroke="#182232" strokeWidth="4" />

          {/* Außen-Leiterbahnen & Knotenpunkte (Cyan) */}
          <g fill="none" stroke="#00f0ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#ft-ego-glowCyan)">
            <path d="M 150 220 L 210 220 L 245 270 L 245 560 L 200 610 L 200 750" />
            <path d="M 150 380 L 195 380 L 215 410 L 215 750" />
            <path d="M 1050 200 L 990 200 L 955 250 L 955 540 L 1000 590 L 1000 750" />
            <path d="M 1050 340 L 1010 340 L 985 375 L 985 750" />
            <circle cx="210" cy="220" r="3.5" fill="#090d14" />
            <circle cx="195" cy="380" r="3.5" fill="#090d14" />
            <circle cx="990" cy="200" r="3.5" fill="#090d14" />
            <circle cx="1010" cy="340" r="3.5" fill="#090d14" />
          </g>

          {/* Außen-Leiterbahnen (Pink/Magenta) */}
          <g fill="none" stroke="#ff1e6e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#ft-ego-glowPink)">
            <path d="M 180 55 L 180 180 L 225 230 L 225 530" />
            <path d="M 1020 55 L 1020 160 L 975 210 L 975 510" />
            <circle cx="225" cy="530" r="3.5" fill="#090d14" />
            <circle cx="975" cy="510" r="3.5" fill="#090d14" />
          </g>

          {/* 3. BESTELLFENSTER (Innenraum) */}
          <rect x="270" y="135" width="660" height="365" rx="16" fill="url(#ft-ego-interiorGrad)" stroke="#1e2a3a" strokeWidth="6" />

          {/* Seitenfenster & Rückwand-Struktur */}
          <polygon points="275,165 335,195 335,415 275,455" fill="#050c14" stroke="#182636" strokeWidth="2" />
          <line x1="335" y1="195" x2="740" y2="195" stroke="#162536" strokeWidth="2" />

          {/* Innenbeleuchtung oben & hinten (Cyan) */}
          <line x1="360" y1="160" x2="720" y2="160" stroke="#00f0ff" strokeWidth="5" strokeLinecap="round" filter="url(#ft-ego-glowCyan)" />
          <line x1="335" y1="240" x2="730" y2="240" stroke="#00f0ff" strokeWidth="2.5" opacity="0.8" filter="url(#ft-ego-glowCyan)" />

          {/* Arbeitsfläche hinten & Küchenutensilien */}
          <path d="M 330 430 L 380 390 L 710 390 L 740 430" fill="none" stroke="#ff1e6e" strokeWidth="3.5" filter="url(#ft-ego-glowPink)" />
          <g fill="#162231" stroke="#26374d" strokeWidth="1.5">
            <rect x="375" y="362" width="16" height="26" rx="2" />
            <rect x="396" y="368" width="14" height="20" rx="2" />
            <line x1="380" y1="350" x2="383" y2="362" stroke="#3c526e" strokeWidth="2" />
            <line x1="387" y1="348" x2="386" y2="362" stroke="#3c526e" strokeWidth="2" />
          </g>
          <g fill="#162231" stroke="#26374d" strokeWidth="1.5">
            <rect x="665" y="366" width="12" height="22" rx="2" />
            <rect x="682" y="366" width="12" height="22" rx="2" />
            <line x1="671" y1="360" x2="671" y2="366" stroke="#00f0ff" strokeWidth="2" />
            <line x1="688" y1="360" x2="688" y2="366" stroke="#ff1e6e" strokeWidth="2" />
          </g>

          {/* Menütafel rechts im Fenster (interaktiv!) */}
          <rect x="755" y="155" width="160" height="325" fill="#060b12" opacity="0.9" stroke="#152233" strokeWidth="1.5" />
          <text
            x="772"
            y="188"
            fontFamily="'Courier New', Courier, monospace"
            fontWeight="bold"
            fontSize="14"
            fill="#ff1e6e"
            letterSpacing="2"
          >
            MENÜ // BESTELLEN
          </text>
          <line x1="772" y1="205" x2="895" y2="205" stroke="#ff1e6e" strokeWidth="1.5" opacity="0.7" />
          {MENU_ITEMS.map((item, idx) => {
            const yText = 240 + idx * 40;
            const isHovered = hoveredTarget === item.id;
            const isOrdered = activeOrder === item.id;
            return (
              <g
                key={item.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredTarget(item.id)}
                onMouseLeave={() => setHoveredTarget(null)}
                onClick={() => handleOrder(item)}
              >
                <rect
                  x="761"
                  y={yText - 23}
                  width="148"
                  height="32"
                  rx="4"
                  fill={isOrdered ? 'rgba(255, 30, 110, 0.2)' : isHovered ? 'rgba(0, 240, 255, 0.14)' : 'transparent'}
                  stroke={isOrdered ? '#ff1e6e' : isHovered ? '#00f0ff' : 'transparent'}
                  strokeWidth="1.4"
                />
                <text
                  x="772"
                  y={yText}
                  fontFamily="'Courier New', Courier, monospace"
                  fontWeight="bold"
                  fontSize="17"
                  fill={isHovered || isOrdered ? '#ffffff' : '#00f0ff'}
                  filter="url(#ft-ego-glowCyan)"
                  letterSpacing="0.8"
                >
                  {item.name}
                </text>
              </g>
            );
          })}
          <line x1="772" y1="345" x2="895" y2="345" stroke="#00f0ff" strokeWidth="1.5" opacity="0.5" />
          <text
            x="772"
            y="372"
            fontFamily="'Courier New', Courier, monospace"
            fontSize="12"
            fill="#64748b"
          >
            KLICK ZUM BESTELLEN
          </text>

          {/* 4. DER CYBERPUNK-KOCH (interaktiv!) */}
          <g
            id="ft-ego-chef"
            className="cursor-pointer"
            onMouseEnter={() => setHoveredTarget('chef')}
            onMouseLeave={() => setHoveredTarget(null)}
            onClick={handleChefClick}
          >
            {/* Hals & Kragenbereich */}
            <path d="M 524 252 L 522 276 L 548 276 L 546 252 Z" fill="#735b50" />
            <path d="M 524 255 Q 535 263 546 255 L 546 263 Q 535 269 524 263 Z" fill="#4f3d35" opacity="0.55" />

            {/* Kapuzen-Rückseite */}
            <path d="M 498 272 C 492 242 505 232 535 232 C 565 232 578 242 572 272 Z" fill="#0b1017" />

            {/* Oberkörper */}
            <path
              d="M 480 282 C 496 271 516 269 535 269 C 554 269 574 271 590 282 L 584 395 L 486 395 Z"
              fill="#121924"
              stroke={hoveredTarget === 'chef' ? '#00f0ff' : '#222f40'}
              strokeWidth="2"
            />
            <line x1="535" y1="276" x2="535" y2="395" stroke="#1e2a3a" strokeWidth="2.5" />
            <path d="M 515 271 L 524 315 L 524 395" fill="none" stroke="#1a2433" strokeWidth="1.5" />
            <path d="M 555 271 L 546 315 L 546 395" fill="none" stroke="#1a2433" strokeWidth="1.5" />

            {/* Hoher Tech-Kragen */}
            <path d="M 505 268 L 522 284 L 535 276 L 548 284 L 565 268 L 558 258 L 535 270 L 512 258 Z" fill="#16202e" stroke="#2a3a4f" strokeWidth="1.5" />

            {/* Neon-Akzente auf der Jacke */}
            <path d="M 507 265 L 522 280 L 548 280 L 563 265" fill="none" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" filter="url(#ft-ego-glowCyan)" />
            <path d="M 488 288 L 502 325 L 498 388" fill="none" stroke="#ff1e6e" strokeWidth="2.2" strokeLinecap="round" filter="url(#ft-ego-glowPink)" />
            <path d="M 582 288 L 568 325 L 572 388" fill="none" stroke="#ff1e6e" strokeWidth="2.2" strokeLinecap="round" filter="url(#ft-ego-glowPink)" />

            {/* Arme */}
            <path d="M 482 286 C 466 312 464 342 474 368 L 496 406" fill="none" stroke="#121924" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 588 286 C 604 312 606 342 596 368 L 574 406" fill="none" stroke="#121924" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 476 296 C 466 322 466 345 478 370" fill="none" stroke="#ff1e6e" strokeWidth="2" strokeLinecap="round" filter="url(#ft-ego-glowPink)" />
            <path d="M 594 296 C 604 322 604 345 592 370" fill="none" stroke="#ff1e6e" strokeWidth="2" strokeLinecap="round" filter="url(#ft-ego-glowPink)" />

            {/* Hände & Essstäbchen */}
            <circle cx="497" cy="407" r="8" fill="#8f7568" />
            <circle cx="573" cy="407" r="8" fill="#8f7568" />
            <line x1="493" y1="404" x2="526" y2="420" stroke="#7c8ea6" strokeWidth="2" strokeLinecap="round" />
            <line x1="499" y1="402" x2="530" y2="417" stroke="#7c8ea6" strokeWidth="2" strokeLinecap="round" />

            {/* Kopf & Gesicht */}
            <path
              d="M 505 262 C 496 238 498 192 535 192 C 572 192 574 238 565 262 L 556 254 C 562 234 560 202 535 202 C 510 202 508 234 514 254 Z"
              fill="#131b26"
              stroke={hoveredTarget === 'chef' ? '#00f0ff' : '#263447'}
              strokeWidth="1.8"
            />
            <path d="M 513 252 C 508 232 510 202 535 202 C 560 202 562 232 557 252" fill="none" stroke="#ff1e6e" strokeWidth="1.8" opacity="0.85" filter="url(#ft-ego-glowPink)" />
            <path d="M 513 216 L 514 236 C 515 247 525 256 535 257 C 545 256 555 247 556 236 L 557 216 Z" fill="#967a6c" />
            <path d="M 535 224 L 533 235 L 537 236" fill="none" stroke="#6e564a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 526 244 Q 535 242 544 244" fill="none" stroke="#523b31" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 530 248 Q 535 250 540 248" fill="none" stroke="#6e564a" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 511 215 L 559 215 L 556 225 L 538 225 L 535 222 L 532 225 L 514 225 Z" fill="#070d14" stroke="#00f0ff" strokeWidth="1.5" filter="url(#ft-ego-glowCyan)" />
            <line x1="516" y1="220" x2="531" y2="220" stroke="#00f0ff" strokeWidth="2.2" strokeLinecap="round" filter="url(#ft-ego-glowCyan)" />
          </g>

          {/* 5. KOCHFELD, BESTECK & PFANNE (interaktiv!) */}
          <g
            id="ft-ego-pan"
            className="cursor-pointer"
            onMouseEnter={() => setHoveredTarget('pan')}
            onMouseLeave={() => setHoveredTarget(null)}
            onClick={handlePanClick}
          >
            <polygon
              points="462,426 608,426 618,452 452,452"
              fill="#0b1018"
              stroke={hoveredTarget === 'pan' ? '#00f0ff' : '#1e2a3a'}
              strokeWidth="2"
            />
            <ellipse cx="535" cy="437" rx="64" ry="13" fill="none" stroke="#ff1e6e" strokeWidth="3" filter="url(#ft-ego-glowPink)" />

            <g stroke="#4a5c73" strokeWidth="2.5" strokeLinecap="round">
              <line x1="415" y1="436" x2="432" y2="448" />
              <line x1="421" y1="434" x2="438" y2="446" />
              <line x1="444" y1="435" x2="452" y2="448" />
            </g>

            <path d="M 488 422 L 498 436 L 572 436 L 582 422 Z" fill="#1b2432" />
            <ellipse cx="535" cy="422" rx="47" ry="9" fill="#0d131c" stroke="#37465b" strokeWidth="2" />
            <line x1="580" y1="422" x2="625" y2="412" stroke="#1b2432" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="535" cy="422" rx="34" ry="5" fill="#ff1e6e" filter="url(#ft-ego-glowPink)" />

            <g className="ft-ego-steam pointer-events-none">
              <path d="M 515 412 Q 505 385 520 360 T 515 315" fill="none" stroke="url(#ft-ego-steamGrad)" strokeWidth="14" strokeLinecap="round" />
              <path d="M 550 412 Q 562 380 545 355 T 555 310" fill="none" stroke="url(#ft-ego-steamGrad)" strokeWidth="12" strokeLinecap="round" />
            </g>
          </g>

          {/* 6. GEÖFFNETE FENSTERKLAPPE OBEN */}
          <path d="M 245 105 L 955 105 L 930 135 L 270 135 Z" fill="#0c121b" stroke="#182232" strokeWidth="2" />
          <line x1="235" y1="105" x2="965" y2="105" stroke="#ff1e6e" strokeWidth="4" strokeLinecap="round" filter="url(#ft-ego-glowPink)" />
          <line x1="255" y1="108" x2="285" y2="270" stroke="#1d2736" strokeWidth="5" />
          <line x1="945" y1="108" x2="915" y2="270" stroke="#1d2736" strokeWidth="5" />

          {/* 7. DIE THEKE (Vordergrund) */}
          <polygon points="270,500 930,500 990,565 210,565" fill="url(#ft-ego-counterGrad)" stroke="#1e293b" strokeWidth="2" />
          <rect x="210" y="565" width="780" height="16" rx="4" fill="#090d14" />
          <line x1="212" y1="572" x2="988" y2="572" stroke="#ff1e6e" strokeWidth="5" strokeLinecap="round" filter="url(#ft-ego-glowPink)" />

          {/* Bestelltes Gericht auf der Theke zwischen Kai's Händen */}
          {activeOrder === 'circuit-ramen' && (
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredTarget('dish')}
              onMouseLeave={() => setHoveredTarget(null)}
              onClick={handleServedDishClick}
            >
              <ellipse cx="600" cy="542" rx="54" ry="14" fill="#04080f" stroke="#00f0ff" strokeWidth="1.8" filter="url(#ft-ego-glowCyan)" />
              <path d="M 550 516 L 560 542 Q 600 554 640 542 L 650 516 Z" fill="#0a1624" stroke="#00f0ff" strokeWidth="2.2" />
              <ellipse cx="600" cy="516" rx="50" ry="12" fill="#130816" stroke="#ff1e6e" strokeWidth="2" filter="url(#ft-ego-glowPink)" />
              <path d="M 566 515 Q 585 508 602 516 T 634 514" fill="none" stroke="#00f0ff" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="615" y1="513" x2="665" y2="495" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="622" y1="517" x2="669" y2="501" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {activeOrder === 'glitch-gyoza' && (
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredTarget('dish')}
              onMouseLeave={() => setHoveredTarget(null)}
              onClick={handleServedDishClick}
            >
              <polygon points="535,532 665,532 652,548 548,548" fill="#091320" stroke="#00f0ff" strokeWidth="2" filter="url(#ft-ego-glowCyan)" />
              <ellipse cx="572" cy="526" rx="16" ry="8" fill="#e2b478" stroke="#ff1e6e" strokeWidth="1.5" />
              <ellipse cx="600" cy="523" rx="16" ry="8" fill="#e2b478" stroke="#ff1e6e" strokeWidth="1.5" />
              <ellipse cx="628" cy="526" rx="16" ry="8" fill="#e2b478" stroke="#ff1e6e" strokeWidth="1.5" />
              <ellipse cx="586" cy="532" rx="16" ry="8" fill="#d9a566" stroke="#00f0ff" strokeWidth="1.4" />
              <ellipse cx="614" cy="532" rx="16" ry="8" fill="#d9a566" stroke="#00f0ff" strokeWidth="1.4" />
            </g>
          )}

          {activeOrder === 'neon-bao' && (
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredTarget('dish')}
              onMouseLeave={() => setHoveredTarget(null)}
              onClick={handleServedDishClick}
            >
              <ellipse cx="600" cy="536" rx="58" ry="14" fill="#091320" stroke="#ff1e6e" strokeWidth="2" filter="url(#ft-ego-glowPink)" />
              <path d="M 558 532 C 558 508, 594 508, 594 532 Z" fill="#f1f5f9" stroke="#00f0ff" strokeWidth="1.8" />
              <path d="M 584 534 C 584 508, 622 508, 622 534 Z" fill="#f8fafc" stroke="#ff1e6e" strokeWidth="1.8" />
              <path d="M 608 532 C 608 510, 642 510, 642 532 Z" fill="#f1f5f9" stroke="#00f0ff" strokeWidth="1.8" />
            </g>
          )}

          {/* 8. EGO-PERSPEKTIVE: HÄNDE & UNTERARME */}
          <g id="ft-ego-leftArm">
            <path d="M 260 750 L 365 568 L 435 568 L 350 750 Z" fill="#0d1117" />
            <path d="M 365 568 C 362 542 375 524 398 524 C 418 524 434 536 438 556 L 435 568 Z" fill="#8f7568" />
            <path d="M 382 526 L 382 545 M 398 524 L 398 545 M 414 527 L 413 546" stroke="#6b5449" strokeWidth="2" strokeLinecap="round" />
            <path d="M 378 552 Q 398 549 418 553" fill="none" stroke="#7a6256" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          <g id="ft-ego-rightArm">
            <path d="M 940 750 L 835 568 L 765 568 L 850 750 Z" fill="#0d1117" />
            <path d="M 835 568 C 838 542 825 524 802 524 C 782 524 766 536 762 556 L 765 568 Z" fill="#8f7568" />
            <path d="M 818 526 L 818 545 M 802 524 L 802 545 M 786 527 L 787 546" stroke="#6b5449" strokeWidth="2" strokeLinecap="round" />
            <path d="M 822 552 Q 802 549 782 553" fill="none" stroke="#7a6256" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </svg>

        {/* Subtle Hover Label inside Viewport */}
        {hoveredTarget && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-none px-3 py-1 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-[11px] font-mono-code text-cyan-100 shadow-[0_0_12px_rgba(0,240,255,0.28)] whitespace-nowrap">
            {hoveredTarget === 'chef'
              ? 'Ansprechen: Cyber-Koch'
              : hoveredTarget === 'pan'
              ? 'Ansehen: Neon-Kochfeld'
              : hoveredTarget === 'dish' && activeOrderDef
              ? `Probieren: ${activeOrderDef.name}`
              : `Bestellen: ${MENU_ITEMS.find((m) => m.id === hoveredTarget)?.name ?? ''}`}
          </div>
        )}
      </div>

      {/* Bottom Dialogue & Quick Order Strip */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg border border-cyan-500/25 bg-[#060c19]/90">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-orbitron font-bold text-pink-400 tracking-wider">
            {speaker}
          </div>
          <div className="text-xs font-mono-code text-slate-200 truncate sm:whitespace-normal">
            {message}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOrder(item)}
              className={`px-2.5 py-1 rounded border text-[10px] font-mono-code transition-colors cursor-pointer ${
                activeOrder === item.id
                  ? 'border-pink-400 bg-pink-950/60 text-pink-100 font-bold'
                  : 'border-cyan-500/40 bg-cyan-950/30 text-cyan-200 hover:border-cyan-300'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
