/**
 * 8 Frames of TRON 3D Wireframe Earth provided by user.
 * Each frame represents a 45-degree rotation step around the Y-axis.
 */

export interface EarthFrameElement {
  type: 'circle' | 'line' | 'path';
  props: Record<string, string | number>;
}

export interface EarthFrameData {
  frameNumber: number;
  label: string;
  angleDeg: number;
  elements: EarthFrameElement[];
}

export const EARTH_FRAMES: EarthFrameData[] = [
  {
    frameNumber: 1,
    label: "0° (Prime Meridian)",
    angleDeg: 0,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'line', props: { x1: 200, y1: 50, x2: 200, y2: 350, strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 2,
    label: "45° (East Step 1)",
    angleDeg: 45,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 3,
    label: "90° (Quarter Turn)",
    angleDeg: 90,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'line', props: { x1: 200, y1: 50, x2: 200, y2: 350, strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 4,
    label: "135° (East Step 3)",
    angleDeg: 135,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 5,
    label: "180° (Antipode)",
    angleDeg: 180,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'line', props: { x1: 200, y1: 50, x2: 200, y2: 350, strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 6,
    label: "225° (West Step 3)",
    angleDeg: 225,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 7,
    label: "270° (Three-Quarter Turn)",
    angleDeg: 270,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'line', props: { x1: 200, y1: 50, x2: 200, y2: 350, strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 75.0 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 129.90 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  },
  {
    frameNumber: 8,
    label: "315° (West Step 1)",
    angleDeg: 315,
    elements: [
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "url(#sphereShade)", strokeWidth: 2 } },
      { type: 'path', props: { d: "M 125.0 329.90 A 75.0 18.75 0 0 0 275.0 329.90", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 275.0 A 129.90 32.47 0 0 0 329.90 275.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 50.0 200.0 A 150.0 37.5 0 0 0 350.0 200.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 70.09 125.0 A 129.90 32.47 0 0 0 329.90 125.0", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 125.0 70.09 A 75.0 18.75 0 0 0 275.0 70.09", strokeWidth: 1, opacity: 0.6 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 0 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 144.88 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 106.06 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'path', props: { d: "M 200 50 A 38.82 150 0 0 1 200 350", strokeWidth: 1.5, opacity: 0.8 } },
      { type: 'circle', props: { cx: 200, cy: 200, r: 150, fill: "none", strokeWidth: 3, opacity: 0.5 } }
    ]
  }
];

export interface PhysicsFact {
  id: string;
  title: string;
  subTitle: string;
  equation?: string;
  category: 'Kinematik' | 'Kräfte' | 'Thermodynamik' | 'Elektromagnetismus';
  description: string;
  adventureClue: string;
  coordinates: { x: number; y: number };
}

export const EARTH_PHYSICS_POINTS: PhysicsFact[] = [
  {
    id: 'coriolis',
    title: 'Corioliskraft & Erdrotation',
    subTitle: 'Trägheitskraft in rotierenden Bezugssystemen',
    equation: 'F_C = -2m (ω × v)',
    category: 'Kräfte',
    description: 'Weil sich die Erde in 24h einmal um ihre Achse dreht, bewegt sich der Äquator mit ~1670 km/h, während die Pole stillstehen. Luftmassen werden auf der Nordhalbkugel nach rechts abgelenkt – die Ursache für Wirbelstürme!',
    adventureClue: 'Gegenstände, die nach Norden geschossen werden, scheinen nach Osten abzudriften. Nutze dies, um Schalter im TRON-Grid über Entfernungen zu treffen.',
    coordinates: { x: 260, y: 130 }
  },
  {
    id: 'centrifugal',
    title: 'Fliehkraft am Äquator',
    subTitle: 'Warum wiegt man am Äquator ca. 0,5% weniger?',
    equation: 'F_z = m · ω² · R',
    category: 'Kräfte',
    description: 'Durch die Zentrifugalkraft der Erdrotation wirkt am Äquator eine nach außen gerichtete Beschleunigung von ~0,034 m/s². Zusammen mit der Erdabplattung bist du am Äquator spürbar leichter als an den Polen.',
    adventureClue: 'Eine schwere Tron-Energiezelle lässt sich am Äquator-Terminal mit weniger Aufwand anheben.',
    coordinates: { x: 345, y: 200 }
  },
  {
    id: 'geodynamo',
    title: 'Geodynamo & Magnetfeld',
    subTitle: 'Flüssiges Eisen im Erdkern schützt vor Sonnenwind',
    equation: '∇ × B = μ₀ J',
    category: 'Elektromagnetismus',
    description: 'Konvektionsströme aus geschmolzenem Eisen im äußeren Erdkern erzeugen über elektromagnetische Induktion das globale Magnetfeld. Ohne dieses Schild würde die Atmosphäre von Sonnenpartikeln erodiert.',
    adventureClue: 'Folge den magnetischen Feldlinien mit deinem Kompass-Diskus, um unsichtbare Kraftfelder im Grid zu umgehen.',
    coordinates: { x: 200, y: 55 }
  },
  {
    id: 'albedo',
    title: 'Albedo & Strahlungshaushalt',
    subTitle: 'Reflexion des Sonnenlichts an Eis und Wolken',
    equation: 'α = Φ_reflektiert / Φ_einfallend',
    category: 'Thermodynamik',
    description: 'Die durchschnittliche Albedo der Erde liegt bei ~0,30 (30% des Sonnenlichts wird sofort reflektiert). Helles Polareis hat eine Albedo bis zu 0,85, dunkle Ozeane nur etwa 0,06.',
    adventureClue: 'Richte Lichtstrahlen auf hochreflektierende Eisvektoren, um Solar-Empfänger in dunklen Schluchten aufzuladen.',
    coordinates: { x: 140, y: 80 }
  }
];
