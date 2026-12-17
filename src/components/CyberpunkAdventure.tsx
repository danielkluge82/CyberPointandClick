import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Protagonist,
  ProtagonistFishingPhase,
  ProtagonistFishingTool,
} from './Protagonist';
import {
  NeonStreetScene,
  CafeForegroundOverlay,
  SCENE_HOTSPOTS,
  SceneHotspotId,
} from './NeonStreetScene';
import { CityMapModal, CityDistrictId } from './CityMapModal';
import { CyberTaxiOverlay } from './CyberTaxiOverlay';
import {
  HarborScene,
  HarborRailingForegroundOverlay,
  HarborFishingLineOverlay,
  HarborFishingCatchKind,
  HARBOR_HOTSPOTS,
  HarborHotspotId,
} from './HarborScene';
import { FoodtruckCounterModal } from './FoodtruckCounterModal';
import { ShopNoteModal } from './ShopNoteModal';
import { HoloPanelModal } from './HoloPanelModal';
import { RainOverlay } from './RainOverlay';
import { CafeScene, CAFE_HOTSPOTS, CafeHotspotId } from './CafeScene';
import {
  GasseScene,
  GasseKartonForegroundOverlay,
  GASSE_HOTSPOTS,
  GasseHotspotId,
} from './GasseScene';
import { LobbyScene, LOBBY_HOTSPOTS, LobbyHotspotId, LobbyCameraMode } from './LobbyScene';
import {
  ElevatorScene,
  ELEVATOR_HOTSPOTS,
  ElevatorHotspotId,
  ElevatorFloorId,
} from './ElevatorScene';
import { ParkhausScene, PARKHAUS_HOTSPOTS, ParkhausHotspotId } from './ParkhausScene';
import {
  ParkhausInteriorScene,
  PARKHAUS_INTERIOR_HOTSPOTS,
  ParkhausInteriorHotspotId,
} from './ParkhausInteriorScene';
import {
  ApartmentScene,
  ApartmentFurnitureForegroundOverlay,
  APARTMENT_HOTSPOTS,
  ApartmentHotspotId,
} from './ApartmentScene';
import { NpcWoman } from './NpcWoman';
import { DeliveryRobotOverlay } from './DeliveryRobotOverlay';
import { ConversationModal, ActiveConversation } from './ConversationModal';
import { tronSounds } from '../utils/soundEffects';
import { backgroundMusic } from '../utils/backgroundMusic';
import {
  Eye,
  Hand,
  Radar,
  RotateCcw,
  KeyRound,
  Cable,
  FileText,
  CheckCircle2,
  ArrowLeft,
  Navigation,
  CloudRain,
  Music,
  VolumeX,
  Footprints,
  MessageCircle,
  Grab,
  DoorOpen,
  ZoomIn,
  ZoomOut,
  Maximize2,
  MapPin,
  ChevronDown,
} from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

export interface InventoryItem {
  id:
    | 'note-pin'
    | 'opto-cable'
    | 'grid-keycard'
    | 'crowbar'
    | 'rope'
    | 'magnet'
    | 'rod-stick'
    | 'magnet-line'
    | 'rod-with-line'
    | 'magnet-rod'
    | 'data-capsule';
  name: string;
  description: string;
  icon:
    | 'note'
    | 'cable'
    | 'keycard'
    | 'crowbar'
    | 'rope'
    | 'magnet'
    | 'stick'
    | 'magnet-line'
    | 'rod-line'
    | 'magnet-rod'
    | 'capsule';
}

const INVENTORY_ITEMS: Record<InventoryItem['id'], InventoryItem> = {
  'note-pin': {
    id: 'note-pin',
    name: 'Fund-Notiz',
    description:
      'Gelber Zettel vom Schaufenster: „Keycard gefunden, beim Nacht-Kiosk abgegeben. Abhol-PIN: 7742.“',
    icon: 'note',
  },
  'opto-cable': {
    id: 'opto-cable',
    name: 'Opto-Kabel',
    description: 'Ein intaktes Glasfaser-Brückenkabel aus der Wartungsklappe der Straßenlaterne.',
    icon: 'cable',
  },
  'grid-keycard': {
    id: 'grid-keycard',
    name: 'Grid-Keycard',
    description: 'Eine freigeschaltete Zugangs-ID vom Nacht-Kiosk. Könnte später im Hafen oder Konzern-Viertel nützlich sein.',
    icon: 'keycard',
  },
  crowbar: {
    id: 'crowbar',
    name: 'Brecheisen',
    description: 'Ein schweres Stahl-Brecheisen aus dem Neon-Mülleimer. Perfekt zum Aufhebeln schwerer Abdeckungen.',
    icon: 'crowbar',
  },
  rope: {
    id: 'rope',
    name: 'Kevlar-Seil',
    description:
      'Ein reißfestes Kevlar-Seil von der Hafenwinde. Lässt sich im Inventar mit dem Neodym-Magneten und dem Carbon-Stab verbinden.',
    icon: 'rope',
  },
  magnet: {
    id: 'magnet',
    name: 'Neodym-Magnet',
    description:
      'Ein superstarker Industrie-Neodym-Magnet. Mit einem Seil (und am besten einem Stock) kannst du damit an der Kaimauer angeln.',
    icon: 'magnet',
  },
  'rod-stick': {
    id: 'rod-stick',
    name: 'Carbon-Stab',
    description:
      'Ein leichter Teleskop-Stab aus Carbon. Perfekt als Angelrute, um sauber über das Hafengeländer zu reichen.',
    icon: 'stick',
  },
  'magnet-line': {
    id: 'magnet-line',
    name: 'Magnet-Leine',
    description:
      'Kevlar-Seil mit Neodym-Magnet. Damit kannst du direkt an der Kaimauer angeln – oder noch den Carbon-Stab für volle Reichweite anbringen!',
    icon: 'magnet-line',
  },
  'rod-with-line': {
    id: 'rod-with-line',
    name: 'Stab mit Seil',
    description:
      'Carbon-Stab mit aufgezogenem Kevlar-Seil. Verbinde ihn noch mit dem Neodym-Magneten zur fertigen Magnetangel!',
    icon: 'rod-line',
  },
  'magnet-rod': {
    id: 'magnet-rod',
    name: 'Magnetangel',
    description:
      'Komplette Cyber-Magnetangel aus Carbon-Stab, Kevlar-Seil und Neodym-Magnet! Wähle sie aus und klicke ins Hafenbecken an der Kaimauer.',
    icon: 'magnet-rod',
  },
  'data-capsule': {
    id: 'data-capsule',
    name: 'Datenkapsel',
    description:
      'Eine wasserdichte, cyan glimmende Konzern-Datenkapsel aus dem Hafenbecken. Ihr verschlüsselter Kern summt leise.',
    icon: 'capsule',
  },
};

// Walkable polygons in 1000x850 scene space
const WALKABLE_POLYGONS: Point[][] = [
  // 1. Upper-left street & sidewalk (behind Cafe & up to ROOMS entrance)
  [
    { x: 15, y: 270 },
    { x: 78, y: 240 },
    { x: 150, y: 272 },
    { x: 196, y: 314 },
    { x: 320, y: 401 },
    { x: 445, y: 490 },
    { x: 320, y: 625 },
    { x: 220, y: 445 },
    { x: 185, y: 465 },
    { x: 15, y: 350 },
  ],
  // 2. Main sidewalk (in front of Shop, Parking & Right Kiosk)
  [
    { x: 320, y: 408 },
    { x: 430, y: 450 },
    { x: 510, y: 502 },
    { x: 680, y: 452 },
    { x: 850, y: 402 },
    { x: 985, y: 368 },
    { x: 985, y: 422 },
    { x: 740, y: 492 },
    { x: 550, y: 560 },
    { x: 440, y: 495 },
  ],
  // 3. Central & right intersection
  [
    { x: 260, y: 520 },
    { x: 450, y: 485 },
    { x: 550, y: 550 },
    { x: 740, y: 480 },
    { x: 965, y: 405 },
    { x: 975, y: 575 },
    { x: 770, y: 645 },
    { x: 580, y: 715 },
    { x: 340, y: 635 },
  ],
  // 4. Foreground plaza (strictly below Cafe curve)
  [
    { x: 40, y: 695 },
    { x: 150, y: 712 },
    { x: 295, y: 686 },
    { x: 335, y: 630 },
    { x: 585, y: 705 },
    { x: 775, y: 635 },
    { x: 840, y: 720 },
    { x: 460, y: 805 },
    { x: 40, y: 755 },
  ],
];

// Walkable polygons in 1200x675 Harbor space (Main Pier road, crosswalk, quay & around Foodtruck)
const HARBOR_WALKABLE_POLYGONS: Point[][] = [
  [
    { x: 436, y: 436 },
    { x: 478, y: 435 },
    { x: 525, y: 436 },
    { x: 590, y: 433 },
    { x: 668, y: 422 },
    { x: 710, y: 421 },
    { x: 788, y: 410 },
    { x: 788, y: 404 },
    { x: 812, y: 404 },
    { x: 812, y: 412 },
    { x: 840, y: 419 },
    { x: 914, y: 410 },
    { x: 914, y: 433 },
    { x: 1015, y: 432 },
    { x: 1015, y: 414 },
    { x: 1135, y: 426 },
    { x: 1005, y: 460 },
    { x: 785, y: 510 },
    { x: 600, y: 472 },
    { x: 525, y: 456 },
    { x: 478, y: 448 },
    { x: 436, y: 441 },
  ],
];

const HARBOR_FOODTRUCK_BOX = { minX: 914, maxX: 1015, minY: 398, maxY: 432 };
const HARBOR_START_POS: Point = { x: 800, y: 422 };

// Walkable central/front floor inside Cyber-Café (800x800 SVG space, around tables & counter)
const CAFE_WALKABLE_POLYGONS: Point[][] = [
  [
    { x: 248, y: 545 },
    { x: 392, y: 545 },
    { x: 398, y: 598 },
    { x: 645, y: 702 },
    { x: 775, y: 668 },
    { x: 775, y: 780 },
    { x: 238, y: 780 },
    { x: 238, y: 635 },
  ],
];
const CAFE_START_POS: Point = { x: 268, y: 712 };

// Walkable ground polygon inside Seitengasse (1000x562 SVG space)
const GASSE_WALKABLE_POLYGONS: Point[][] = [
  [
    { x: 308, y: 424 },
    { x: 692, y: 424 },
    { x: 925, y: 554 },
    { x: 75, y: 554 },
  ],
];
const GASSE_START_POS: Point = { x: 500, y: 534 };

// Walkable floor polygon inside ROOMS Apartment Lobby (1200x675 SVG space)
const LOBBY_WALKABLE_POLYGONS: Point[][] = [
  [
    { x: 75, y: 545 },
    { x: 212, y: 505 },
    { x: 292, y: 496 },
    { x: 318, y: 472 },
    { x: 778, y: 472 },
    { x: 1125, y: 560 },
    { x: 1125, y: 656 },
    { x: 75, y: 656 },
  ],
];
const LOBBY_START_POS: Point = { x: 585, y: 610 };

// Walkable floor polygon inside the ROOMS Apartment Elevator (800x600 SVG space)
const ELEVATOR_WALKABLE_POLYGONS: Point[][] = [
  [
    { x: 202, y: 449 },
    { x: 488, y: 418 },
    { x: 612, y: 486 },
    { x: 715, y: 578 },
    { x: 92, y: 578 },
    { x: 184, y: 486 },
  ],
];
const ELEVATOR_START_POS: Point = { x: 350, y: 496 };

// Walkable sidewalk & tunnel polygons inside Parkhaus-Einfahrt (viewBox 45 60 810 1080)
const PARKHAUS_SIDEWALK_POLYGONS: Point[][] = [
  [
    { x: 92, y: 1028 },
    { x: 810, y: 1028 },
    { x: 810, y: 1126 },
    { x: 92, y: 1126 },
  ],
];
const PARKHAUS_OPEN_POLYGONS: Point[][] = [
  [
    { x: 92, y: 1028 },
    { x: 810, y: 1028 },
    { x: 810, y: 1126 },
    { x: 92, y: 1126 },
  ],
  [
    { x: 270, y: 1030 },
    { x: 348, y: 960 },
    { x: 552, y: 960 },
    { x: 655, y: 1030 },
  ],
];
const PARKHAUS_START_POS: Point = { x: 450, y: 1094 };

// Walkable aisle & open floor inside Parkhaus UG1 (1376x768 SVG space)
const PARKHAUS_INTERIOR_WALKABLE_POLYGONS: Point[][] = [
  // Center perspective drive aisle clearing inner & outer concrete pillars
  [
    { x: 470, y: 425 },
    { x: 645, y: 425 },
    { x: 965, y: 615 },
    { x: 260, y: 615 },
  ],
  // Open foreground floor apron across all empty bays
  [
    { x: 75, y: 610 },
    { x: 1300, y: 610 },
    { x: 1320, y: 752 },
    { x: 55, y: 752 },
  ],
];
const PARKHAUS_INTERIOR_START_POS: Point = { x: 640, y: 710 };

// Walkable floor polygons inside Kai's Apartment (1200x800 SVG space, around dining set & left sideboard)
const APARTMENT_WALKABLE_POLYGONS: Point[][] = [
  // Back corridor behind dining table & chairs
  [
    { x: 195, y: 616 },
    { x: 643, y: 568 },
    { x: 1145, y: 598 },
    { x: 1145, y: 642 },
    { x: 195, y: 642 },
  ],
  // Left walkway (between sideboard/wall & left chair)
  [
    { x: 52, y: 636 },
    { x: 312, y: 636 },
    { x: 312, y: 782 },
    { x: 52, y: 782 },
  ],
  // Right walkway (between right chair & right wall/console)
  [
    { x: 948, y: 598 },
    { x: 1155, y: 604 },
    { x: 1155, y: 782 },
    { x: 948, y: 782 },
  ],
  // Front foreground floor (in front of table & chairs)
  [
    { x: 52, y: 712 },
    { x: 1155, y: 712 },
    { x: 1155, y: 782 },
    { x: 52, y: 782 },
  ],
];
const APARTMENT_START_POS: Point = { x: 256, y: 738 };
const APARTMENT_NAV_NODES: Point[] = [
  { x: 268, y: 628 },
  { x: 985, y: 626 },
  { x: 268, y: 730 },
  { x: 985, y: 730 },
];

// Connected Downtown street & sidewalk waypoints so Kai walks around building corners cleanly
const DOWNTOWN_NAV_NODES: Point[] = [
  { x: 116, y: 278 }, // Upper-left street in front of ROOMS door
  { x: 185, y: 355 }, // Upper-left street behind Cafe
  { x: 308, y: 405 }, // Alley entrance / upper-left corner
  { x: 385, y: 458 }, // Sidewalk beside Taxi Stand
  { x: 435, y: 505 }, // Taxi Stand corner
  { x: 525, y: 538 }, // Main Shop corner
  { x: 700, y: 486 }, // Sidewalk at Parking barrier
  { x: 870, y: 432 }, // Sidewalk at Night Kiosk
  { x: 328, y: 684 }, // Cafe right corner
  { x: 345, y: 635 }, // Cafe-side intersection
  { x: 180, y: 720 }, // In front of Cyber-Cafe
  { x: 560, y: 660 }, // South-central intersection
];

function segmentIntersectsBox(
  a: Point,
  b: Point,
  box: { minX: number; maxX: number; minY: number; maxY: number }
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const checks: [number, number][] = [
    [-dx, a.x - box.minX],
    [dx, box.maxX - a.x],
    [-dy, a.y - box.minY],
    [dy, box.maxY - a.y],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

function pointInPolygon(p: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const intersect =
      yi > p.y !== yj > p.y &&
      p.x < ((xj - xi) * (p.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function closestPointOnSegment(p: Point, a: Point, b: Point): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return a;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return { x: a.x + t * dx, y: a.y + t * dy };
}

function clampPointToPolygons(p: Point, polys: Point[][]): Point {
  for (const poly of polys) {
    if (pointInPolygon(p, poly)) return p;
  }
  let best = p;
  let minDist = Infinity;
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const candidate = closestPointOnSegment(p, a, b);
      const dist = Math.hypot(candidate.x - p.x, candidate.y - p.y);
      if (dist < minDist) {
        minDist = dist;
        best = candidate;
      }
    }
  }
  return best;
}

function clampToWalkable(p: Point): Point {
  return clampPointToPolygons(p, WALKABLE_POLYGONS);
}

function clampToHarborWalkable(p: Point): Point {
  return clampPointToPolygons(p, HARBOR_WALKABLE_POLYGONS);
}

function clampToCafeWalkable(p: Point): Point {
  return clampPointToPolygons(p, CAFE_WALKABLE_POLYGONS);
}

function clampToGasseWalkable(p: Point): Point {
  return clampPointToPolygons(p, GASSE_WALKABLE_POLYGONS);
}

function clampToLobbyWalkable(p: Point): Point {
  return clampPointToPolygons(p, LOBBY_WALKABLE_POLYGONS);
}

function clampToElevatorWalkable(p: Point): Point {
  return clampPointToPolygons(p, ELEVATOR_WALKABLE_POLYGONS);
}

function clampToParkhausWalkable(p: Point, barrierOpen: boolean): Point {
  return clampPointToPolygons(p, barrierOpen ? PARKHAUS_OPEN_POLYGONS : PARKHAUS_SIDEWALK_POLYGONS);
}

function clampToParkhausInteriorWalkable(p: Point): Point {
  return clampPointToPolygons(p, PARKHAUS_INTERIOR_WALKABLE_POLYGONS);
}

function clampToApartmentWalkable(p: Point): Point {
  return clampPointToPolygons(p, APARTMENT_WALKABLE_POLYGONS);
}

function isPointInsideOrNearPolygons(p: Point, polys: Point[][], tolerance = 4.5): boolean {
  for (const poly of polys) {
    if (pointInPolygon(p, poly)) return true;
  }
  const clamped = clampPointToPolygons(p, polys);
  return Math.hypot(clamped.x - p.x, clamped.y - p.y) <= tolerance;
}

function isWalkSegmentClear(a: Point, b: Point, polys: Point[][]): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  if (dist < 1) return true;
  const steps = Math.max(12, Math.ceil(dist / 12));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const sample = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    if (!isPointInsideOrNearPolygons(sample, polys, 4.5)) {
      return false;
    }
  }
  return true;
}

function findDowntownPath(start: Point, dest: Point): Point[] {
  if (isWalkSegmentClear(start, dest, WALKABLE_POLYGONS)) {
    return [dest];
  }

  const nodes: Point[] = [start, ...DOWNTOWN_NAV_NODES, dest];
  const n = nodes.length;
  const distArr = new Array<number>(n).fill(Infinity);
  const prevArr = new Array<number>(n).fill(-1);
  const visited = new Array<boolean>(n).fill(false);
  distArr[0] = 0;

  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let bestDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && distArr[i] < bestDist) {
        bestDist = distArr[i];
        u = i;
      }
    }
    if (u === -1 || u === n - 1) break;
    visited[u] = true;

    for (let v = 0; v < n; v++) {
      if (visited[v] || u === v) continue;
      if (u === 0 && v === n - 1) continue;
      if (!isWalkSegmentClear(nodes[u], nodes[v], WALKABLE_POLYGONS)) continue;
      const edgeCost = Math.hypot(nodes[v].x - nodes[u].x, nodes[v].y - nodes[u].y);
      if (distArr[u] + edgeCost < distArr[v]) {
        distArr[v] = distArr[u] + edgeCost;
        prevArr[v] = u;
      }
    }
  }

  if (prevArr[n - 1] !== -1) {
    const path: Point[] = [];
    let cur = n - 1;
    while (cur !== 0 && cur !== -1) {
      path.unshift(nodes[cur]);
      cur = prevArr[cur];
    }
    if (path.length > 0) {
      return path;
    }
  }

  // Fallback for edge cases around the Cafe curve
  const isFrontOfCafe = (p: Point) => p.x < 305 && p.y >= 678;
  const isUpperOrRightStreet = (p: Point) => p.y < 678;
  if (
    (isFrontOfCafe(start) && isUpperOrRightStreet(dest)) ||
    (isUpperOrRightStreet(start) && isFrontOfCafe(dest))
  ) {
    return [{ x: 325, y: 682 }, dest];
  }
  return [dest];
}

function findApartmentPath(start: Point, dest: Point): Point[] {
  if (isWalkSegmentClear(start, dest, APARTMENT_WALKABLE_POLYGONS)) {
    return [dest];
  }
  const nodes: Point[] = [start, ...APARTMENT_NAV_NODES, dest];
  const n = nodes.length;
  const distArr = new Array<number>(n).fill(Infinity);
  const prevArr = new Array<number>(n).fill(-1);
  const visited = new Array<boolean>(n).fill(false);
  distArr[0] = 0;

  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let bestDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && distArr[i] < bestDist) {
        bestDist = distArr[i];
        u = i;
      }
    }
    if (u === -1 || u === n - 1) break;
    visited[u] = true;

    for (let v = 0; v < n; v++) {
      if (visited[v] || u === v) continue;
      if (u === 0 && v === n - 1) continue;
      if (!isWalkSegmentClear(nodes[u], nodes[v], APARTMENT_WALKABLE_POLYGONS)) continue;
      const edgeCost = Math.hypot(nodes[v].x - nodes[u].x, nodes[v].y - nodes[u].y);
      if (distArr[u] + edgeCost < distArr[v]) {
        distArr[v] = distArr[u] + edgeCost;
        prevArr[v] = u;
      }
    }
  }

  if (prevArr[n - 1] !== -1) {
    const path: Point[] = [];
    let cur = n - 1;
    while (cur !== 0 && cur !== -1) {
      path.unshift(nodes[cur]);
      cur = prevArr[cur];
    }
    if (path.length > 0) return path;
  }
  return [dest];
}

type ActionVerb = 'walk' | 'use' | 'open' | 'look' | 'talk' | 'take';
type SceneId =
  | CityDistrictId
  | 'apartment'
  | 'cafe'
  | 'gasse'
  | 'lobby'
  | 'elevator'
  | 'parkhaus'
  | 'parkhaus-interior';

function getVerbPrefix(verb: ActionVerb): string {
  switch (verb) {
    case 'walk':
      return 'Gehen zu';
    case 'use':
      return 'Benutzen';
    case 'open':
      return 'Öffnen';
    case 'look':
      return 'Ansehen';
    case 'talk':
      return 'Sprechen mit';
    case 'take':
      return 'Nehmen';
  }
}

interface PendingAction {
  hotspotId: SceneHotspotId | 'parked-taxi' | 'npc-woman' | 'delivery-robot';
  verb: ActionVerb;
  withItem: InventoryItem['id'] | null;
}

interface DeliveryRobotRuntime {
  active: boolean;
  x: number;
  y: number;
  direction: 'left' | 'right';
  speed: number;
  waitUntil: number;
}

const ROBOT_MIN_X = -145;
const ROBOT_MAX_X = 1145;
const ROBOT_DEFAULT_Y = 776;

const ROBOT_LINES: string[] = [
  'Autonomer Lieferroboter 743 von Cyber-Express. Seine versiegelte Frachtluke blinkt cyan – vielleicht brauche ich genau so einen Kurier später noch.',
  'Der kleine 6x6-Bot liefert nächtliche Ersatzteile quer durch Sektor 7. Auf Zuruf reagiert er mit einem freundlichen Status-Piep.',
  'Laut Seitensignatur gehört Einheit 743 zum Hafen-Logistiknetz. Momentan hat er keine Lieferung für Kais Wohnung geladen.',
];

const DOWNTOWN_NPC_SPOTS: Point[] = [
  { x: 545, y: 522 }, // Elektro-Schaufenster
  { x: 378, y: 552 }, // Taxistand / Kreuzung
  { x: 705, y: 472 }, // Parkhaus-Zufahrt
  { x: 848, y: 428 }, // Nacht-Kiosk
  { x: 515, y: 632 }, // Kreuzungsmitte
  { x: 342, y: 638 }, // Ecke beim Cyber-Café
];

const NPC_DIALOGUES: string[] = [
  '„Hast du den gelben Zettel am Schaufenster gesehen? Jemand hat eine Keycard gefunden und beim Nacht-Kiosk abgegeben.“',
  '„Dieses Wetter erinnert mich an alte Holofilme… kaum setzt der Neon-Regen ein, glänzt der ganze Asphalt.“',
  '„Wenn du ein Hover-Taxi am Stand rufst, bringt es dich direkt bis zum Hafen-Terminal.“',
  '„Im Cyber-Café drüben gibt’s den besten Synth-Espresso in ganz Sektor 7.“',
  '„Nachts ist es hier meistens ruhig – außer die Parkhaus-Schranke macht mal wieder Probleme.“',
];

const CAFE_NPC_DIALOGUES: string[] = [
  '„Hey Choom… suchst du Vex? Der war vorhin noch hier und hat drüben am mittleren Tisch sein Datenpad dagelassen.“',
  '„Lass die Finger von meinem eisblauen Grid-Tonic – an der Theke hinten kannst du dir selbst einen frischen Synth-Espresso ziehen!“',
  '„Wenn draußen der Neon-Regen prasselt, ist das Café hier der entspannteste Spot in ganz Sektor 7.“',
  '„Unten am Hafen-Terminal treiben sich um die Uhrzeit zwielichtige Typen rum… pass beim Container-Pier gut auf.“',
];

const CAFE_BARKEEPER_DIALOGUES: string[] = [
  '„Nabend, Kai! Dein Kumpel Vex hat vorhin noch einen doppelten Blade Runner Roast geordert und dann drüben am mittleren Tisch sein Datenpad vergessen.“',
  '„Das Cyber-Pendel hier auf meiner Theke? Läuft seit Jahren auf reiner Netz-Induktion – hilft mir beim Nachdenken in langen Nachtschichten.“',
  '„Falls du etwas Stärkeres als Synth-Espresso suchst: Schau dich mal in der Unterstadt oder draußen am Hafen um – hier bleibt alles sauber.“',
  '„Apropos Sektor 7: Vor ein paar Tagen kam eine Frau mit leuchtendem HERZ-Kern vorbei und fragte nach Ersatz-Diagnosetools im Tech-Sektor.“',
];

const KARTON_NPC_DIALOGUES: string[] = [
  '„Psst… tritt mir nicht auf die Leitungen, Kumpel. Hier hinten im Winkel bemerkt wenigstens keine Überwachungsdrohne, dass ich noch da bin.“',
  '„Die große Stahltür links? Da schleppt nachts nur der Liefertrupp was rein. Ohne Service-Code am Terminal rührt sich da kein Millimeter.“',
  '„Wenn du trockenen Boden suchst, bist du in Sektor 7 falsch. Die Dach-Leiter drüben hat übrigens schon seit Tagen keiner mehr benutzt.“',
  '„Ich hab nichts zum Tauschen – nur alte Schaltpläne im Kopf, feuchten Karton unter den Knien und diesen einen trockenen Winkel.“',
];

const FOODTRUCK_CHEF_DIALOGUES: string[] = [
  '„Hey Choom! Willkommen am Container-Pier – heute gibt’s frische Circuit Ramen, Glitch Gyoza und dampfende Neon Bao!“',
  '„Die Hafenarbeiter schwören auf meine 900-Volt-Brühe. Wenn du Hunger hast, mach ich dir direkt das Bestellfenster auf.“',
  '„Ab Mitternacht wird’s unten an der Kaimauer still… außer jemand angelt mal wieder alten Konzernschrott aus dem Becken.“',
];

interface HarborPendingAction {
  hotspotId: HarborHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

interface CafePendingAction {
  hotspotId: CafeHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

interface GassePendingAction {
  hotspotId: GasseHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

interface LobbyPendingAction {
  hotspotId: LobbyHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

interface ElevatorPendingAction {
  hotspotId: ElevatorHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
  panelControl?: ElevatorFloorId | 'O/C' | 'BUTTON';
}

interface ParkhausPendingAction {
  hotspotId: ParkhausHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

interface ParkhausInteriorPendingAction {
  hotspotId: ParkhausInteriorHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

interface ApartmentPendingAction {
  hotspotId: ApartmentHotspotId;
  verb: ActionVerb;
  withItem?: InventoryItem['id'] | null;
}

const TAXI_START_POS = { tx: 640, ty: 617 };
const TAXI_PARKED_POS = { tx: 300, ty: 384 };
const TAXI_EXIT_POS = { tx: -240, ty: 14 };
const TAXI_BOARD_POINT: Point = { x: 416, y: 496 };

const LOCATION_META: Record<
  SceneId,
  { headerTitle: string; name: string; subtitle: string; arrivalText: string }
> = {
  apartment: {
    headerTitle: 'SZENE 01 · KAIS APARTMENT (3B)',
    name: 'KAIS APARTMENT',
    subtitle: 'Wohnblock „ROOMS“ · Etage 3 (Kapsel 3B)',
    arrivalText:
      'Sektor 7, kurz nach Mitternacht – in deinem Apartment (3B) im Wohnblock „ROOMS“. Mein Kontakt wartet drüben im Cyber-Café. Rechts unten führt die Schwelle hinaus in den Flur zum Aufzug.',
  },
  downtown: {
    headerTitle: 'SZENE 02 · SEKTOR-KREUZUNG',
    name: 'DOWNTOWN',
    subtitle: 'Sektor 7 · Neon-Kreuzung & Cyber-Café',
    arrivalText: 'Zurück an der Kreuzung in Downtown (Sektor 7).',
  },
  cafe: {
    headerTitle: 'INTERIEUR · CYBER-CAFÉ',
    name: 'CYBER-CAFÉ',
    subtitle: 'Sektor 7 · Neon-Lounge & Synth-Bar',
    arrivalText:
      'Du betrittst das Cyber-Café. Kühles Neon-Cyan und warmes Magenta erhellen die Lounge – auf dem mittleren Tisch blinkt ein Datenpad.',
  },
  gasse: {
    headerTitle: 'SEITENGASSE · SEKTOR 7',
    name: 'SEITENGASSE',
    subtitle: 'Hinterhof-Sackgasse · Sektor 7',
    arrivalText:
      'Du biegst in die schmale Seitengasse zwischen den Megablöcken ein. Kühler Neon-Dunst hängt zwischen zwei Wartungstüren und einer Dach-Leiter.',
  },
  lobby: {
    headerTitle: 'INTERIEUR · ROOMS LOBBY',
    name: 'ROOMS LOBBY',
    subtitle: 'Wohnblock „ROOMS“ · Erdgeschoss',
    arrivalText:
      'Du trittst in die gedämpft beleuchtete Lobby deines Wohnhauses. Cyan-Neon flackert über den Postfächern, dem Empfangsterminal und dem Aufzug zu den Wohnkapseln.',
  },
  elevator: {
    headerTitle: 'INTERIEUR · AUFZUGKABINE',
    name: 'ROOMS AUFZUG',
    subtitle: 'Fahrstuhl · Etagen G / 2 / 3',
    arrivalText:
      'Du stehst in der schmalen Neon-Aufzugkabine des Wohnblocks. Rechts neben der orange leuchtenden Tür sitzt das Bedienpanel für Erdgeschoss (G), 2. und 3. Etage.',
  },
  parkhaus: {
    headerTitle: 'SZENE · PARKHAUS-EINFAHRT',
    name: 'PARKHAUS',
    subtitle: 'Tiefgaragen-Zufahrt · Sektor 7',
    arrivalText:
      'Du stehst direkt vor der leuchtenden Parkhaus-Einfahrt. Über dem Tunnel pulsiert das pinke „PARKING“-Schild neben der gesicherten Schranke.',
  },
  'parkhaus-interior': {
    headerTitle: 'INTERIEUR · PARKDECK UG1',
    name: 'PARKDECK UG1',
    subtitle: 'Tiefgarage · Sektor 7 (Bucht B3)',
    arrivalText:
      'Du betrittst das ruhige, weitläufige Parkdeck UG1. Zwischen den glühenden Betonpfeilern liegt die gesamte Ebene frei – an Säule R1 blinkt das Terminal von Bay B3 und hinten leuchtet die Ausfahrt-Schranke.',
  },
  hafen: {
    headerTitle: 'SZENE 02 · HAFEN-TERMINAL',
    name: 'HAFEN',
    subtitle: 'Container-Pier & Frachtschiff · Sektor Nordwest',
    arrivalText:
      'Angekommen im Hafen-Sektor! Am Kai liegt ein gigantisches TRON-Containerschiff unter dem Portalkran.',
  },
  konzern: {
    headerTitle: 'SEKTOR · KONZERN-VIERTEL',
    name: 'KONZERN-VIERTEL',
    subtitle: 'Megatower-Zitadelle · Sektor Nordost',
    arrivalText:
      'Du erreichst das hochgesicherte Konzern-Viertel. Dieser Schauplatz wird im nächsten Ausbauschritt begehbar!',
  },
  unterstadt: {
    headerTitle: 'SEKTOR · UNTERSTADT',
    name: 'UNTERSTADT',
    subtitle: 'Schattenmarkt & Hinterhöfe · Sektor Südwest',
    arrivalText:
      'Angekommen in der Unterstadt. Dieser Schauplatz wird im nächsten Ausbauschritt begehbar!',
  },
  'tech-sektor': {
    headerTitle: 'SEKTOR · TECH-SEKTOR',
    name: 'TECH-SEKTOR',
    subtitle: 'Energie-Kuppeln & Labore · Sektor Südost',
    arrivalText:
      'Angekommen im Tech-Sektor. Dieser Schauplatz wird im nächsten Ausbauschritt begehbar!',
  },
  muellhalde: {
    headerTitle: 'SEKTOR · MÜLLHALDE',
    name: 'MÜLLHALDE',
    subtitle: 'Schrott-Areal am Stadtrand',
    arrivalText:
      'Angekommen auf der Müllhalde außerhalb des Rasters. Dieser Schauplatz wird im nächsten Ausbauschritt begehbar!',
  },
};

export const CyberpunkAdventure: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const harborViewportRef = useRef<HTMLDivElement | null>(null);
  const harborStageRef = useRef<HTMLDivElement | null>(null);
  const cafeStageRef = useRef<HTMLDivElement | null>(null);
  const gasseStageRef = useRef<HTMLDivElement | null>(null);
  const lobbyStageRef = useRef<HTMLDivElement | null>(null);
  const elevatorStageRef = useRef<HTMLDivElement | null>(null);
  const parkhausStageRef = useRef<HTMLDivElement | null>(null);
  const parkhausInteriorStageRef = useRef<HTMLDivElement | null>(null);
  const apartmentStageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<SVGSVGElement | null>(null);

  // Harbor Zoom & Pan state (1.0x .. 3.2x)
  const [harborZoom, setHarborZoom] = useState<number>(1);
  const [harborPan, setHarborPan] = useState<Point>({ x: 0, y: 0 });
  const [isHarborDragging, setIsHarborDragging] = useState<boolean>(false);
  const harborZoomRef = useRef<number>(1);
  const harborPanRef = useRef<Point>({ x: 0, y: 0 });
  const harborDragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
  });
  const suppressHarborClickRef = useRef<boolean>(false);

  // Character position & animation refs
  const posRef = useRef<Point>({ ...APARTMENT_START_POS });
  const targetRef = useRef<Point | null>(null);
  const waypointsRef = useRef<Point[]>([]);
  const pendingActionRef = useRef<PendingAction | null>(null);
  const harborPendingActionRef = useRef<HarborPendingAction | null>(null);
  const cafePendingActionRef = useRef<CafePendingAction | null>(null);
  const gassePendingActionRef = useRef<GassePendingAction | null>(null);
  const lobbyPendingActionRef = useRef<LobbyPendingAction | null>(null);
  const elevatorPendingActionRef = useRef<ElevatorPendingAction | null>(null);
  const parkhausPendingActionRef = useRef<ParkhausPendingAction | null>(null);
  const parkhausInteriorPendingActionRef = useRef<ParkhausInteriorPendingAction | null>(null);
  const apartmentPendingActionRef = useRef<ApartmentPendingAction | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastStepSoundRef = useRef<number>(0);
  const bodyFacingRef = useRef<'se' | 'sw'>('se');

  const [playerPos, setPlayerPos] = useState<Point>({ x: 485, y: 580 });
  const [harborPlayerPos, setHarborPlayerPos] = useState<Point>(HARBOR_START_POS);
  const [cafePlayerPos, setCafePlayerPos] = useState<Point>(CAFE_START_POS);
  const [gassePlayerPos, setGassePlayerPos] = useState<Point>(GASSE_START_POS);
  const [lobbyPlayerPos, setLobbyPlayerPos] = useState<Point>(LOBBY_START_POS);
  const [elevatorPlayerPos, setElevatorPlayerPos] = useState<Point>(ELEVATOR_START_POS);
  const [parkhausPlayerPos, setParkhausPlayerPos] = useState<Point>(PARKHAUS_START_POS);
  const [parkhausInteriorPlayerPos, setParkhausInteriorPlayerPos] = useState<Point>(
    PARKHAUS_INTERIOR_START_POS
  );
  const [apartmentPlayerPos, setApartmentPlayerPos] = useState<Point>(APARTMENT_START_POS);
  // bodyFacing: 'se' = scaleX(1) (Originalkörper Süd-Ost), 'sw' = scaleX(-1) (gespiegelt Süd-West)
  const [bodyFacing, setBodyFacing] = useState<'se' | 'sw'>('se');
  // gazeFacing: Wohin der Kopf schaut ('sw' = Süd-West/links im Original, 'se' = Süd-Ost/rechts)
  const [gazeFacing, setGazeFacing] = useState<'se' | 'sw'>('se');
  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [walkTarget, setWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [harborWalkTarget, setHarborWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [cafeWalkTarget, setCafeWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [gasseWalkTarget, setGasseWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [lobbyWalkTarget, setLobbyWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [elevatorWalkTarget, setElevatorWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [parkhausWalkTarget, setParkhausWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [parkhausInteriorWalkTarget, setParkhausInteriorWalkTarget] = useState<{
    x: number;
    y: number;
    key: number;
  } | null>(null);
  const [apartmentWalkTarget, setApartmentWalkTarget] = useState<{ x: number; y: number; key: number } | null>(null);

  // Adventure Gameplay State
  const [activeVerb, setActiveVerb] = useState<ActionVerb>('use');
  const [selectedItemId, setSelectedItemId] = useState<InventoryItem['id'] | null>(null);
  const [inventory, setInventory] = useState<InventoryItem['id'][]>([]);
  const [hoveredHotspot, setHoveredHotspot] = useState<SceneHotspotId | null>(null);
  const [hoveredHarborHotspot, setHoveredHarborHotspot] = useState<HarborHotspotId | null>(null);
  const [hoveredCafeHotspot, setHoveredCafeHotspot] = useState<CafeHotspotId | null>(null);
  const [hoveredGasseHotspot, setHoveredGasseHotspot] = useState<GasseHotspotId | null>(null);
  const [hoveredLobbyHotspot, setHoveredLobbyHotspot] = useState<LobbyHotspotId | null>(null);
  const [hoveredElevatorHotspot, setHoveredElevatorHotspot] = useState<ElevatorHotspotId | null>(null);
  const [hoveredElevatorPanelControl, setHoveredElevatorPanelControl] = useState<
    ElevatorFloorId | 'O/C' | 'BUTTON' | null
  >(null);
  const [hoveredParkhausHotspot, setHoveredParkhausHotspot] = useState<ParkhausHotspotId | null>(null);
  const [hoveredParkhausInteriorHotspot, setHoveredParkhausInteriorHotspot] =
    useState<ParkhausInteriorHotspotId | null>(null);
  const [hoveredApartmentHotspot, setHoveredApartmentHotspot] = useState<ApartmentHotspotId | null>(null);
  const [showHotspots, setShowHotspots] = useState<boolean>(false);

  // World State
  const [isApartmentAmbientBoosted, setIsApartmentAmbientBoosted] = useState<boolean>(false);
  const [isHoloPanelOpen, setIsHoloPanelOpen] = useState<boolean>(false);
  const [isBarrierOpen, setIsBarrierOpen] = useState<boolean>(false);
  const [isParkdeckTerminalScanned, setIsParkdeckTerminalScanned] = useState<boolean>(false);
  const [isCafeDoorOpen, setIsCafeDoorOpen] = useState<boolean>(false);
  const [isApartmentDoorOpen, setIsApartmentDoorOpen] = useState<boolean>(false);
  const [isElevatorOpen, setIsElevatorOpen] = useState<boolean>(false);
  const [elevatorFloor, setElevatorFloor] = useState<ElevatorFloorId>('3');
  const [elevatorTargetFloor, setElevatorTargetFloor] = useState<ElevatorFloorId | null>(null);
  const [isElevatorCabinDoorOpen, setIsElevatorCabinDoorOpen] = useState<boolean>(true);
  const [isElevatorMoving, setIsElevatorMoving] = useState<boolean>(false);
  const [isElevatorIntercomActive, setIsElevatorIntercomActive] = useState<boolean>(false);
  const elevatorTimersRef = useRef<number[]>([]);
  const [hasCheckedMailbox, setHasCheckedMailbox] = useState<boolean>(false);
  const [lobbyCameraMode, setLobbyCameraMode] = useState<LobbyCameraMode>('auto');
  const [isManholeOpen, setIsManholeOpen] = useState<boolean>(false);
  const [hasTrashCrowbar, setHasTrashCrowbar] = useState<boolean>(false);
  const [isCoffeeBrewed, setIsCoffeeBrewed] = useState<boolean>(false);
  const [isPendulumBoosted, setIsPendulumBoosted] = useState<boolean>(false);
  const [hasReadContactPad, setHasReadContactPad] = useState<boolean>(false);
  const [hasLampCable, setHasLampCable] = useState<boolean>(false);
  const [isStreetlampOn, setIsStreetlampOn] = useState<boolean>(true);
  const [hasShopNote, setHasShopNote] = useState<boolean>(false);
  const [isShopNoteOpen, setIsShopNoteOpen] = useState<boolean>(false);
  const [isCityMapOpen, setIsCityMapOpen] = useState<boolean>(false);
  const [cityMapMode, setCityMapMode] = useState<'view' | 'taxi'>('view');
  const [isFoodtruckOpen, setIsFoodtruckOpen] = useState<boolean>(false);
  const [hasHarborPole, setHasHarborPole] = useState<boolean>(false);
  const [hasHarborRope, setHasHarborRope] = useState<boolean>(false);
  const [hasHarborMagnet, setHasHarborMagnet] = useState<boolean>(false);
  const harborFishingCountRef = useRef<number>(0);
  const [harborFishingState, setHarborFishingState] = useState<{
    phase: ProtagonistFishingPhase;
    tool: ProtagonistFishingTool;
    anchorPos: Point;
    waterPos: Point;
    catchKind: HarborFishingCatchKind;
  }>({
    phase: 'idle',
    tool: 'none',
    anchorPos: { x: 672, y: 454 },
    waterPos: { x: 672, y: 545 },
    catchKind: 'none',
  });
  const fishingTimersRef = useRef<number[]>([]);
  const [isRaining, setIsRaining] = useState<boolean>(true);
  const [isMusicEnabled, setIsMusicEnabled] = useState<boolean>(true);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [isScenePickerOpen, setIsScenePickerOpen] = useState<boolean>(false);
  const [isDrugsGlitchActive, setIsDrugsGlitchActive] = useState<boolean>(false);
  const [hasSeenDrugsGlitch, setHasSeenDrugsGlitch] = useState<boolean>(false);
  const [hasAskedNpcAboutDrugs, setHasAskedNpcAboutDrugs] = useState<boolean>(false);
  const [isCafeDrugsMode, setIsCafeDrugsMode] = useState<boolean>(false);
  const lastDrugsGlitchAtRef = useRef<number>(0);
  const pendingCafeDrugsModeRef = useRef<boolean>(false);

  // Cyber-Taxi & Location State
  const [currentLocation, setCurrentLocation] = useState<SceneId>('apartment');
  const currentLocationRef = useRef<SceneId>('apartment');
  const [taxiState, setTaxiState] = useState<'idle' | 'arriving' | 'parked' | 'boarding' | 'departing'>('idle');
  const [taxiPos, setTaxiPos] = useState<{ tx: number; ty: number }>(TAXI_START_POS);
  const [isTaxiHovered, setIsTaxiHovered] = useState<boolean>(false);
  const [isBoardingAnim, setIsBoardingAnim] = useState<boolean>(false);
  const [isInTaxi, setIsInTaxi] = useState<boolean>(false);
  const [pendingDestination, setPendingDestination] = useState<CityDistrictId | null>(null);

  // Downtown Wandering NPC Woman State
  const npcPosRef = useRef<Point>(DOWNTOWN_NPC_SPOTS[0]);
  const npcTargetRef = useRef<Point | null>(null);
  const npcWaitUntilRef = useRef<number>(0);
  const npcDialogueIndexRef = useRef<number>(0);
  const cafeNpcDialogueIndexRef = useRef<number>(0);
  const barkeeperDialogueIndexRef = useRef<number>(0);
  const kartonNpcDialogueIndexRef = useRef<number>(0);
  const chefDialogueIndexRef = useRef<number>(0);
  const [npcPos, setNpcPos] = useState<Point>(DOWNTOWN_NPC_SPOTS[0]);
  const [npcFacing, setNpcFacing] = useState<'se' | 'sw'>('sw');
  const [isNpcWalking, setIsNpcWalking] = useState<boolean>(false);
  const [isNpcHovered, setIsNpcHovered] = useState<boolean>(false);

  // Downtown Autonomous Delivery Robot (drives strictly horizontally off-screen left <-> right)
  const robotRef = useRef<DeliveryRobotRuntime>({
    active: false,
    x: ROBOT_MIN_X,
    y: ROBOT_DEFAULT_Y,
    direction: 'right',
    speed: 120,
    waitUntil: 0,
  });
  const robotLineIdxRef = useRef<number>(0);
  const [robotVisual, setRobotVisual] = useState<{
    active: boolean;
    x: number;
    y: number;
    direction: 'left' | 'right';
  }>({
    active: false,
    x: ROBOT_MIN_X,
    y: ROBOT_DEFAULT_Y,
    direction: 'right',
  });
  const [isRobotHovered, setIsRobotHovered] = useState<boolean>(false);

  const [transitionState, setTransitionState] = useState<{
    phase: 'none' | 'fade-prepare' | 'fade-out' | 'title-card' | 'fade-in';
    label: string;
    subtitle: string;
  }>({ phase: 'none', label: '', subtitle: '' });
  const transitTimersRef = useRef<number[]>([]);
  const cafeDoorCloseTimerRef = useRef<number | null>(null);
  const apartmentDoorCloseTimerRef = useRef<number | null>(null);

  const [dialogSpeaker, setDialogSpeaker] = useState<string>('KAI // APARTMENT 3B');
  const [dialogText, setDialogText] = useState<string>(
    'Sektor 7, kurz nach Mitternacht – in meinem Apartment (3B) im Wohnblock „ROOMS“. Mein Kontakt wartet drüben im Cyber-Café. Rechts unten geht es zum Aufzug nach unten – oder sieh dich zuerst hier im Zimmer um.'
  );
  const [activeConversation, setActiveConversation] = useState<ActiveConversation | null>(null);

  // Keep ref in sync for rAF loop
  useEffect(() => {
    currentLocationRef.current = currentLocation;
  }, [currentLocation]);

  // Place NPC at a random Downtown spot & schedule first delivery robot pass
  useEffect(() => {
    const startIdx = Math.floor(Math.random() * DOWNTOWN_NPC_SPOTS.length);
    const startSpot = DOWNTOWN_NPC_SPOTS[startIdx];
    npcPosRef.current = { ...startSpot };
    setNpcPos({ ...startSpot });
    setNpcFacing(Math.random() > 0.5 ? 'se' : 'sw');
    npcWaitUntilRef.current = performance.now() + 2000 + Math.random() * 2500;
    robotRef.current.waitUntil = performance.now() + 900 + Math.random() * 1400;
  }, []);

  // Intermittent Blade Runner rain cycle (24s rain -> 42s dry -> repeat)
  useEffect(() => {
    const durationMs = isRaining ? 24000 : 42000;
    const timer = window.setTimeout(() => {
      setIsRaining((prev) => !prev);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [isRaining]);

  // Sync dark Für Elise background music & autoplay unlock on first gesture
  useEffect(() => {
    const unsubscribe = backgroundMusic.subscribe(setIsMusicPlaying);
    void backgroundMusic.setEnabled(isMusicEnabled);
    return () => {
      unsubscribe();
    };
  }, [isMusicEnabled]);

  // Rare, super-brief CAFE -> DRUGS neon sign glitch in Downtown
  useEffect(() => {
    if (currentLocation !== 'downtown') {
      setIsDrugsGlitchActive(false);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];

    const scheduleNextGlitch = (isInitial: boolean) => {
      const delayMs = isInitial
        ? 9000 + Math.random() * 4500
        : 20000 + Math.random() * 14000;

      const waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        lastDrugsGlitchAtRef.current = performance.now();
        setIsDrugsGlitchActive(true);
        setHasSeenDrugsGlitch(true);

        const tOff1 = window.setTimeout(() => {
          if (cancelled) return;
          setIsDrugsGlitchActive(false);
        }, 165);

        const tOn2 = window.setTimeout(() => {
          if (cancelled) return;
          setIsDrugsGlitchActive(true);
        }, 240);

        const tOff2 = window.setTimeout(() => {
          if (cancelled) return;
          setIsDrugsGlitchActive(false);
          scheduleNextGlitch(false);
        }, 415);

        timers.push(tOff1, tOn2, tOff2);
      }, delayMs);

      timers.push(waitTimer);
    };

    scheduleNextGlitch(true);
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [currentLocation]);

  // Sync exact user DOM manipulation on #protagonist / #harbor-protagonist / #cafe-protagonist
  // Originalfigur: Körper steht Süd-Ost (scaleX(1)), Kopf schaut Süd-West.
  // Beim Laufen oder wenn Blickrichtung == Körperrichtung (.look-forward), schaut der Kopf in Körperrichtung.
  const applyPlayerDomState = useCallback(
    (walking: boolean, bodyDir: 'se' | 'sw', gazeDir: 'se' | 'sw') => {
      const player =
        playerRef.current ||
        document.getElementById('protagonist') ||
        document.getElementById('harbor-protagonist') ||
        document.getElementById('cafe-protagonist') ||
        document.getElementById('gasse-protagonist') ||
        document.getElementById('lobby-protagonist') ||
        document.getElementById('elevator-protagonist') ||
        document.getElementById('parkhaus-protagonist') ||
        document.getElementById('parkhaus-interior-protagonist') ||
        document.getElementById('apartment-protagonist');
      if (!player) return;

      if (walking) {
        player.classList.add('walking');
      } else {
        player.classList.remove('walking');
      }

      if (!walking && bodyDir === gazeDir) {
        player.classList.add('look-forward');
      } else {
        player.classList.remove('look-forward');
      }

      // Körper nach Süd-Ost (rechts): scaleX(1), nach Süd-West (links): scaleX(-1)
      player.style.transform = bodyDir === 'sw' ? 'scaleX(-1)' : 'scaleX(1)';
    },
    []
  );

  // Ensure initial facing is synced on mount and scene switches
  useEffect(() => {
    applyPlayerDomState(false, bodyFacing, gazeFacing);
  }, [applyPlayerDomState, bodyFacing, gazeFacing, currentLocation]);

  const clearTransitTimers = useCallback(() => {
    transitTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitTimersRef.current = [];
  }, []);

  const clearCafeDoorCloseTimer = useCallback(() => {
    if (cafeDoorCloseTimerRef.current !== null) {
      window.clearTimeout(cafeDoorCloseTimerRef.current);
      cafeDoorCloseTimerRef.current = null;
    }
  }, []);

  const clearApartmentDoorCloseTimer = useCallback(() => {
    if (apartmentDoorCloseTimerRef.current !== null) {
      window.clearTimeout(apartmentDoorCloseTimerRef.current);
      apartmentDoorCloseTimerRef.current = null;
    }
  }, []);

  const clearFishingTimers = useCallback(() => {
    fishingTimersRef.current.forEach((id) => window.clearTimeout(id));
    fishingTimersRef.current = [];
  }, []);

  const clearElevatorTimers = useCallback(() => {
    elevatorTimersRef.current.forEach((id) => window.clearTimeout(id));
    elevatorTimersRef.current = [];
  }, []);

  const cancelHarborFishing = useCallback(() => {
    clearFishingTimers();
    setHarborFishingState((prev) =>
      prev.phase === 'idle'
        ? prev
        : {
            ...prev,
            phase: 'idle',
            tool: 'none',
            catchKind: 'none',
          }
    );
  }, [clearFishingTimers]);

  useEffect(() => {
    return () => {
      clearTransitTimers();
      clearCafeDoorCloseTimer();
      clearApartmentDoorCloseTimer();
      clearFishingTimers();
      clearElevatorTimers();
    };
  }, [clearApartmentDoorCloseTimer, clearCafeDoorCloseTimer, clearElevatorTimers, clearFishingTimers, clearTransitTimers]);

  const runFilmTransition = useCallback(
    (targetLocation: SceneId, onSwitchScene?: () => void, arrivalTextOverride?: string) => {
      clearTransitTimers();
      setActiveConversation(null);
      const meta = LOCATION_META[targetLocation];
      setTransitionState({
        phase: 'fade-prepare',
        label: meta.name,
        subtitle: meta.subtitle,
      });

      const t0 = window.setTimeout(() => {
        setTransitionState((prev) => ({ ...prev, phase: 'fade-out' }));
      }, 25);

      const t1 = window.setTimeout(() => {
        setTransitionState({
          phase: 'title-card',
          label: meta.name,
          subtitle: meta.subtitle,
        });
        setCurrentLocation(targetLocation);
        onSwitchScene?.();
        tronSounds.playHologramBoot();
        setDialogSpeaker(`KAI // ${meta.name}`);
        setDialogText(arrivalTextOverride ?? meta.arrivalText);
      }, 540);

      const t2 = window.setTimeout(() => {
        setTransitionState((prev) => ({ ...prev, phase: 'fade-in' }));
      }, 1220);

      const t3 = window.setTimeout(() => {
        setTransitionState({ phase: 'none', label: '', subtitle: '' });
      }, 1820);

      transitTimersRef.current.push(t0, t1, t2, t3);
    },
    [clearTransitTimers]
  );

  const handleEnterCafe = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearCafeDoorCloseTimer();
    const enterInDrugsMode =
      pendingCafeDrugsModeRef.current ||
      (lastDrugsGlitchAtRef.current > 0 && performance.now() - lastDrugsGlitchAtRef.current <= 2200);
    pendingCafeDrugsModeRef.current = false;

    runFilmTransition(
      'cafe',
      () => {
        posRef.current = { ...CAFE_START_POS };
        setCafePlayerPos({ ...CAFE_START_POS });
        targetRef.current = null;
        waypointsRef.current = [];
        pendingActionRef.current = null;
        harborPendingActionRef.current = null;
        cafePendingActionRef.current = null;
        gassePendingActionRef.current = null;
        bodyFacingRef.current = 'se';
        setBodyFacing('se');
        setGazeFacing('se');
        setIsWalking(false);
        setCafeWalkTarget(null);
        setHoveredHotspot(null);
        setHoveredCafeHotspot(null);
        setIsCafeDrugsMode(enterInDrugsMode);
      },
      enterInDrugsMode
        ? 'Du betrittst das Cyber-Café – moment mal… auf der rechten Seite glimmen sämtliche Neon-Elemente plötzlich in demselben giftigen Grün wie eben das „DRUGS“-Schild draußen!'
        : undefined
    );
  }, [clearCafeDoorCloseTimer, runFilmTransition, transitionState.phase]);

  const handleExitCafe = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearCafeDoorCloseTimer();
    tronSounds.playTick();
    runFilmTransition('downtown', () => {
      posRef.current = { x: 175, y: 722 };
      setPlayerPos({ x: 175, y: 722 });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('se');
      setIsWalking(false);
      setWalkTarget(null);
      setHoveredCafeHotspot(null);
      setIsCafeDrugsMode(false);
      pendingCafeDrugsModeRef.current = false;
    });

    // Kurz nach dem Zurückkehren vor das Café gleitet die automatische Glastür wieder zu
    cafeDoorCloseTimerRef.current = window.setTimeout(() => {
      cafeDoorCloseTimerRef.current = null;
      setIsCafeDoorOpen(false);
      tronSounds.playServoClose();
    }, 1950);
  }, [clearCafeDoorCloseTimer, runFilmTransition, transitionState.phase]);

  const handleEnterGasse = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playTick(720);
    runFilmTransition('gasse', () => {
      posRef.current = { ...GASSE_START_POS };
      setGassePlayerPos({ ...GASSE_START_POS });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('se');
      setIsWalking(false);
      setGasseWalkTarget(null);
      setHoveredHotspot(null);
      setHoveredGasseHotspot(null);
    });
  }, [runFilmTransition, transitionState.phase]);

  const handleExitGasse = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playTick();
    runFilmTransition('downtown', () => {
      posRef.current = { x: 308, y: 404 };
      setPlayerPos({ x: 308, y: 404 });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      bodyFacingRef.current = 'sw';
      setBodyFacing('sw');
      setGazeFacing('sw');
      setIsWalking(false);
      setWalkTarget(null);
      setHoveredGasseHotspot(null);
    });
  }, [runFilmTransition, transitionState.phase]);

  const handleEnterLobby = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearApartmentDoorCloseTimer();
    tronSounds.playTick(720);
    runFilmTransition('lobby', () => {
      posRef.current = { ...LOBBY_START_POS };
      setLobbyPlayerPos({ ...LOBBY_START_POS });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('se');
      setIsWalking(false);
      setLobbyWalkTarget(null);
      setHoveredHotspot(null);
      setHoveredLobbyHotspot(null);
    });
  }, [clearApartmentDoorCloseTimer, runFilmTransition, transitionState.phase]);

  const handleExitLobby = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearApartmentDoorCloseTimer();
    tronSounds.playTick();
    runFilmTransition('downtown', () => {
      posRef.current = { x: 112, y: 264 };
      setPlayerPos({ x: 112, y: 264 });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('se');
      setIsWalking(false);
      setWalkTarget(null);
      setHoveredLobbyHotspot(null);
    });

    // Kurz nach der Rückkehr auf die Straße fällt die Haustür wieder ins Schloss
    apartmentDoorCloseTimerRef.current = window.setTimeout(() => {
      apartmentDoorCloseTimerRef.current = null;
      setIsApartmentDoorOpen(false);
      tronSounds.playServoClose();
    }, 1950);
  }, [clearApartmentDoorCloseTimer, runFilmTransition, transitionState.phase]);

  const handleEnterElevator = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearElevatorTimers();
    tronSounds.playTick(720);
    runFilmTransition('elevator', () => {
      posRef.current = { ...ELEVATOR_START_POS };
      setElevatorPlayerPos({ ...ELEVATOR_START_POS });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      elevatorPendingActionRef.current = null;
      parkhausPendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('sw');
      setIsWalking(false);
      setElevatorWalkTarget(null);
      setHoveredLobbyHotspot(null);
      setHoveredElevatorHotspot(null);
      setHoveredElevatorPanelControl(null);
      setElevatorFloor('G');
      setElevatorTargetFloor(null);
      setIsElevatorCabinDoorOpen(true);
      setIsElevatorMoving(false);
      setIsElevatorIntercomActive(false);
    });
  }, [clearElevatorTimers, runFilmTransition, transitionState.phase]);

  const handleExitElevator = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearElevatorTimers();
    setIsElevatorMoving(false);
    setElevatorTargetFloor(null);
    tronSounds.playTick();
    runFilmTransition(
      'lobby',
      () => {
        const lobbyExitPos = { x: 610, y: 486 };
        posRef.current = lobbyExitPos;
        setLobbyPlayerPos(lobbyExitPos);
        targetRef.current = null;
        waypointsRef.current = [];
        pendingActionRef.current = null;
        harborPendingActionRef.current = null;
        cafePendingActionRef.current = null;
        gassePendingActionRef.current = null;
        lobbyPendingActionRef.current = null;
        elevatorPendingActionRef.current = null;
        parkhausPendingActionRef.current = null;
        bodyFacingRef.current = 'sw';
        setBodyFacing('sw');
        setGazeFacing('sw');
        setIsWalking(false);
        setLobbyWalkTarget(null);
        setHoveredElevatorHotspot(null);
        setHoveredElevatorPanelControl(null);
        setIsElevatorOpen(true);
      },
      'Du trittst aus dem Aufzug wieder zurück in die Erdgeschoss-Lobby von ROOMS.'
    );
  }, [clearElevatorTimers, runFilmTransition, transitionState.phase]);

  const handleEnterParkhaus = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playTick(720);
    runFilmTransition('parkhaus', () => {
      posRef.current = { ...PARKHAUS_START_POS };
      setParkhausPlayerPos({ ...PARKHAUS_START_POS });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      parkhausPendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('se');
      setIsWalking(false);
      setParkhausWalkTarget(null);
      setHoveredHotspot(null);
      setHoveredParkhausHotspot(null);
    });
  }, [runFilmTransition, transitionState.phase]);

  const handleExitParkhaus = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playTick();
    runFilmTransition('downtown', () => {
      posRef.current = { x: 700, y: 486 };
      setPlayerPos({ x: 700, y: 486 });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      parkhausPendingActionRef.current = null;
      bodyFacingRef.current = 'sw';
      setBodyFacing('sw');
      setGazeFacing('sw');
      setIsWalking(false);
      setWalkTarget(null);
      setHoveredParkhausHotspot(null);
    });
  }, [runFilmTransition, transitionState.phase]);

  const handleEnterParkhausInterior = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playLaserScan();
    runFilmTransition('parkhaus-interior', () => {
      posRef.current = { ...PARKHAUS_INTERIOR_START_POS };
      setParkhausInteriorPlayerPos({ ...PARKHAUS_INTERIOR_START_POS });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      cafePendingActionRef.current = null;
      gassePendingActionRef.current = null;
      lobbyPendingActionRef.current = null;
      elevatorPendingActionRef.current = null;
      parkhausPendingActionRef.current = null;
      parkhausInteriorPendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('se');
      setIsWalking(false);
      setParkhausInteriorWalkTarget(null);
      setHoveredParkhausHotspot(null);
      setHoveredParkhausInteriorHotspot(null);
    });
  }, [runFilmTransition, transitionState.phase]);

  const handleExitParkhausInterior = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playTick();
    runFilmTransition(
      'parkhaus',
      () => {
        const tunnelPos = { x: 450, y: 974 };
        posRef.current = tunnelPos;
        setParkhausPlayerPos(tunnelPos);
        targetRef.current = null;
        waypointsRef.current = [];
        pendingActionRef.current = null;
        harborPendingActionRef.current = null;
        cafePendingActionRef.current = null;
        gassePendingActionRef.current = null;
        lobbyPendingActionRef.current = null;
        elevatorPendingActionRef.current = null;
        parkhausPendingActionRef.current = null;
        parkhausInteriorPendingActionRef.current = null;
        bodyFacingRef.current = 'se';
        setBodyFacing('se');
        setGazeFacing('se');
        setIsWalking(false);
        setParkhausWalkTarget(null);
        setHoveredParkhausInteriorHotspot(null);
      },
      'Du fährst die Rampe wieder hinauf zur Parkhaus-Einfahrt.'
    );
  }, [runFilmTransition, transitionState.phase]);

  const handleEnterApartment = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearElevatorTimers();
    setIsElevatorMoving(false);
    setElevatorTargetFloor(null);
    tronSounds.playTick(720);
    runFilmTransition(
      'apartment',
      () => {
        const entryPos = { x: 990, y: 738 };
        posRef.current = entryPos;
        setApartmentPlayerPos(entryPos);
        targetRef.current = null;
        waypointsRef.current = [];
        pendingActionRef.current = null;
        harborPendingActionRef.current = null;
        cafePendingActionRef.current = null;
        gassePendingActionRef.current = null;
        lobbyPendingActionRef.current = null;
        elevatorPendingActionRef.current = null;
        parkhausPendingActionRef.current = null;
        apartmentPendingActionRef.current = null;
        bodyFacingRef.current = 'sw';
        setBodyFacing('sw');
        setGazeFacing('sw');
        setIsWalking(false);
        setApartmentWalkTarget(null);
        setHoveredElevatorHotspot(null);
        setHoveredElevatorPanelControl(null);
        setHoveredApartmentHotspot(null);
      },
      'Du trittst aus dem Flur der 3. Etage zurück in dein Apartment (Kapsel 3B).'
    );
  }, [clearElevatorTimers, runFilmTransition, transitionState.phase]);

  const handleExitApartment = useCallback(() => {
    if (transitionState.phase !== 'none') return;
    clearElevatorTimers();
    tronSounds.playTick(720);
    runFilmTransition(
      'elevator',
      () => {
        posRef.current = { ...ELEVATOR_START_POS };
        setElevatorPlayerPos({ ...ELEVATOR_START_POS });
        targetRef.current = null;
        waypointsRef.current = [];
        pendingActionRef.current = null;
        harborPendingActionRef.current = null;
        cafePendingActionRef.current = null;
        gassePendingActionRef.current = null;
        lobbyPendingActionRef.current = null;
        elevatorPendingActionRef.current = null;
        parkhausPendingActionRef.current = null;
        apartmentPendingActionRef.current = null;
        bodyFacingRef.current = 'se';
        setBodyFacing('se');
        setGazeFacing('sw');
        setIsWalking(false);
        setElevatorWalkTarget(null);
        setHoveredApartmentHotspot(null);
        setIsHoloPanelOpen(false);
        setHoveredElevatorHotspot(null);
        setHoveredElevatorPanelControl(null);
        setElevatorFloor('3');
        setElevatorTargetFloor(null);
        setIsElevatorCabinDoorOpen(true);
        setIsElevatorMoving(false);
        setIsElevatorIntercomActive(false);
        setIsElevatorOpen(true);
      },
      'Du gehst über den kurzen Flur der 3. Etage in die wartende Aufzugkabine. Drücke am Panel rechts „G“, um hinunter in die Lobby zu fahren.'
    );
  }, [clearElevatorTimers, runFilmTransition, transitionState.phase]);

  const executeGasseHotspotAction = useCallback(
    (action: GassePendingAction) => {
      const hotspot = GASSE_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      if (action.withItem) {
        const item = INVENTORY_ITEMS[action.withItem];
        setSelectedItemId(null);
        if (action.hotspotId === 'gasse-karton-npc') {
          let replyText = '';
          if (action.withItem === 'data-capsule') {
            tronSounds.playBeep();
            replyText =
              '„Whoa… steck diese Konzern-Datenkapsel bloß weg, Kumpel! Wenn hier hinten die Scanner anschlagen, brennt uns die ganze Gasse ab.“';
          } else if (action.withItem === 'grid-keycard') {
            tronSounds.playTick(700);
            replyText =
              '„Schicke Grid-Keycard… aber für mich ist die wertlos. Ich bleib lieber unsichtbar im Pappkarton.“';
          } else if (action.withItem === 'crowbar') {
            tronSounds.playError();
            replyText =
              '„Hey, nimm das Brecheisen runter! Mein Karton ist sowieso nur aus Pappe, da gibt’s nichts aufzuhebeln.“';
          } else {
            tronSounds.playTick(640);
            replyText = `Die Augen im Karton mustern „${item.name}“ misstrauisch. „Damit kann ich hier hinten im Regen nichts anfangen, danke.“`;
          }
          setDialogSpeaker('OBDACHLOSER // KARTON-UNTERSCHLUPF');
          setDialogText(replyText);
          setActiveConversation({
            npcId: 'gasse-karton-npc',
            npcName: 'OBDACHLOSER',
            npcRole: 'Karton-Unterschlupf · Sektor 7',
            speaker: 'OBDACHLOSER // KARTON-UNTERSCHLUPF',
            text: replyText,
            accent: 'cyan',
            canContinue: true,
          });
          return;
        }
        if (action.hotspotId === 'gasse-door-left' && action.withItem === 'grid-keycard') {
          tronSounds.playError();
          setDialogSpeaker('TERMINAL // HINTERHOF');
          setDialogText(
            'Die Grid-Keycard blinkt kurz rot – dieses alte Tastenfeld erwartet eine eigene Service-Kennung.'
          );
        } else {
          tronSounds.playError();
          setDialogSpeaker('KAI // SEITENGASSE');
          setDialogText(
            `„${item.name}“ lässt sich mit „${hotspot?.label ?? 'diesem Objekt'}“ hier noch nicht kombinieren.`
          );
        }
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      const speakWithKartonNpc = () => {
        tronSounds.playTick(680);
        const line =
          KARTON_NPC_DIALOGUES[kartonNpcDialogueIndexRef.current % KARTON_NPC_DIALOGUES.length];
        kartonNpcDialogueIndexRef.current += 1;
        setDialogSpeaker('OBDACHLOSER // KARTON-UNTERSCHLUPF');
        setDialogText(line);
        setActiveConversation({
          npcId: 'gasse-karton-npc',
          npcName: 'OBDACHLOSER',
          npcRole: 'Karton-Unterschlupf · Sektor 7',
          speaker: 'OBDACHLOSER // KARTON-UNTERSCHLUPF',
          text: line,
          accent: 'cyan',
          canContinue: true,
        });
      };

      if (action.verb === 'look') {
        tronSounds.playTick(750);
        setDialogSpeaker('KAI // SEITENGASSE');
        switch (action.hotspotId) {
          case 'gasse-exit':
            setDialogText(
              'Die schmale Gasse öffnet sich hier wieder nach vorne zur beleuchteten Hauptstraße von Downtown (Sektor 7).'
            );
            break;
          case 'gasse-door-left':
            setDialogText(
              'Eine schwere Stahl-Doppeltür mit cyanfarbenem Neonrahmen und einem bernsteinfarbenen Tastenfeld daneben.'
            );
            break;
          case 'gasse-door-right':
            setDialogText(
              'Eine verschlossene Seitentür in der rechten Hauswand unterhalb der schmalen Dachkante.'
            );
            break;
          case 'gasse-ladder':
            setDialogText(
              'Eine durchgehende Wartungsleiter führt die rechte Hauswand hinauf direkt über die Brüstung auf das Dach.'
            );
            break;
          case 'gasse-vent':
            setDialogText(
              'Ein schweres Lüftungsgitter in der Sackgassen-Mauer. Dahinter brummen Abluftventilatoren, eine orange Status-LED glimmt.'
            );
            break;
          case 'gasse-karton-npc':
            setDialogText(
              'Ein provisorischer Unterschlupf aus verstärktem Karton, notdürftig mit cyan- und magentafarbenen Leuchtkabeln isoliert. Aus dem Schatten zwischen den Klappen starrt dich ein Paar leuchtender Augen an.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        if (action.hotspotId === 'gasse-karton-npc') {
          speakWithKartonNpc();
          return;
        }
        tronSounds.playTick(620);
        setDialogSpeaker('KAI // SEITENGASSE');
        setDialogText(
          'Deine Stimme hallt kurz zwischen den hohen Betonwänden wider – von hier aus antwortet niemand.'
        );
        return;
      }

      if (action.verb === 'take') {
        tronSounds.playError();
        if (action.hotspotId === 'gasse-karton-npc') {
          setDialogSpeaker('OBDACHLOSER // KARTON-UNTERSCHLUPF');
          setDialogText(
            '„Hey! Such dir dein eigenes Penthouse, Kleiner!“ Der Karton wackelt empört – der bleibt definitiv hier stehen.'
          );
          return;
        }
        setDialogSpeaker('KAI // NEHMEN');
        setDialogText(
          `„${hotspot?.label ?? 'Das'}“ ist fest in der Gasse verbaut und lässt sich nicht mitnehmen.`
        );
        return;
      }

      if (action.verb === 'open') {
        switch (action.hotspotId) {
          case 'gasse-karton-npc':
            tronSounds.playError();
            setDialogSpeaker('OBDACHLOSER // KARTON-UNTERSCHLUPF');
            setDialogText(
              'Du greifst nach der vorderen Kartonklappe – ein scharfes Zischen aus dem Dunkeln lässt dich sofort zurückzucken. „Finger weg von meiner Haustür!“'
            );
            break;
          case 'gasse-door-left':
            tronSounds.playError();
            setDialogSpeaker('TERMINAL // DOPPELTÜR');
            setDialogText(
              'Verschlossen! Die schwere Stahl-Doppeltür lässt sich ohne Service-Code am Tastenfeld nicht öffnen.'
            );
            break;
          case 'gasse-door-right':
            tronSounds.playError();
            setDialogSpeaker('SEITENTÜR // RECHTS');
            setDialogText(
              'Du drückst gegen die Klinke der Seitentür – sie ist von innen fest verriegelt.'
            );
            break;
          case 'gasse-vent':
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(
              'Die Schrauben des Lüftungsgitters sitzen bombenfest – ohne Werkzeug lässt sich der Schacht nicht öffnen.'
            );
            break;
          case 'gasse-exit':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(
              'Der Ausgang nach Downtown ist bereits offen – nutze „Benutzen“, um zurückzugehen.'
            );
            break;
          default:
            tronSounds.playTick(580);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(`„${hotspot?.label ?? 'Das'}“ lässt sich nicht öffnen.`);
            break;
        }
        return;
      }

      // 5. Use verb
      switch (action.hotspotId) {
        case 'gasse-karton-npc':
          speakWithKartonNpc();
          break;
        case 'gasse-exit':
          handleExitGasse();
          break;
        case 'gasse-door-left':
          tronSounds.playError();
          setDialogSpeaker('TERMINAL // DOPPELTÜR');
          setDialogText(
            'Verschlossen! Das orange Tastenfeld neben der Doppeltür reagiert noch nicht – dieser Bereich ist gerade erst im Ausbau.'
          );
          break;
        case 'gasse-door-right':
          tronSounds.playError();
          setDialogSpeaker('SEITENTÜR // RECHTS');
          setDialogText('Die Seitentür ist von innen verriegelt und gibt keinen Millimeter nach.');
          break;
        case 'gasse-ladder':
          tronSounds.playTick(760);
          setDialogSpeaker('KAI // DACH-LEITER');
          setDialogText(
            'Die Leiter führt hoch aufs Dach des Nachbargebäudes. Der obere Dachbereich wird im nächsten Schritt weiter ausgebaut!'
          );
          break;
        case 'gasse-vent':
          tronSounds.playTick(640);
          setDialogSpeaker('KAI // LÜFTUNGSSCHACHT');
          setDialogText(
            'Das Gitter ist fest verschraubt – leichter kühler Luftzug strömt aus den tieferen Schächten heraus.'
          );
          break;
      }
    },
    [applyPlayerDomState, handleExitGasse]
  );

  const executeLobbyHotspotAction = useCallback(
    (action: LobbyPendingAction) => {
      const hotspot = LOBBY_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      if (action.withItem) {
        const usedItem = action.withItem;
        setSelectedItemId(null);
        tronSounds.playError();
        setDialogSpeaker('KAI // ROOMS LOBBY');
        setDialogText(
          `„${INVENTORY_ITEMS[usedItem].name}“ bringt hier bei „${
            hotspot?.label ?? 'dieser Stelle'
          }“ nichts.`
        );
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(740);
        setDialogSpeaker('KAI // ANALYSE');
        switch (action.hotspotId) {
          case 'lobby-exit':
            setDialogText(
              'Die dunkle Eingangsmatte an der Schwelle zurück auf die regennasse Straße von Downtown (Sektor 7).'
            );
            break;
          case 'lobby-mailboxes':
            setDialogText(
              'Cyan und orange umrahmte Briefkasten- und Schließfach-Anlage samt Gegensprechanlage. Eine Status-LED blinkt darüber.'
            );
            break;
          case 'lobby-packages':
            setDialogText(
              'Ein zugeklebter brauner Lieferkarton lehnt direkt vor den Schließfächern – adressiert an „Kapsel 7A“.'
            );
            break;
          case 'lobby-camera':
            setDialogText(
              lobbyCameraMode === 'auto'
                ? 'Die schwenkbare Überwachungskamera über dem Empfang tastet mit ihrem roten Sensor langsam nach links und rechts die Lobby ab.'
                : lobbyCameraMode === 'left'
                ? 'Die Überwachungskamera über dem Empfang ist gerade fest nach links auf das Treppenhaus ausgerichtet.'
                : 'Die Überwachungskamera über dem Empfang ist gerade fest nach rechts auf den Empfangsschalter gerichtet.'
            );
            break;
          case 'lobby-concierge':
            setDialogText(
              'Der verglaste Empfangsschalter auf der rechten Seite mit ausgehängten Haus-Pinnwänden.'
            );
            break;
          case 'lobby-elevator':
            setDialogText(
              isElevatorOpen
                ? 'Die Stahltüren des Aufzugs stehen offen – im Inneren leuchtet die Kabine.'
                : 'Ein schwerer Haus-Aufzug mit roter Statuslampe über der Tür und Ruf-Tastern rechts daneben.'
            );
            break;
          case 'lobby-stairs':
            setDialogText(
              'Ein neonumrahmtes Treppenhaus mit massiven Stufen und Handlauf – führt direkt in die oberen Wohngeschosse.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        tronSounds.playTick(560);
        setDialogSpeaker('KAI // SPRECHEN');
        if (action.hotspotId === 'lobby-camera') {
          setDialogText(
            'Du winkst kurz hoch in die Linse – das kleine rote Statuslicht blinkt unbeeindruckt weiter.'
          );
        } else if (action.hotspotId === 'lobby-concierge') {
          setDialogText(
            'Hinter der getönten Glasscheibe ist gerade niemand – nur ein leises Summen kommt aus der Sprechanlage.'
          );
        } else if (action.hotspotId === 'lobby-mailboxes') {
          setDialogText(
            'Die Gegensprechanlage über den Briefkästen knackt kurz, bleibt dann aber stumm.'
          );
        } else {
          setDialogText(
            'In der stillen Eingangshalle hallt deine Stimme leicht von den kühlen Fliesen wider.'
          );
        }
        return;
      }

      if (action.verb === 'take') {
        tronSounds.playError();
        setDialogSpeaker('KAI // NEHMEN');
        if (action.hotspotId === 'lobby-packages') {
          setDialogText(
            'Das Paket ist an einen Nachbarn in Kapsel 7A adressiert – das lässt du besser stehen.'
          );
        } else {
          setDialogText(
            `„${hotspot?.label ?? 'Das'}“ ist fest in der Lobby verbaut und lässt sich nicht mitnehmen.`
          );
        }
        return;
      }

      if (action.verb === 'open') {
        switch (action.hotspotId) {
          case 'lobby-exit':
            handleExitLobby();
            break;
          case 'lobby-mailboxes':
            tronSounds.playServoOpen();
            setHasCheckedMailbox(true);
            setDialogSpeaker('POSTFACH // KAI');
            setDialogText(
              'Piep! Du klappst dein Postfach auf: Nur eine digitale Miet-Erinnerung von „ROOMS Management“ und ein alter Soja-Ramen-Gutschein.'
            );
            break;
          case 'lobby-packages':
            tronSounds.playError();
            setDialogSpeaker('LIEFERPAKET');
            setDialogText(
              'Fremde Post öffnet man nicht – auf dem Etikett steht „Kapsel 7A“.'
            );
            break;
          case 'lobby-elevator':
            if (isElevatorOpen) {
              tronSounds.playTick(700);
              setDialogSpeaker('AUFZUG');
              setDialogText(
                'Der Aufzug steht bereits offen – wähle „Benutzen“, um einzusteigen!'
              );
            } else {
              tronSounds.playServoOpen();
              setIsElevatorOpen(true);
              setDialogSpeaker('AUFZUG // OFFEN');
              setDialogText(
                'Ding! Die schweren Schiebetüren gleiten auf und geben die Kabine frei.'
              );
            }
            break;
          case 'lobby-stairs':
            tronSounds.playTick(620);
            setDialogSpeaker('TREPPENHAUS');
            setDialogText(
              'Kein Türschloss nötig – der Aufgang steht offen, aber der Aufzug nebenan ist deutlich bequemer.'
            );
            break;
          default:
            tronSounds.playTick(580);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(`„${hotspot?.label ?? 'Das'}“ lässt sich hier nicht weiter öffnen.`);
            break;
        }
        return;
      }

      // 5. Use verb
      switch (action.hotspotId) {
        case 'lobby-exit':
          handleExitLobby();
          break;
        case 'lobby-mailboxes':
          tronSounds.playServoOpen();
          setHasCheckedMailbox(true);
          setDialogSpeaker('POSTFACH // KAI');
          setDialogText(
            'Du scannst deinen Chip an den Briefkästen: Nur eine digitale Miet-Erinnerung und ein alter Soja-Ramen-Gutschein – keine neuen Pakete.'
          );
          break;
        case 'lobby-packages':
          tronSounds.playTick(600);
          setDialogSpeaker('LIEFERPAKET');
          setDialogText(
            'Du hebst den Karton kurz an – ziemlich schwer, vermutlich Ersatzteile für den Nachbarn in 7A.'
          );
          break;
        case 'lobby-camera': {
          const nextMode: LobbyCameraMode =
            lobbyCameraMode === 'auto' ? 'left' : lobbyCameraMode === 'left' ? 'right' : 'auto';
          setLobbyCameraMode(nextMode);
          tronSounds.playServoOpen();
          setDialogSpeaker('SICHERHEITSKAMERA // STEUERUNG');
          setDialogText(
            nextMode === 'left'
              ? 'Bzzz – der Stellmotor dreht die Überwachungskamera nach links Richtung Treppenhaus.'
              : nextMode === 'right'
              ? 'Bzzz – der Stellmotor schwenkt die Überwachungskamera nach rechts über den Empfang.'
              : 'Bzzz – automatischer Schwenkmodus aktiviert: Die Kamera dreht sich wieder selbstständig nach links und rechts.'
          );
          break;
        }
        case 'lobby-concierge':
          tronSounds.playHologramBoot();
          setDialogSpeaker('EMPFANG // HAUS-PINNWAND');
          setDialogText(
            'An der Pinnwand hängen Hausordnung, Wartungsplan für den Aufzug und eine Warnung vor Stromschwankungen in Sektor 7.'
          );
          break;
        case 'lobby-elevator':
          if (!isElevatorOpen) {
            tronSounds.playServoOpen();
            setIsElevatorOpen(true);
            setDialogSpeaker('AUFZUG // OFFEN');
            setDialogText(
              'Ding! Du rufst den Aufzug – die Schiebetüren gleiten auf. Klicke noch einmal hinein, um in die Kabine zu steigen!'
            );
          } else {
            handleEnterElevator();
          }
          break;
        case 'lobby-stairs':
          tronSounds.playTick(600);
          setDialogSpeaker('TREPPENHAUS');
          setDialogText(
            'Du wirfst einen Blick die Stufen hinauf bis zum ersten Absatz – ziemlich hoch bis in den 3. Stock. Der Aufzug spart Zeit.'
          );
          break;
      }
    },
    [applyPlayerDomState, handleEnterElevator, handleExitLobby, isElevatorOpen, lobbyCameraMode]
  );

  const startElevatorTravel = useCallback(
    (destFloor: ElevatorFloorId) => {
      if (isElevatorMoving) {
        tronSounds.playError();
        setDialogSpeaker('AUFZUG // FAHRT LÄUFT');
        setDialogText('Der Fahrstuhl ist gerade in Bewegung – warte einen Moment bis zum Halt.');
        return;
      }
      if (elevatorFloor === destFloor) {
        if (!isElevatorCabinDoorOpen) {
          tronSounds.playServoOpen();
          setIsElevatorCabinDoorOpen(true);
        } else {
          tronSounds.playTick(680);
        }
        setDialogSpeaker(`AUFZUG // ETAGE ${destFloor}`);
        setDialogText(
          destFloor === 'G'
            ? 'Du bist bereits im Erdgeschoss (G) – die Tür zur ROOMS Lobby steht offen.'
            : destFloor === '2'
            ? 'Du hältst bereits auf Etage 2. Gedimmtes Notlicht flackert draußen auf dem Flur.'
            : 'Du stehst bereits auf Etage 3 – hier draußen liegt der Wohnkapsel-Flur (Kapsel 3B).'
        );
        return;
      }

      clearElevatorTimers();
      setIsElevatorMoving(true);
      setElevatorTargetFloor(destFloor);

      const floorOrder: ElevatorFloorId[] = ['G', '2', '3'];
      const startIdx = floorOrder.indexOf(elevatorFloor);
      const endIdx = floorOrder.indexOf(destFloor);
      const stepFloors: ElevatorFloorId[] = [];
      if (startIdx < endIdx) {
        for (let i = startIdx + 1; i <= endIdx; i++) stepFloors.push(floorOrder[i]);
      } else {
        for (let i = startIdx - 1; i >= endIdx; i--) stepFloors.push(floorOrder[i]);
      }

      const closeDelay = isElevatorCabinDoorOpen ? 560 : 80;
      if (isElevatorCabinDoorOpen) {
        tronSounds.playServoClose();
        setIsElevatorCabinDoorOpen(false);
        setDialogSpeaker('AUFZUG // ABFAHRT');
        setDialogText(`Die Kabinentür schließt sich. Ziel: Etage ${destFloor}…`);
      } else {
        tronSounds.playTick(540);
        setDialogSpeaker('AUFZUG // ABFAHRT');
        setDialogText(`Der Fahrstuhl setzt sich Richtung Etage ${destFloor} in Bewegung…`);
      }

      stepFloors.forEach((stepFl, idx) => {
        const at = closeDelay + (idx + 1) * 720;
        const timer = window.setTimeout(() => {
          setElevatorFloor(stepFl);
          if (idx === stepFloors.length - 1) {
            tronSounds.playBeep();
            setIsElevatorMoving(false);
            setElevatorTargetFloor(null);
            setIsElevatorCabinDoorOpen(true);
            window.setTimeout(() => tronSounds.playServoOpen(), 80);
            setDialogSpeaker(`AUFZUG // ETAGE ${destFloor}`);
            setDialogText(
              destFloor === 'G'
                ? 'Ding! Erdgeschoss (G) erreicht. Die Tür gleitet auf – draußen liegt wieder die ROOMS Lobby.'
                : destFloor === '2'
                ? 'Ding! 2. Etage erreicht. Durch den Türspalt sieht man den ruhigen Korridor mit gedimmtem Bernsteinlicht.'
                : 'Ding! 3. Etage erreicht. Draußen leuchtet die Türkennzeichnung zu Kais Apartment (3B) – klicke in die offene Tür, um deine Wohnung zu betreten.'
            );
          } else {
            tronSounds.playTick(620);
          }
        }, at);
        elevatorTimersRef.current.push(timer);
      });
    },
    [clearElevatorTimers, elevatorFloor, isElevatorCabinDoorOpen, isElevatorMoving]
  );

  const triggerElevatorIntercom = useCallback(() => {
    tronSounds.playLaserScan();
    setIsElevatorIntercomActive(true);
    const t = window.setTimeout(() => setIsElevatorIntercomActive(false), 1600);
    elevatorTimersRef.current.push(t);
    setDialogSpeaker('SPRECHANLAGE // ROOMS SERVICE');
    setDialogText(
      'Bzzzt – ein kurzes Knacken in der Haus-Sprechanlage: „ROOMS Gebäude-Automatik aktiv. Alle Aufzugsysteme im Normalbetrieb.“'
    );
  }, []);

  const executeElevatorHotspotAction = useCallback(
    (action: ElevatorPendingAction) => {
      const hotspot = ELEVATOR_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      if (action.withItem) {
        const usedItem = action.withItem;
        setSelectedItemId(null);
        if (action.hotspotId === 'elevator-door' && usedItem === 'grid-keycard') {
          tronSounds.playBeep();
          setDialogSpeaker('TÜRSENSOR // GRID-KEYCARD');
          setDialogText(
            'Du hältst die Grid-Keycard an den schmalen Türsensor: Ein grüner Bestätigungston piept, aber dieser Wohnblock-Aufzug fährt bereits für alle Mieter frei zwischen G, 2 und 3.'
          );
        } else {
          tronSounds.playError();
          setDialogSpeaker('KAI // AUFZUGKABINE');
          setDialogText(
            `„${INVENTORY_ITEMS[usedItem].name}“ bringt bei „${
              hotspot?.label ?? 'dieser Stelle'
            }“ nichts.`
          );
        }
        return;
      }

      if (action.panelControl) {
        if (action.panelControl === 'O/C') {
          if (isElevatorMoving) {
            tronSounds.playError();
            setDialogSpeaker('AUFZUG // TÜR');
            setDialogText('Während der Fahrt bleibt die Sicherheitstür verriegelt.');
            return;
          }
          if (isElevatorCabinDoorOpen) {
            tronSounds.playServoClose();
            setIsElevatorCabinDoorOpen(false);
            setDialogSpeaker('AUFZUG // O/C');
            setDialogText('Du drückst auf O/C – die Schiebetür der Kabine schließt sich.');
          } else {
            tronSounds.playServoOpen();
            setIsElevatorCabinDoorOpen(true);
            setDialogSpeaker('AUFZUG // O/C');
            setDialogText('Du drückst auf O/C – die Schiebetür gleitet wieder auf.');
          }
        } else if (action.panelControl === 'BUTTON') {
          triggerElevatorIntercom();
        } else {
          startElevatorTravel(action.panelControl);
        }
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(740);
        setDialogSpeaker('KAI // AUFZUG');
        switch (action.hotspotId) {
          case 'elevator-door':
            setDialogText(
              isElevatorCabinDoorOpen
                ? elevatorFloor === 'G'
                  ? 'Die orange umrahmte Schiebetür steht offen und gibt den Blick zurück in die ROOMS Lobby frei.'
                  : elevatorFloor === '3'
                  ? 'Die Aufzugtür steht auf Etage 3 offen – draußen liegt der kurze Flur direkt zu deinem Apartment (3B).'
                  : `Die Aufzugtür steht auf Etage ${elevatorFloor} offen – draußen liegt der schmale Wohnhaus-Flur.`
                : 'Eine zweiflügelige Stahltür in leuchtendem Orange-Neon, mit einem schmalen Karten-Sensor auf der linken Türhälfte.'
            );
            break;
          case 'elevator-panel':
            setDialogText(
              `Ein cyan leuchtendes Bedienpanel rechts neben der Tür: Stockwerke G, 2 und 3 (aktuell: ${elevatorFloor}), der Tür-Taster O/C und unten der orange Druckknopf.`
            );
            break;
          case 'elevator-handrail':
            setDialogText(
              'Ein robuster Handlauf aus gebürstetem Stahl an der linken Kabinenwand mit einer dünnen Cyan-Lichtleiste.'
            );
            break;
          case 'elevator-lights':
            setDialogText(
              'Vier trapezförmige Deckenleuchten tauchen die schmale Kabine in kaltes Neon-Weiß.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        if (action.hotspotId === 'elevator-panel') {
          triggerElevatorIntercom();
          return;
        }
        tronSounds.playTick(560);
        setDialogSpeaker('KAI // SPRECHEN');
        setDialogText(
          'Deine Stimme klingt in der metallischen Aufzugkabine angenehm gedämpft.'
        );
        return;
      }

      if (action.verb === 'take') {
        tronSounds.playError();
        setDialogSpeaker('KAI // NEHMEN');
        setDialogText(
          `„${hotspot?.label ?? 'Das'}“ ist fest in der Aufzugkabine verschraubt.`
        );
        return;
      }

      if (action.verb === 'open') {
        if (action.hotspotId === 'elevator-door') {
          if (isElevatorMoving) {
            tronSounds.playError();
            setDialogSpeaker('AUFZUG');
            setDialogText('Während der Fahrt lässt sich die Kabinentür nicht öffnen.');
          } else if (isElevatorCabinDoorOpen) {
            if (elevatorFloor === 'G') {
              handleExitElevator();
            } else if (elevatorFloor === '3') {
              handleEnterApartment();
            } else {
              tronSounds.playTick(680);
              setDialogSpeaker(`AUFZUG // ETAGE ${elevatorFloor}`);
              setDialogText(
                `Die Tür steht bereits auf Etage ${elevatorFloor} offen. Fahre nach „G“ für die Lobby oder „3“ für dein Apartment.`
              );
            }
          } else {
            tronSounds.playServoOpen();
            setIsElevatorCabinDoorOpen(true);
            setDialogSpeaker('AUFZUG // TÜR OFFEN');
            setDialogText('Die Schiebetür der Kabine gleitet auf.');
          }
        } else {
          tronSounds.playTick(580);
          setDialogSpeaker('KAI // ÖFFNEN');
          setDialogText(`„${hotspot?.label ?? 'Das'}“ lässt sich nicht öffnen.`);
        }
        return;
      }

      // 5. Use verb
      switch (action.hotspotId) {
        case 'elevator-door':
          if (isElevatorMoving) {
            tronSounds.playError();
            setDialogSpeaker('AUFZUG');
            setDialogText('Warte kurz, bis der Aufzug auf der Zieletage angehalten hat.');
          } else if (!isElevatorCabinDoorOpen) {
            tronSounds.playServoOpen();
            setIsElevatorCabinDoorOpen(true);
            setDialogSpeaker('AUFZUG // TÜR OFFEN');
            setDialogText('Die Aufzugtür öffnet sich.');
          } else if (elevatorFloor === 'G') {
            handleExitElevator();
          } else if (elevatorFloor === '3') {
            handleEnterApartment();
          } else {
            tronSounds.playTick(680);
            setDialogSpeaker(`AUFZUG // ETAGE ${elevatorFloor}`);
            setDialogText(
              'Draußen liegt der stille Korridor der 2. Etage. Drücke am Bedienpanel rechts auf „G“ für die Lobby oder „3“ für dein Apartment.'
            );
          }
          break;
        case 'elevator-panel': {
          const cycle: ElevatorFloorId[] = ['G', '2', '3'];
          const nextFloor = cycle[(cycle.indexOf(elevatorFloor) + 1) % cycle.length];
          startElevatorTravel(nextFloor);
          break;
        }
        case 'elevator-handrail':
          tronSounds.playTick(600);
          setDialogSpeaker('KAI // HANDLAUF');
          setDialogText(
            'Du stützt dich kurz am kühlen Metallhandlauf ab. Alles wirkt überraschend solide gewartet.'
          );
          break;
        case 'elevator-lights':
          tronSounds.playTick(640);
          setDialogSpeaker('KAI // BELEUCHTUNG');
          setDialogText(
            'Die Deckenleuchten laufen über das Hausnetz – keinen Schalter zum Ausschalten in Sicht.'
          );
          break;
      }
    },
    [
      applyPlayerDomState,
      elevatorFloor,
      handleEnterApartment,
      handleExitElevator,
      isElevatorCabinDoorOpen,
      isElevatorMoving,
      startElevatorTravel,
      triggerElevatorIntercom,
    ]
  );

  const executeApartmentHotspotAction = useCallback(
    (action: ApartmentPendingAction) => {
      const hotspot = APARTMENT_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      if (action.withItem) {
        const usedItem = action.withItem;
        setSelectedItemId(null);
        tronSounds.playError();
        setDialogSpeaker('KAI // APARTMENT 3B');
        setDialogText(
          `„${INVENTORY_ITEMS[usedItem].name}“ bringt bei „${
            hotspot?.label ?? 'dieser Stelle'
          }“ nichts.`
        );
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(740);
        setDialogSpeaker('KAI // APARTMENT 3B');
        switch (action.hotspotId) {
          case 'apt-exit':
            setDialogText(
              'Die beleuchtete Wohnungsschwelle führt hinaus auf den kurzen Flur der 3. Etage – direkt zum ROOMS Aufzug.'
            );
            break;
          case 'apt-sideboard':
            setDialogText(
              'Mein kompaktes Cyber-Sideboard samt Heim-Server-Rack. Die cyan Leiste läuft stabil, nur die Status-LED daneben glüht gedämpft orange.'
            );
            break;
          case 'apt-window-left':
            setDialogText(
              'Durch das breite Panoramafenster sieht man die Türme von Sektor 7 und einzelne Gleiter in der Nachtluft vorbeiziehen.'
            );
            break;
          case 'apt-window-right':
            setDialogText(
              'Durch das rechte Hochfenster leuchten entfernte Konzern-Reklamen und ein schwebender Shuttle-Verkehr.'
            );
            break;
          case 'apt-table':
            setDialogText(
              'Der Rauchglas-Esstisch auf dem Cyan-Teppich ist komplett abgeräumt. Auf dem orangen Platzset fehlt heute Abend jede Wärme…'
            );
            break;
          case 'apt-console':
            setDialogText(
              'Die schmale Wandkonsole steuert Ambient-Beleuchtung und Diagnose meiner Wohnkapsel.'
            );
            break;
          case 'apt-holopanel':
            setDialogText(
              'Auf dem Wand-Holo-Panel laufen das aktuelle Systemdatum, die 7-Tage-Wetterprognose für Sektor 7 und meine nächsten Termine. Mit „Benutzen“ lässt sich das Hologramm groß aufrufen.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        tronSounds.playTick(560);
        setDialogSpeaker('KAI // SPRECHEN');
        setDialogText(
          'Das Apartment bleibt still – nur das leise Summen meines Server-Racks füllt den Raum.'
        );
        return;
      }

      if (action.verb === 'take') {
        tronSounds.playError();
        setDialogSpeaker('KAI // NEHMEN');
        setDialogText(
          `„${hotspot?.label ?? 'Das'}“ bleibt an seinem Platz in der Wohnung.`
        );
        return;
      }

      if (action.verb === 'open') {
        if (action.hotspotId === 'apt-exit') {
          handleExitApartment();
          return;
        }
        if (action.hotspotId === 'apt-holopanel') {
          tronSounds.playHologramBoot();
          setIsHoloPanelOpen(true);
          setDialogSpeaker('WAND-HOLO-PANEL // KAPSEL 3B');
          setDialogText(
            'Das Hologramm fährt direkt vor dir hoch: 7-Tage-Wetter für Sektor 7, aktuelles Datum und Kais Termine.'
          );
          return;
        }
        if (action.hotspotId === 'apt-sideboard') {
          tronSounds.playServoOpen();
          setDialogSpeaker('SERVER-RACK // LÜFTERKLAPPE');
          setDialogText(
            'Du schiebst die Abdeckung des Sideboards kurz auf: Alles sauber verkabelt, Reserve-Chips liegen aber gerade keine darin.'
          );
          return;
        }
        tronSounds.playTick(580);
        setDialogSpeaker('KAI // ÖFFNEN');
        setDialogText(`„${hotspot?.label ?? 'Das'}“ lässt sich nicht öffnen.`);
        return;
      }

      // 5. Use verb
      switch (action.hotspotId) {
        case 'apt-exit':
          handleExitApartment();
          break;
        case 'apt-console': {
          const nextBoost = !isApartmentAmbientBoosted;
          setIsApartmentAmbientBoosted(nextBoost);
          tronSounds.playBeep();
          setDialogSpeaker('RAUMSTEUERUNG // KONSOLE');
          setDialogText(
            nextBoost
              ? 'Klick – du schaltest das Cyan-Neon-Ambiente in deinem Apartment eine Stufe heller.'
              : 'Klick – du dimmst die Neonleisten des Apartments wieder auf Nachtmodus.'
          );
          break;
        }
        case 'apt-holopanel':
          tronSounds.playHologramBoot();
          setIsHoloPanelOpen(true);
          setDialogSpeaker('WAND-HOLO-PANEL // KAPSEL 3B');
          setDialogText(
            'Das Hologramm fährt direkt vor dir hoch: 7-Tage-Wetter für Sektor 7, aktuelles Datum und Kais Termine.'
          );
          break;
        case 'apt-sideboard':
          tronSounds.playLaserScan();
          setDialogSpeaker('HEIM-SERVER // DIAGNOSE');
          setDialogText(
            'Kurzcheck am Server-Rack: Lokale Backups verschlüsselt, Netzwerklast niedrig. Keine neuen Nachrichten im privaten Postfach.'
          );
          break;
        case 'apt-table':
          tronSounds.playTick(600);
          setDialogSpeaker('KAI // ESSTISCH');
          setDialogText(
            'Du fährst kurz über die kühle Rauchglasplatte. Zeit aufzubrechen – unten in Sektor 7 wartet Arbeit.'
          );
          break;
        case 'apt-window-left':
        case 'apt-window-right':
          tronSounds.playTick(620);
          setDialogSpeaker('KAI // AUSBLICK');
          setDialogText(
            'Die Fenster der Wohnkapsel bleiben versiegelt. Draußen glitzern die Lichter von Sektor 7.'
          );
          break;
      }
    },
    [applyPlayerDomState, handleExitApartment, isApartmentAmbientBoosted]
  );

  const executeParkhausHotspotAction = useCallback(
    (action: ParkhausPendingAction) => {
      const hotspot = PARKHAUS_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      const openParkhausBarrier = (reasonText: string) => {
        if (isBarrierOpen) {
          tronSounds.playTick(720);
          setDialogSpeaker('PARKHAUS // SCHRANKE');
          setDialogText('Die Parkhaus-Schranke steht bereits oben – du kannst jetzt einfach in den Tunnel gehen!');
          return;
        }
        tronSounds.playServoOpen();
        setIsBarrierOpen(true);
        setDialogSpeaker('SYSTEM // PARKDECK');
        setDialogText(reasonText);
      };

      if (action.withItem) {
        const usedItem = action.withItem;
        setSelectedItemId(null);
        if (action.hotspotId === 'parkhaus-barrier') {
          if (usedItem === 'opto-cable') {
            openParkhausBarrier(
              'Klick! Du verbindest das Opto-Kabel direkt mit dem Schranken-Gehäuse. Der cyan-pinke Schrankenbaum schwenkt surrend nach oben und gibt den Tunnel frei!'
            );
          } else {
            openParkhausBarrier(
              `Du setzt „${INVENTORY_ITEMS[usedItem].name}“ am Schaltkasten an – der Wartungskontakt löst aus, und der cyan-pinke Schrankenbaum klappt surrend nach oben!`
            );
          }
          return;
        }
        tronSounds.playError();
        setDialogSpeaker('KAI // PARKHAUS');
        setDialogText(
          `„${INVENTORY_ITEMS[usedItem].name}“ bringt hier bei „${
            hotspot?.label ?? 'dieser Stelle'
          }“ nichts.`
        );
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(740);
        setDialogSpeaker('KAI // ANALYSE');
        switch (action.hotspotId) {
          case 'parkhaus-exit':
            setDialogText(
              'Der neonumrahmte Bürgersteig führt direkt zurück zur Hauptstraße von Downtown (Sektor 7).'
            );
            break;
          case 'parkhaus-barrier':
            setDialogText(
              isBarrierOpen
                ? 'Die cyan-pinke Schranke steht senkrecht offen – der Wartungs-Port leuchtet stabil grün-cyan.'
                : 'Eine massive Schranke mit cyan-pinken Leuchtsegmenten. Am Schaltkasten links sitzt ein manueller Wartungs-Schalter.'
            );
            break;
          case 'parkhaus-tunnel':
            setDialogText(
              isBarrierOpen
                ? 'Der gerippte Neon-Tunnel führt tief hinab ins Parkdeck. Der Weg nach drinnen ist frei!'
                : 'Ein steiler Einfahrtstunnel mit cyan leuchtenden Rippen – die geschlossene Schranke versperrt noch den Zugang.'
            );
            break;
          case 'parkhaus-sign':
            setDialogText(
              'Ein turmhohes, pink glühendes „PARKING“-Schild über der linken Gebäudekante.'
            );
            break;
          case 'parkhaus-side-door':
            setDialogText(
              'Ein schmales Schaufenster neben einer verriegelten Wartungstür rechts von der Einfahrt.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        if (action.hotspotId === 'parkhaus-barrier') {
          openParkhausBarrier(
            'Piep! Auf dein Kommando springt die Notfall-Sprachfreigabe des Scanners an – die cyan-pinke Schranke klappt hoch und gibt den Tunnel frei!'
          );
          return;
        }
        tronSounds.playTick(560);
        setDialogSpeaker('KAI // SPRECHEN');
        setDialogText(
          'Deine Stimme hallt kurz in den leeren Betontunnel hinein – drinnen ist es verdächtig still.'
        );
        return;
      }

      if (action.verb === 'take') {
        if (action.hotspotId === 'parkhaus-barrier') {
          openParkhausBarrier(
            'Beim Anpacken am Schrankenbaum rastet das Gegengewicht aus – surrend klappt die Schranke hoch und macht die Einfahrt frei!'
          );
          return;
        }
        tronSounds.playError();
        setDialogSpeaker('KAI // NEHMEN');
        setDialogText(
          `„${hotspot?.label ?? 'Das'}“ ist fest mit dem Parkhaus verbaut und lässt sich nicht mitnehmen.`
        );
        return;
      }

      if (action.verb === 'open') {
        switch (action.hotspotId) {
          case 'parkhaus-exit':
            handleExitParkhaus();
            break;
          case 'parkhaus-barrier':
            openParkhausBarrier(
              inventory.includes('opto-cable')
                ? 'Du schließt dein Opto-Kabel am Schaltkasten an – der cyan-pinke Schrankenbaum schwenkt surrend nach oben!'
                : 'Du betätigst die Entriegelung am Schranken-Gehäuse – der cyan-pinke Schrankenbaum klappt surrend nach oben und gibt den Tunnel frei!'
            );
            break;
          case 'parkhaus-side-door':
            tronSounds.playError();
            setDialogSpeaker('NEBENEINGANG');
            setDialogText('Die Seitentür ist elektronisch verriegelt – „NUR PERSONAL“.');
            break;
          default:
            tronSounds.playTick(580);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(`„${hotspot?.label ?? 'Das'}“ lässt sich hier nicht weiter öffnen.`);
            break;
        }
        return;
      }

      // 5. Use verb
      switch (action.hotspotId) {
        case 'parkhaus-exit':
          handleExitParkhaus();
          break;
        case 'parkhaus-barrier':
          openParkhausBarrier(
            inventory.includes('opto-cable')
              ? 'Klick! Du verbindest das Opto-Kabel mit dem Schaltkasten. Die Neon-Schranke fährt nach oben und gibt den Tunnel frei!'
              : 'Du drückst den Wartungs-Schalter am Schranken-Gehäuse – klack, die cyan-pinke Schranke schwenkt nach oben und gibt den Tunnel frei!'
          );
          break;
        case 'parkhaus-tunnel':
          if (!isBarrierOpen) {
            tronSounds.playError();
            setDialogSpeaker('PARKHAUS // EINFAHRT');
            setDialogText(
              'Die geschlossene cyan-pinke Schranke versperrt noch den Tunnel. Mach zuerst etwas mit der Schranke links, damit sie hochklappt!'
            );
          } else {
            handleEnterParkhausInterior();
          }
          break;
        case 'parkhaus-sign':
          tronSounds.playTick(600);
          setDialogSpeaker('KAI // PARKHAUS');
          setDialogText(
            'Die pinken Neonröhren des „PARKING“-Schilds brummen leise in der kühlen Nachtluft.'
          );
          break;
        case 'parkhaus-side-door':
          tronSounds.playError();
          setDialogSpeaker('NEBENEINGANG');
          setDialogText(
            'Kein Zutritt ohne Mitarbeiter-Transponder. Der Weg führt durch die Parkhaus-Einfahrt.'
          );
          break;
      }
    },
    [applyPlayerDomState, handleEnterParkhausInterior, handleExitParkhaus, inventory, isBarrierOpen]
  );

  const executeParkhausInteriorHotspotAction = useCallback(
    (action: ParkhausInteriorPendingAction) => {
      const hotspot = PARKHAUS_INTERIOR_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      if (action.withItem) {
        const usedItem = action.withItem;
        setSelectedItemId(null);
        if (action.hotspotId === 'parkdeck-terminal') {
          tronSounds.playHologramBoot();
          setIsParkdeckTerminalScanned(true);
          setDialogSpeaker('BAY B3 // TERMINAL');
          setDialogText(
            usedItem === 'opto-cable'
              ? 'Du verbindest dein Opto-Kabel mit dem B3-Terminal: Im Parkdeck-Log taucht ein unautorisierter Zugang zu Bucht B3 (02:14 Uhr) auf!'
              : `Du hältst „${INVENTORY_ITEMS[usedItem].name}“ ans Lesefeld von Terminal B3 – der Status springt kurz auf Diagnose und speichert den letzten Fahrzeug-Scan.`
          );
          return;
        }
        tronSounds.playError();
        setDialogSpeaker('KAI // PARKDECK UG1');
        setDialogText(
          `„${INVENTORY_ITEMS[usedItem].name}“ bringt bei „${hotspot?.label ?? 'dieser Stelle'}“ nichts.`
        );
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(740);
        setDialogSpeaker('KAI // ANALYSE');
        switch (action.hotspotId) {
          case 'parkdeck-exit-barrier':
            setDialogText(
              'Die schmale Ausfahrt-Schranke am Ende der Perspektivgasse führt zurück nach oben zur Parkhaus-Einfahrt.'
            );
            break;
          case 'parkdeck-terminal':
            setDialogText(
              isParkdeckTerminalScanned
                ? 'Das Terminal an Säule R1 zeigt bereits aktive Bucht-B3-Logs: Jemand hat kurz nach Mitternacht eine Diagnosekapsel hier umgeladen.'
                : 'Das digitale Bay-Terminal „B3“ an der vorderen rechten Säule R1. Eine Status-Anzeige wartet auf eine Eingabe.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        tronSounds.playTick(560);
        setDialogSpeaker('KAI // SPRECHEN');
        setDialogText(
          'Deine Stimme hallt zwischen den massiven Betonpfeilern von UG1 wider – abgesehen vom Brummen der Neonröhren rührt sich niemand.'
        );
        return;
      }

      if (action.verb === 'take') {
        tronSounds.playError();
        setDialogSpeaker('KAI // NEHMEN');
        setDialogText(
          `„${hotspot?.label ?? 'Das'}“ lässt sich im Parkdeck nicht einfach einstecken.`
        );
        return;
      }

      // Open / Use
      switch (action.hotspotId) {
        case 'parkdeck-exit-barrier':
          handleExitParkhausInterior();
          break;
        case 'parkdeck-terminal':
          tronSounds.playHologramBoot();
          setIsParkdeckTerminalScanned((prev) => !prev);
          setDialogSpeaker('BAY B3 // TERMINAL');
          setDialogText(
            !isParkdeckTerminalScanned
              ? 'Terminal B3 aktiviert: Letzter Parkschein-Ping gehört zu Elizas Kurier-Drone – Route führte von Bucht B3 direkt Richtung Konzern-Viertel!'
              : 'Du schließt das Diagnose-Overlay von Bucht B3 wieder.'
          );
          break;
      }
    },
    [applyPlayerDomState, handleExitParkhausInterior, isParkdeckTerminalScanned]
  );

  const executeCafeHotspotAction = useCallback(
    (action: CafePendingAction) => {
      const hotspot = CAFE_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot) {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      if (action.withItem) {
        const item = INVENTORY_ITEMS[action.withItem];
        setSelectedItemId(null);
        if (action.hotspotId === 'cafe-npc') {
          tronSounds.playBeep();
          let replyText = `„Nettes ${item.name}, Choom – aber damit kann ich bei meinem Drink gerade nichts anfangen.“`;
          if (action.withItem === 'note-pin') {
            replyText =
              '„Fund-Notiz mit PIN 7742? Die gehört zum Nacht-Kiosk draußen auf der Straße – probier’s mal dort, Choom!“';
          } else if (action.withItem === 'grid-keycard') {
            replyText =
              '„Schicke Grid-Keycard! Steck die bloß schnell wieder ein, die brauchst du später noch für abgesperrte Sektoren.“';
          }
          setDialogSpeaker('STAMMGAST // NEON-LOUNGE');
          setDialogText(replyText);
          setActiveConversation({
            npcId: 'cafe-npc',
            npcName: 'STAMMGAST',
            npcRole: 'Neon-Lounge · Stammgast',
            speaker: 'STAMMGAST // NEON-LOUNGE',
            text: replyText,
            accent: 'magenta',
            canContinue: true,
          });
        } else if (action.hotspotId === 'cafe-barkeeper') {
          tronSounds.playBeep();
          let replyText = `„Schickes Teil, Kai (${item.name}) – aber behalten solltest du das lieber selbst.“`;
          if (action.withItem === 'note-pin') {
            replyText =
              '„Aha, eine Abhol-Notiz mit PIN 7742? Damit kannst du draußen beim Nacht-Kiosk das Schließfach knacken!“';
          } else if (action.withItem === 'grid-keycard') {
            replyText =
              '„Eine echte Grid-Keycard! Damit kommst du an den gesicherten Schranken und Toren in Sektor 7 vorbei.“';
          }
          setDialogSpeaker('JAX // BARKEEPER');
          setDialogText(replyText);
          setActiveConversation({
            npcId: 'cafe-barkeeper',
            npcName: 'JAX (BARKEEPER)',
            npcRole: 'Cyber-Café · Synth-Bar',
            speaker: 'JAX // BARKEEPER',
            text: replyText,
            accent: 'cyan',
            canContinue: true,
            actionLabel: !isCoffeeBrewed ? 'Synth-Espresso zapfen' : undefined,
          });
        } else {
          tronSounds.playError();
          setDialogSpeaker('KAI // CYBER-CAFÉ');
          setDialogText(
            `„${item.name}“ lässt sich mit „${hotspot?.label ?? 'diesem Objekt'}“ hier nicht kombinieren.`
          );
        }
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(750);
        setDialogSpeaker('KAI // CYBER-CAFÉ');
        switch (action.hotspotId) {
          case 'cafe-exit':
            setDialogText(
              'Die gläserne Eingangstür führt zurück auf die nächtliche Kreuzung von Sektor 7.'
            );
            break;
          case 'cafe-window':
            setDialogText(
              `Durch das geschwungene Panoramafenster siehst du die Neon-Türme von Downtown. ${
                isRaining
                  ? 'Draußen ziehen feine Regenschlieren an den Hochhäusern vorbei.'
                  : 'Die Straßenlichter glimmen ruhig in der Nacht.'
              }`
            );
            break;
          case 'cafe-datapad':
            setHasReadContactPad(true);
            setDialogSpeaker('DATENPAD // KONTAKT VEX');
            setDialogText(
              'Nachricht von Vex: „Musste kurz vor zum Hafen-Terminal! Trink noch einen Synth-Espresso – wir treffen uns am Pier beim Cyber-Foodtruck.“'
            );
            break;
          case 'cafe-counter':
            setDialogText(
              'Eine beleuchtete Neon-Theke mit Analyse-Display und einer verchromten Synth-Espressomaschine.'
            );
            break;
          case 'cafe-pendulum':
            setDialogText(
              'Ein edles TRON-Kugelpendel auf der Theke: Fünf verchromte Kugeln schwingen mit feinen Lichtblitzen zwischen Cyan- und Magenta-Bögen. Würde später eigentlich perfekt in dein Apartment oder ein Büro passen.'
            );
            break;
          case 'cafe-holo-menu':
            setDialogText(
              isCafeDrugsMode
                ? 'HOLO-KARTE (DRUGS-MODUS): Das Menü glüht giftgrün – Synth-Espresso (4 Cr) · Neon-Matcha (6 Cr) · „Spezial-Dosis“ [NUR AUF ANFRAGE].'
                : 'HOLO-KARTE: Synth-Espresso (4 Cr) · Neon-Matcha (6 Cr) · Chrome-Chai (5 Cr) · Quanten-Donut (3 Cr).'
            );
            break;
          case 'cafe-barkeeper':
            setDialogText(
              'Barkeeper Jax steht hinter der Synth-Bar: Vollbart, dreifarbige Neon-Strähnen im dunklen Haar, ein kybernetischer rechter Arm und eine schwarze Schürze mit leuchtenden Cyan- und Orange-Schaltkreisen.'
            );
            break;
          case 'cafe-npc':
            setDialogText(
              'Ein entspannter Stammgast im Sidecut mit leuchtendem Cyan-Visor und Headset. Vor ihm auf dem Tisch steht ein eisblauer Neon-Drink.'
            );
            break;
          case 'cafe-drink':
            setDialogText(
              'Ein hell leuchtender, eisgekühlter „Grid-Tonic“ in elektrischem Cyan. Gehört offensichtlich dem Stammgast direkt davor.'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        switch (action.hotspotId) {
          case 'cafe-npc': {
            tronSounds.playBeep();
            let line: string;
            if (hasSeenDrugsGlitch && !hasAskedNpcAboutDrugs) {
              setHasAskedNpcAboutDrugs(true);
              line =
                'Du sprichst ihn leise auf das Schild draußen an („…flackert manchmal kurz auf DRUGS?“). Er grinst schmal unter seinem Visor: „Pssst, Choom. Nur ein alter Schaltkreis vom Untergeschoss… oder man kennt irgendwann den richtigen Code für die Hintertür in der Seitengasse.“';
            } else {
              line =
                CAFE_NPC_DIALOGUES[cafeNpcDialogueIndexRef.current % CAFE_NPC_DIALOGUES.length];
              cafeNpcDialogueIndexRef.current += 1;
            }
            setDialogSpeaker('STAMMGAST // NEON-LOUNGE');
            setDialogText(line);
            setActiveConversation({
              npcId: 'cafe-npc',
              npcName: 'STAMMGAST',
              npcRole: 'Neon-Lounge · Stammgast',
              speaker: 'STAMMGAST // NEON-LOUNGE',
              text: line,
              accent: 'magenta',
              canContinue: true,
            });
            break;
          }
          case 'cafe-barkeeper': {
            tronSounds.playBeep();
            let line: string;
            if (isCafeDrugsMode) {
              line =
                'Jax blickt kurz zur grünen Deckenleiste hinauf und senkt die Stimme: „Solange das grüne Netz brennt, läuft der Spezial-Mix – aber für deinen HERZ-Kern brauchst du echte Tech-Diagnose, kein Straßenzeug.“';
            } else if (hasSeenDrugsGlitch && !hasAskedNpcAboutDrugs) {
              line =
                '„Das Flackern draußen am CAFÉ-Schild? Altbekannter Spannungsüberschlag aus dem Keller – frag mal den Stammgast drüben am Tisch, der kennt die Gerüchte.“';
            } else {
              line =
                CAFE_BARKEEPER_DIALOGUES[
                  barkeeperDialogueIndexRef.current % CAFE_BARKEEPER_DIALOGUES.length
                ];
              barkeeperDialogueIndexRef.current += 1;
            }
            setDialogSpeaker('JAX // BARKEEPER');
            setDialogText(line);
            setActiveConversation({
              npcId: 'cafe-barkeeper',
              npcName: 'JAX (BARKEEPER)',
              npcRole: 'Cyber-Café · Synth-Bar',
              speaker: 'JAX // BARKEEPER',
              text: line,
              accent: 'cyan',
              canContinue: true,
              actionLabel: !isCoffeeBrewed ? 'Synth-Espresso zapfen' : undefined,
            });
            break;
          }
          case 'cafe-datapad':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // CYBER-CAFÉ');
            setDialogText(
              'Das Datenpad hat kein aktives Sprachmodul – aber die Holo-Nachricht von Vex lässt sich direkt lesen.'
            );
            break;
          case 'cafe-counter':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // CYBER-CAFÉ');
            setDialogText(
              'Barkeeper Jax steht direkt hinter der Synth-Bar – sprich ihn einfach an oder bediene dich an der Maschine.'
            );
            break;
          case 'cafe-drink':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // CYBER-CAFÉ');
            setDialogText('Mit einem leuchtenden Cocktail reden? Ganz so lang war die Nacht noch nicht.');
            break;
          case 'cafe-pendulum':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // CYBER-CAFÉ');
            setDialogText('„Klack… Klack… Klack…“ – Hypnotisch beruhigend, aber antworten wird das Pendel kaum.');
            break;
          default:
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // CYBER-CAFÉ');
            setDialogText(`Mit „${hotspot?.label ?? 'diesem Objekt'}“ lässt sich kein Gespräch führen.`);
            break;
        }
        return;
      }

      if (action.verb === 'take') {
        switch (action.hotspotId) {
          case 'cafe-drink':
            tronSounds.playError();
            setDialogSpeaker('STAMMGAST // NEON-LOUNGE');
            setDialogText(
              '„Ey, Finger weg von meinem Grid-Tonic, Choom! Hol dir hinten an der Bar einen eigenen Synth-Espresso!“'
            );
            break;
          case 'cafe-npc':
            tronSounds.playError();
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText('Der Gast sitzt hier ziemlich gemütlich – und Leute steckt man nicht ins Inventar.');
            break;
          case 'cafe-barkeeper':
            tronSounds.playError();
            setDialogSpeaker('JAX // BARKEEPER');
            setDialogText('„Finger weg, Choom – ich gehöre fest zum Inventar der Synth-Bar!“');
            break;
          case 'cafe-counter':
            tronSounds.playTick(580);
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText(
              isCoffeeBrewed
                ? 'Du nimmst einen belebenden Schluck Synth-Espresso – die schwere Keramiktasse bleibt aber an der Bar.'
                : 'Hier liegt noch nichts zum Mitnehmen. Vielleicht erst die Espressomaschine benutzen?'
            );
            break;
          case 'cafe-datapad':
            tronSounds.playTick(580);
            setHasReadContactPad(true);
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText(
              'Das Datenpad ist magnetisch auf dem Tisch gesichert – Vex hat es nur für deine Nachricht hiergelassen.'
            );
            break;
          case 'cafe-pendulum':
            tronSounds.playTick(640);
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText(
              'Solange dein Apartment oder Büro noch nicht eingerichtet ist, bleibt das schicke Pendel erst einmal hier auf der Theke stehen.'
            );
            break;
          default:
            tronSounds.playTick(580);
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText(`„${hotspot?.label ?? 'Das'}“ gehört zur festen Café-Ausstattung und bleibt hier.`);
            break;
        }
        return;
      }

      if (action.verb === 'open') {
        switch (action.hotspotId) {
          case 'cafe-exit':
            tronSounds.playTick(640);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(
              'Die gläserne Eingangstür lässt sich direkt mit „Benutzen“ durchschreiten, um zurück nach Downtown zu gehen.'
            );
            break;
          case 'cafe-datapad':
            tronSounds.playHologramBoot();
            setHasReadContactPad(true);
            setDialogSpeaker('DATENPAD // KONTAKT VEX');
            setDialogText(
              'Du öffnest Vex’ Nachricht auf dem Display: „Musste kurz vor zum Hafen-Terminal! Wir treffen uns am Pier beim Cyber-Foodtruck.“'
            );
            break;
          case 'cafe-window':
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText('Das gebogene Panoramafenster ist fest verglast und lässt sich nicht öffnen.');
            break;
          case 'cafe-npc':
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText('Den Stammgast kannst du nicht öffnen – wähle lieber „Sprechen mit...“!');
            break;
          case 'cafe-barkeeper':
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText('Barkeeper Jax lässt sich nicht öffnen – wähle lieber „Sprechen mit...“!');
            break;
          default:
            tronSounds.playTick(580);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(`„${hotspot?.label ?? 'Das'}“ lässt sich hier nicht öffnen.`);
            break;
        }
        return;
      }

      switch (action.hotspotId) {
        case 'cafe-exit':
          handleExitCafe();
          break;
        case 'cafe-window':
          tronSounds.playTick(780);
          setDialogSpeaker('KAI // PANORAMAFENSTER');
          setDialogText(
            isRaining
              ? 'Du lehnst dich kurz ans kühle Glas und beobachtest den Neon-Regen über Sektor 7.'
              : 'Von hier oben hat man einen guten Blick auf die Silhouette von Sektor 7.'
          );
          break;
        case 'cafe-datapad':
          tronSounds.playHologramBoot();
          setHasReadContactPad(true);
          setDialogSpeaker('DATENPAD // KONTAKT VEX');
          setDialogText(
            'Vex hat dir eine Holo-Notiz hinterlassen: „Bin schon Richtung Hafen-Terminal unterwegs. Ruf dir unten am Taxistand ein Hover-Taxi zum Pier!“'
          );
          break;
        case 'cafe-counter':
          if (!isCoffeeBrewed) {
            tronSounds.playServoOpen();
            setIsCoffeeBrewed(true);
            setDialogSpeaker('SYNTH-BAR // ESPRESSO');
            setDialogText(
              'Zischhh! Du startest die Maschine an der Theke – ein dampfender, cyan schimmernder Synth-Espresso füllt die Tasse.'
            );
          } else {
            tronSounds.playTick(840);
            setDialogSpeaker('KAI // CYBER-CAFÉ');
            setDialogText('Der frische Synth-Espresso dampft auf der Theke – schmeckt nach Minze und Hochspannung.');
          }
          break;
        case 'cafe-pendulum': {
          const nextBoost = !isPendulumBoosted;
          tronSounds.playTick(nextBoost ? 980 : 660);
          setIsPendulumBoosted(nextBoost);
          setDialogSpeaker('CYBER-PENDEL // THEKE');
          setDialogText(
            nextBoost
              ? 'Klack! Du gibst der äußeren Kugel einen kräftigen Stoß – die Energieblitze im Pendel takten jetzt spürbar schneller!'
              : 'Du bremst das Pendel sanft wieder auf seinen ruhigen, hypnotischen Grundtakt ab.'
          );
          break;
        }
        case 'cafe-holo-menu':
          tronSounds.playBeep();
          setDialogSpeaker('HOLO-MENÜTAFEL');
          setDialogText(
            'Tagesangebot: „Blade Runner Roast“ mit doppeltem Koffein-Boost. Bestellung direkt über die Theke!'
          );
          break;
        case 'cafe-barkeeper':
          if (!isCoffeeBrewed) {
            tronSounds.playServoOpen();
            setIsCoffeeBrewed(true);
            setDialogSpeaker('JAX // BARKEEPER');
            setDialogText(
              '„Alles klar, Kai – einmal frischer Synth-Espresso direkt vom Haus!“ Zischhh! Jax stellt dir eine dampfende Tasse auf die Neon-Theke.'
            );
          } else {
            tronSounds.playBeep();
            setDialogSpeaker('JAX // BARKEEPER');
            setDialogText(
              '„Dein Synth-Espresso dampft doch schon auf der Theke! Wähle ‚Sprechen mit‘, wenn wir quatschen sollen.“'
            );
          }
          break;
        case 'cafe-npc':
          tronSounds.playTick(720);
          setDialogSpeaker('KAI // INTERAKTION');
          setDialogText(
            'Du nickst dem Stammgast freundlich zu. Wähle „Sprechen mit...“, um dich mit ihm zu unterhalten!'
          );
          break;
        case 'cafe-drink':
          tronSounds.playError();
          setDialogSpeaker('STAMMGAST // NEON-LOUNGE');
          setDialogText(
            '„Hey! Das ist mein Drink – drüben an der Synth-Bar steht die Maschine für dich bereit!“'
          );
          break;
      }
    },
    [
      applyPlayerDomState,
      handleExitCafe,
      hasAskedNpcAboutDrugs,
      hasSeenDrugsGlitch,
      isCafeDrugsMode,
      isCoffeeBrewed,
      isPendulumBoosted,
      isRaining,
    ]
  );

  const startHarborFishing = useCallback(
    (toolKind: 'rod' | 'handline') => {
      clearFishingTimers();
      const pos = posRef.current;
      const facing: 'se' | 'sw' = pos.x > 784 ? 'se' : 'sw';
      bodyFacingRef.current = facing;
      setBodyFacing(facing);
      setGazeFacing(facing);
      applyPlayerDomState(false, facing, facing);

      const depth = Math.max(0.92, Math.min(1.22, 0.92 + ((pos.y - 406) / 105) * 0.3));
      const sign = facing === 'sw' ? -1 : 1;

      // Exact anchor coordinates matching Protagonist's outstretched arm / rod tip in 1200x675 SVG space
      const localX = toolKind === 'rod' ? 29.0875 : 18.2688;
      const localY = toolKind === 'rod' ? 6.525 : 13.2313;
      const x1 = 10 + sign * (localX - 10);
      const anchorPos: Point = {
        x: pos.x + depth * (x1 - 10.25),
        y: pos.y + depth * (localY - 37.625),
      };

      let waterY = 550;
      if (anchorPos.x <= 785) {
        const t = Math.max(0, Math.min(1, (anchorPos.x - 330) / (785 - 330)));
        const waterlineY = 439 + t * (535 - 439);
        waterY = waterlineY + 34;
      } else {
        const t = Math.max(0, Math.min(1, (anchorPos.x - 785) / (1170 - 785)));
        const waterlineY = 535 + t * (439 - 535);
        waterY = waterlineY + 20;
      }

      const waterPos: Point = { x: anchorPos.x, y: waterY };
      const attemptIdx = harborFishingCountRef.current;

      const catchKind: HarborFishingCatchKind =
        attemptIdx === 0
          ? 'boot-left'
          : attemptIdx === 1
          ? 'scrap-rotor'
          : attemptIdx === 2
          ? 'boot-right'
          : attemptIdx === 3
          ? 'scrap-can'
          : attemptIdx === 4
          ? 'capsule'
          : attemptIdx % 2 === 1
          ? 'scrap-rotor'
          : 'scrap-can';

      setHarborFishingState({
        phase: 'casting',
        tool: toolKind,
        anchorPos,
        waterPos,
        catchKind,
      });

      tronSounds.playTick(toolKind === 'rod' ? 740 : 620);
      setDialogSpeaker(toolKind === 'rod' ? 'KAI // MAGNETANGEL' : 'KAI // MAGNET-LEINE');
      setDialogText(
        toolKind === 'rod'
          ? 'Du streckst den rechten Arm über das Geländer und lässt den Neodym-Magneten an der Angel ins Hafenbecken hinab...'
          : 'Du streckst den rechten Arm über das Geländer und lässt den Magneten am Kevlar-Seil ins Wasser hinab...'
      );

      const tWait = window.setTimeout(() => {
        tronSounds.playTick(410);
        setHarborFishingState((prev) => ({ ...prev, phase: 'waiting' }));
      }, 880);

      const tReel = window.setTimeout(() => {
        tronSounds.playBeep();
        setHarborFishingState((prev) => ({ ...prev, phase: 'reeling' }));
        setDialogSpeaker('NEODYM-MAGNET // RUCK');
        if (catchKind === 'capsule') {
          setDialogText(
            'KLACK! Ein dumpfes, massives Signal am Magneten – kein Schuh, kein Schrott! Du ziehst die Leine gespannt hoch...'
          );
        } else if (catchKind === 'boot-left' || catchKind === 'boot-right') {
          setDialogText(
            'UFF! Schwerer Zug an der Leine – der Magnet hat etwas Klobiges am Grund gepackt! Du kurbelst es nach oben...'
          );
        } else {
          setDialogText(
            'Surrr! Irgendein Stück Altmetall klebt am Neodym-Magneten – du ziehst es langsam aus dem Hafenbecken...'
          );
        }
      }, 2700);

      const tDone = window.setTimeout(() => {
        setHarborFishingState((prev) => ({
          ...prev,
          phase: 'idle',
          tool: 'none',
          catchKind: 'none',
        }));
        harborFishingCountRef.current += 1;

        if (catchKind === 'boot-left') {
          tronSounds.playServoOpen();
          setDialogSpeaker('KAI // HAFENSCHROTT');
          setDialogText(
            'Nanu?! Ein klatschnasser linker Arbeitsschuh mit dicker Stahlkappe! Klar, die Kappe klebt 1A am Magneten... Ab zurück ins Becken damit.'
          );
        } else if (catchKind === 'scrap-rotor') {
          tronSounds.playTick(480);
          setDialogSpeaker('KAI // HAFENSCHROTT');
          setDialogText(
            attemptIdx === 1
              ? 'Nur ein verbogener, verrosteter Drohnen-Rotor voller Algen. Hier unten liegt wohl der halbe Sektor – weiterangeln!'
              : 'Wieder nur ein zerbeulter Drohnen-Rotor. Die große Datenkapsel hast du ja zum Glück schon an Land!'
          );
        } else if (catchKind === 'boot-right') {
          tronSounds.playServoOpen();
          setDialogSpeaker('KAI // DEJA-VU AM HAKEN');
          setDialogText(
            'Nicht ernsthaft... der PASSENDE rechte Arbeitsschuh mit Stahlkappe! Jetzt fehlt zwar nur noch der Hafenarbeiter, aber die Schuhe fliegen trotzdem zurück.'
          );
        } else if (catchKind === 'scrap-can' && attemptIdx === 3) {
          tronSounds.playTick(510);
          setDialogSpeaker('KAI // HAFENSCHROTT');
          setDialogText(
            'Klonk! Eine verrostete Synth-Konservendose samt Kettenrest. Langsam muss doch mal was Brauchbares am Magneten hängen...'
          );
        } else if (catchKind === 'capsule') {
          tronSounds.playHologramBoot();
          setInventory((prev) =>
            prev.includes('data-capsule') ? prev : [...prev, 'data-capsule']
          );
          setDialogSpeaker('KAI // FUND AUS DEM HAFEN');
          setDialogText(
            'ENDLICH! Zwischen all den Schuhen und dem Schrott hängt jetzt eine versiegelte, cyan leuchtende Konzern-Datenkapsel am Magneten! (Datenkapsel ins Inventar gelegt!)'
          );
        } else {
          const extraFlotsam = [
            'Eine alte, verkrustete Sektor-7-Hafenmarke. Scheint schon Jahre dort unten gelegen zu haben.',
            'Ein verbogenes Cyber-Brillengestell ohne Gläser – zurück ins tiefe Grün.',
            'Nur eine rostige Pier-Schraube und eine verbeulte Blechdose.',
          ];
          tronSounds.playTick(540);
          setDialogSpeaker('KAI // MAGNETANGEL');
          setDialogText(extraFlotsam[(attemptIdx - 5) % extraFlotsam.length]);
        }
      }, 3650);

      fishingTimersRef.current.push(tWait, tReel, tDone);
    },
    [applyPlayerDomState, clearFishingTimers]
  );

  const tryCombineInventoryItems = useCallback(
    (itemA: InventoryItem['id'], itemB: InventoryItem['id']) => {
      const pair = [itemA, itemB].sort().join('+');
      setSelectedItemId(null);

      if (pair === 'magnet+rope') {
        tronSounds.playServoOpen();
        setInventory((prev) => [
          ...prev.filter((id) => id !== 'magnet' && id !== 'rope'),
          'magnet-line',
        ]);
        setSelectedItemId('magnet-line');
        setDialogSpeaker('WERKBANK // KOMBINATION');
        setDialogText(
          'Du verknotest das Kevlar-Seil fest am Neodym-Magneten -> Magnet-Leine! Damit kannst du schon direkt an der Kaimauer angeln – oder noch den Carbon-Stab anbauen.'
        );
        return true;
      }

      if (pair === 'rod-stick+rope') {
        tronSounds.playServoOpen();
        setInventory((prev) => [
          ...prev.filter((id) => id !== 'rod-stick' && id !== 'rope'),
          'rod-with-line',
        ]);
        setSelectedItemId('rod-with-line');
        setDialogSpeaker('WERKBANK // KOMBINATION');
        setDialogText(
          'Du führst das Kevlar-Seil durch die Öse des Carbon-Stabs -> Stab mit Seil! Fehlt nur noch der Neodym-Magnet an der Spitze.'
        );
        return true;
      }

      if (pair === 'magnet-line+rod-stick' || pair === 'magnet+rod-with-line') {
        tronSounds.playHologramBoot();
        setInventory((prev) => [
          ...prev.filter(
            (id) =>
              id !== 'magnet-line' &&
              id !== 'rod-stick' &&
              id !== 'rod-with-line' &&
              id !== 'magnet'
          ),
          'magnet-rod',
        ]);
        setSelectedItemId('magnet-rod');
        setDialogSpeaker('WERKBANK // MAGNETANGEL FERTIG');
        setDialogText(
          'Perfekt! Carbon-Stab, Kevlar-Seil und Neodym-Magnet ergeben eine vollwertige Cyber-Magnetangel! Klicke jetzt an die Kaimauer / ins Hafenbecken.'
        );
        return true;
      }

      if (pair === 'magnet+rod-stick') {
        tronSounds.playTick(560);
        setDialogSpeaker('KAI // KOMBINATION');
        setDialogText(
          'Nur Stab und Magnet ohne Seil lassen sich schlecht ins Wasser absenken – verbinde zuerst das Kevlar-Seil mit einem der beiden Teile!'
        );
        return false;
      }

      tronSounds.playError();
      setDialogSpeaker('KAI // INVENTAR');
      setDialogText(
        `„${INVENTORY_ITEMS[itemA].name}“ und „${INVENTORY_ITEMS[itemB].name}“ lassen sich nicht sinnvoll verbinden.`
      );
      return false;
    },
    []
  );

  const executeHarborHotspotAction = useCallback(
    (action: HarborPendingAction) => {
      const hotspot = HARBOR_HOTSPOTS.find((h) => h.id === action.hotspotId);
      if (hotspot && action.hotspotId !== 'harbor-water') {
        const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
        setGazeFacing(targetGaze);
        applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
      }

      // Item-on-Harbor-Hotspot interaction
      if (action.withItem) {
        const usedItem = action.withItem;
        setSelectedItemId(null);

        if (action.hotspotId === 'harbor-water') {
          if (usedItem === 'magnet-rod') {
            startHarborFishing('rod');
            return;
          }
          if (usedItem === 'magnet-line') {
            startHarborFishing('handline');
            return;
          }
          if (usedItem === 'rod-with-line') {
            tronSounds.playError();
            setDialogSpeaker('KAI // KAIMAUER');
            setDialogText(
              'Ohne Magneten am Seil schnappt unten im Wasser nichts an – verbinde zuerst noch den Neodym-Magneten im Inventar!'
            );
            return;
          }
          if (usedItem === 'magnet' || usedItem === 'rope' || usedItem === 'rod-stick') {
            tronSounds.playError();
            setDialogSpeaker('KAI // KAIMAUER');
            setDialogText(
              `Mit „${INVENTORY_ITEMS[usedItem].name}“ allein kommst du noch nicht hinunter. Kombiniere im Inventar zuerst Seil + Magnet (und optional den Carbon-Stab)!`
            );
            return;
          }
        }

        tronSounds.playError();
        setDialogSpeaker('KAI // HAFEN');
        setDialogText(
          `„${INVENTORY_ITEMS[usedItem].name}“ bringt dir bei „${
            hotspot?.label ?? 'diesem Objekt'
          }“ gerade nichts.`
        );
        return;
      }

      if (action.verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      if (action.verb === 'look') {
        tronSounds.playTick(750);
        setDialogSpeaker('KAI // ANALYSE');
        switch (action.hotspotId) {
          case 'harbor-foodtruck':
            setDialogText(
              'Der gepanzerte „CYBER FOOD“-Truck parkt hier direkt am Container-Pier. Magenta-Neon erhellt das Ausgabefenster.'
            );
            break;
          case 'harbor-ship':
            setDialogText(
              'Ein massives TRON-Containerschiff liegt fest vertäut am Kai. Aus dem Rumpf summen gekühlte Frachtcontainer.'
            );
            break;
          case 'harbor-crane':
            setDialogText(
              'Ein hoch aufragender Portalkran mit bernsteinfarbenem Greifer. Er lädt gerade einen Container vom Deck.'
            );
            break;
          case 'harbor-pole':
            setDialogText(
              'Ein langer, federleichter Carbon-Stab lehnt am Container. Damit käme man locker über das Geländer an der Kaimauer.'
            );
            break;
          case 'harbor-rope':
            setDialogText(
              'Auf der kleinen Winde am Kai liegt aufgerolltes, dünnes Kevlar-Seil – extrem reißfest.'
            );
            break;
          case 'harbor-magnet':
            setDialogText(
              'In der offenen Wartungsbox des Krans blitzt ein massiver rot-silberner Neodym-Magnet.'
            );
            break;
          case 'harbor-water':
            setDialogText(
              'Tiefes Hafenwasser schwappt gegen die Betonmauer. Zwischen den Wellen schimmert weiter unten schwach etwas Metallisches im Cyan-Licht...'
            );
            break;
        }
        return;
      }

      if (action.verb === 'talk') {
        if (action.hotspotId === 'harbor-foodtruck') {
          tronSounds.playBeep();
          const line =
            FOODTRUCK_CHEF_DIALOGUES[chefDialogueIndexRef.current % FOODTRUCK_CHEF_DIALOGUES.length];
          chefDialogueIndexRef.current += 1;
          setDialogSpeaker('CYBER FOOD // KOCH');
          setDialogText(line);
          setActiveConversation({
            npcId: 'foodtruck-chef',
            npcName: 'CYBER-KOCH',
            npcRole: 'Cyber Food · Container-Pier',
            speaker: 'CYBER FOOD // KOCH',
            text: line,
            accent: 'magenta',
            canContinue: true,
            actionLabel: 'Bestellfenster öffnen',
          });
        } else {
          tronSounds.playTick(620);
          setDialogSpeaker('KAI // HAFEN');
          setDialogText(
            `Aus der Entfernung antwortet nur das Rauschen der Hafenkräne – mit „${
              hotspot?.label ?? 'dem Objekt'
            }“ kannst du nicht sprechen.`
          );
        }
        return;
      }

      if (action.verb === 'take') {
        if (action.hotspotId === 'harbor-pole' && !hasHarborPole) {
          tronSounds.playBeep();
          setHasHarborPole(true);
          setInventory((prev) => (prev.includes('rod-stick') ? prev : [...prev, 'rod-stick']));
          setDialogSpeaker('KAI // FUND');
          setDialogText(
            'Du nimmst den langen Carbon-Stab vom Container mit. (Carbon-Stab ins Inventar gelegt!)'
          );
          return;
        }
        if (action.hotspotId === 'harbor-rope' && !hasHarborRope) {
          tronSounds.playBeep();
          setHasHarborRope(true);
          setInventory((prev) => (prev.includes('rope') ? prev : [...prev, 'rope']));
          setDialogSpeaker('KAI // FUND');
          setDialogText(
            'Du wickelst dir eine ordentliche Länge reißfestes Kevlar-Seil von der Winde ab. (Kevlar-Seil ins Inventar gelegt!)'
          );
          return;
        }
        if (action.hotspotId === 'harbor-magnet' && !hasHarborMagnet) {
          tronSounds.playBeep();
          setHasHarborMagnet(true);
          setInventory((prev) => (prev.includes('magnet') ? prev : [...prev, 'magnet']));
          setDialogSpeaker('KAI // FUND');
          setDialogText(
            'Du schnappst dir den kräftigen Neodym-Magneten aus der Kran-Wartungsbox. (Neodym-Magnet ins Inventar gelegt!)'
          );
          return;
        }

        tronSounds.playError();
        setDialogSpeaker('KAI // NEHMEN');
        setDialogText(
          action.hotspotId === 'harbor-foodtruck'
            ? 'Am Foodtruck kannst du etwas bestellen – zum Einstecken liegt hier aber nichts herum.'
            : action.hotspotId === 'harbor-water'
            ? 'Mit bloßen Händen reichst du nicht bis hinunter ins Hafenbecken – dafür bräuchtest du schon eine Magnetangel!'
            : `„${hotspot?.label ?? 'Das'}“ ist tonnenschwere Hafen-Technik. Keine Chance!`
        );
        return;
      }

      if (action.verb === 'open') {
        switch (action.hotspotId) {
          case 'harbor-foodtruck':
            tronSounds.playHologramBoot();
            setIsFoodtruckOpen(true);
            setDialogSpeaker('CYBER FOOD // THEKE');
            setDialogText(
              'Das Ausgabefenster steht bereits offen – schau dir die Speisekarte an oder sprich mit dem Koch!'
            );
            break;
          case 'harbor-ship':
            tronSounds.playError();
            setDialogSpeaker('HAFEN-TERMINAL // FRACHTSCHIFF');
            setDialogText(
              'Die Laderampe des Frachters ist elektronisch verriegelt und lässt sich ohne Hafen-Freigabe nicht öffnen.'
            );
            break;
          case 'harbor-magnet':
            if (!hasHarborMagnet) {
              tronSounds.playBeep();
              setHasHarborMagnet(true);
              setInventory((prev) => (prev.includes('magnet') ? prev : [...prev, 'magnet']));
              setDialogSpeaker('KAI // FUND');
              setDialogText(
                'Die Wartungsbox steht bereits offen – du nimmst den starken Neodym-Magneten gleich mit! (Neodym-Magnet ins Inventar gelegt!)'
              );
            }
            break;
          default:
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(
              action.hotspotId === 'harbor-crane'
                ? 'Die Steuerkabine hoch oben am Portalkran liegt außer Reichweite.'
                : `„${hotspot?.label ?? 'Das'}“ lässt sich hier nicht öffnen.`
            );
            break;
        }
        return;
      }

      // Use verb (Benutzen)
      switch (action.hotspotId) {
        case 'harbor-foodtruck':
          tronSounds.playHologramBoot();
          setIsFoodtruckOpen(true);
          setDialogSpeaker('CYBER FOOD // THEKE');
          setDialogText(
            'Du trittst direkt an das Bestellfenster des Cyber-Foodtrucks. Wähle etwas von der Leuchttafel oder sprich mit dem Koch!'
          );
          break;
        case 'harbor-ship':
          tronSounds.playLaserScan();
          setDialogSpeaker('HAFEN-TERMINAL // FRACHTSCHIFF');
          setDialogText(
            'Die Laderampe des Frachters ist noch gesichert. Ohne Hafen-Freigabe oder Schiffsmanifest kommst du hier noch nicht an Bord.'
          );
          break;
        case 'harbor-crane':
          tronSounds.playTick();
          setDialogSpeaker('KAI // PROTAGONIST');
          setDialogText(
            'Die Steuerungskabine hoch oben am Portalkran leuchtet schwach cyan. Ein gewaltiges Stück Hafen-Technik.'
          );
          break;
        case 'harbor-pole':
          if (!hasHarborPole) {
            tronSounds.playBeep();
            setHasHarborPole(true);
            setInventory((prev) => (prev.includes('rod-stick') ? prev : [...prev, 'rod-stick']));
            setDialogSpeaker('KAI // FUND');
            setDialogText(
              'Du schnappst dir den leichten Carbon-Stab vom Container. Perfekt als Angelrute! (Carbon-Stab ins Inventar gelegt!)'
            );
          }
          break;
        case 'harbor-rope':
          if (!hasHarborRope) {
            tronSounds.playBeep();
            setHasHarborRope(true);
            setInventory((prev) => (prev.includes('rope') ? prev : [...prev, 'rope']));
            setDialogSpeaker('KAI // FUND');
            setDialogText(
              'Du löst ein langes Stück reißfestes Kevlar-Seil von der Hafenwinde. (Kevlar-Seil ins Inventar gelegt!)'
            );
          }
          break;
        case 'harbor-magnet':
          if (!hasHarborMagnet) {
            tronSounds.playBeep();
            setHasHarborMagnet(true);
            setInventory((prev) => (prev.includes('magnet') ? prev : [...prev, 'magnet']));
            setDialogSpeaker('KAI // FUND');
            setDialogText(
              'Du hebst den starken Neodym-Magneten aus der Kran-Wartungsbox. (Neodym-Magnet ins Inventar gelegt!)'
            );
          }
          break;
        case 'harbor-water':
          if (inventory.includes('magnet-rod')) {
            startHarborFishing('rod');
          } else if (inventory.includes('magnet-line')) {
            startHarborFishing('handline');
          } else if (inventory.includes('rod-with-line')) {
            tronSounds.playError();
            setDialogSpeaker('KAI // KAIMAUER');
            setDialogText(
              'Du hast schon Stab und Seil – verbinde im Inventar noch den Neodym-Magneten damit, dann kannst du angeln!'
            );
          } else if (inventory.includes('rope') && inventory.includes('magnet')) {
            tronSounds.playTick(680);
            setDialogSpeaker('KAI // KAIMAUER');
            setDialogText(
              'Du hast Kevlar-Seil und Neodym-Magnet im Inventar! Klicke eines davon an und dann auf das andere, um sie zu verbinden (optional auch mit dem Carbon-Stab).'
            );
          } else {
            tronSounds.playTick(560);
            setDialogSpeaker('KAI // KAIMAUER');
            setDialogText(
              'Unter der Kaimauer treibt etwas im dunklen Hafenwasser. Mit Seil, Magnet (und idealerweise einem Carbon-Stab vom Pier) könntest du danach angeln!'
            );
          }
          break;
      }
    },
    [
      applyPlayerDomState,
      hasHarborMagnet,
      hasHarborPole,
      hasHarborRope,
      inventory,
      startHarborFishing,
    ]
  );

  // Execute hotspot interaction once character arrives
  const executeHotspotAction = useCallback(
    (action: PendingAction) => {
      const { hotspotId, verb, withItem } = action;
      if (hotspotId === 'parked-taxi') {
        setGazeFacing('sw');
        applyPlayerDomState(false, bodyFacingRef.current, 'sw');
      } else if (hotspotId === 'npc-woman') {
        const kaiGaze: 'se' | 'sw' = npcPosRef.current.x >= posRef.current.x ? 'se' : 'sw';
        setGazeFacing(kaiGaze);
        applyPlayerDomState(false, bodyFacingRef.current, kaiGaze);
      } else {
        const hotspot = SCENE_HOTSPOTS.find((h) => h.id === hotspotId);
        if (hotspot) {
          const targetGaze: 'se' | 'sw' = hotspot.faceDirection === 'right' ? 'se' : 'sw';
          setGazeFacing(targetGaze);
          applyPlayerDomState(false, bodyFacingRef.current, targetGaze);
        }
      }

      // 1. Item combination logic
      if (withItem) {
        setSelectedItemId(null);

        if (hotspotId === 'parking-barrier') {
          if (isBarrierOpen) {
            tronSounds.playBeep();
            setDialogSpeaker('KAI // PROTAGONIST');
            setDialogText('Die Parkhaus-Schranke steht bereits offen.');
          } else {
            tronSounds.playServoOpen();
            setIsBarrierOpen(true);
            setDialogSpeaker('SYSTEM // PARKDECK');
            setDialogText(
              withItem === 'opto-cable'
                ? 'Klick! Du verbindest das Opto-Kabel mit dem Wartungs-Port. Die Neon-Schranke surrt nach oben und gibt den Weg ins Parkhaus frei!'
                : `Du setzt „${INVENTORY_ITEMS[withItem].name}“ am Schranken-Scanner an – der Mechanismus löst aus und die Neon-Schranke schwenkt nach oben!`
            );
          }
          return;
        }

        if (hotspotId === 'right-kiosk' && withItem === 'note-pin') {
          if (inventory.includes('grid-keycard')) {
            tronSounds.playBeep();
            setDialogSpeaker('KAI // PROTAGONIST');
            setDialogText('Ich habe die Grid-Keycard aus dem Kiosk bereits mitgenommen.');
          } else {
            tronSounds.playHologramBoot();
            setInventory((prev) => [...prev, 'grid-keycard']);
            setDialogSpeaker('NACHT-KIOSK // TERMINAL');
            setDialogText(
              'OVERRIDE AKZEPTIERT [PIN: 7742]. Aus dem Ausgabeschacht gleitet eine leuchtende Grid-Keycard. (Neues Item: Grid-Keycard!)'
            );
          }
          return;
        }

        if (hotspotId === 'manhole-cover' && withItem === 'crowbar') {
          if (isManholeOpen) {
            tronSounds.playTick(680);
            setDialogSpeaker('KAI // GULLIDECKEL');
            setDialogText('Der Gullideckel liegt bereits offen neben dem Schacht.');
          } else {
            tronSounds.playServoOpen();
            setIsManholeOpen(true);
            setDialogSpeaker('KAI // GULLIDECKEL');
            setDialogText(
              'Krack! Du klemmst das Brecheisen in die seitliche Kerbe, stemmst dich dagegen und hebelst den schweren Gullideckel knirschend zur Seite. Darunter wird eine runde Schachtöffnung mit Leiter frei!'
            );
          }
          return;
        }

        if (hotspotId === 'trash-bin') {
          tronSounds.playError();
          setDialogSpeaker('KAI // NEON-MÜLLEIMER');
          setDialogText(
            withItem === 'note-pin'
              ? 'Die Fund-Notiz mit dem Abhol-PIN 7742 wirfst du lieber nicht in den Müll!'
              : `„${INVENTORY_ITEMS[withItem].name}“ ist viel zu wertvoll zum Wegwerfen!`
          );
          return;
        }

        if (hotspotId === 'npc-woman') {
          tronSounds.playBeep();
          npcTargetRef.current = null;
          setIsNpcWalking(false);
          npcWaitUntilRef.current = performance.now() + 6500;
          setNpcFacing(posRef.current.x >= npcPosRef.current.x ? 'se' : 'sw');
          const replyText = `Die Passantin wirft einen kurzen Blick über ihren Cyber-Visor auf „${INVENTORY_ITEMS[withItem].name}“. „Nettes Teil, Choom – aber behalten kannst du das selbst.“`;
          setDialogSpeaker('PASSANTIN // SEKTOR 7');
          setDialogText(replyText);
          setActiveConversation({
            npcId: 'npc-woman',
            npcName: 'PASSANTIN',
            npcRole: 'Sektor 7 · Fußgängerin',
            speaker: 'PASSANTIN // SEKTOR 7',
            text: replyText,
            accent: 'magenta',
            canContinue: true,
          });
          return;
        }

        tronSounds.playError();
        setDialogSpeaker('KAI // PROTAGONIST');
        setDialogText(
          `Das macht so keinen Sinn – "${INVENTORY_ITEMS[withItem].name}" passt hier nicht.`
        );
        return;
      }

      // 1b. Walk verb (simply walk up to hotspot without triggering interaction)
      if (verb === 'walk') {
        tronSounds.playTick(540);
        return;
      }

      // 2. Look / Examine verb
      if (verb === 'look') {
        if (hotspotId !== 'taxi-map') {
          tronSounds.playTick(750);
        }
        setDialogSpeaker('KAI // ANALYSE');
        switch (hotspotId) {
          case 'cafe-door':
            setDialogText(
              hasSeenDrugsGlitch
                ? isCafeDoorOpen
                  ? 'Die Glastüren stehen weit offen – und oben am Neon-Schild hat die Schrift tatsächlich kurz statt „CAFE“ auf „DRUGS“ geflackert. Hier gibt’s wohl noch mehr als nur Synth-Espresso.'
                  : 'Ein rundes Cyber-Bistro unter einem flackernden Neon-Schild… Moment: Hat das „CAFE“-Schild gerade für den Bruchteil einer Sekunde „DRUGS“ angezeigt?!'
                : isCafeDoorOpen
                ? 'Die Glastüren des Cyber-Cafés stehen weit offen. Warmes Smaragd- und Neonlicht fällt auf den Gehweg.'
                : 'Ein rundes Cyber-Bistro unter einem flackernden Neon-Schild. Die Glastür steht jedem Gast offen – ein Klick öffnet sie.'
            );
            break;
          case 'shop-window':
            setDialogText(
              hasShopNote
                ? 'Hinter der Scheibe flackern alte CRT-Monitore. Die Fund-Notiz mit dem Kiosk-Hinweis habe ich mir schon gemerkt.'
                : 'Ein Elektronik-Laden mit hell erleuchtetem Schaufenster. Rechts unten an der Scheibe klebt ein auffälliger gelber Zettel!'
            );
            break;
          case 'shop-note':
            tronSounds.playHologramBoot();
            if (!hasShopNote) {
              setHasShopNote(true);
              setInventory((prev) => (prev.includes('note-pin') ? prev : [...prev, 'note-pin']));
            }
            setIsShopNoteOpen(true);
            setDialogSpeaker('NOTIZ // SCHAUFENSTER');
            setDialogText(
              'Du liest den gelben Zettel an der Scheibe: „Keycard gefunden, beim Nacht-Kiosk abgegeben. Abhol-PIN: 7742.“'
            );
            break;
          case 'parking-barrier':
            setDialogText(
              isBarrierOpen
                ? 'Die Schranke ist oben. Dahinter führt eine dunkle Rampe hinab ins Parkdeck.'
                : 'Eine blockierte Parkhaus-Zufahrt. Am Scanner-Pfosten fehlt das Datenkabel zum Hauptrelais.'
            );
            break;
          case 'streetlamp-front':
            setDialogText(
              `${
                isStreetlampOn
                  ? 'Eine hohe TRON-Bogenlampe – ihr Cyan-Licht flutet den Gehweg.'
                  : 'Die hohe TRON-Bogenlampe ist über den gelben Schalter ausgeschaltet.'
              } ${
                hasLampCable
                  ? 'Die kleine Wartungsklappe darunter ist leer.'
                  : 'Unten am Sockel sitzt außerdem eine lose Wartungsklappe.'
              }`
            );
            break;
          case 'streetlamp-switch':
            setDialogText(
              `Ein gelber Kippschalter direkt am Stiel der Straßenlaterne (aktuell: ${
                isStreetlampOn ? 'EIN' : 'AUS'
              }). Damit lässt sich das Licht umschalten.`
            );
            break;
          case 'right-kiosk':
            setDialogText(
              'Ein automatischer Nacht-Kiosk mit Neon-Markise. Das Tür-Terminal verlangt einen 4-stelligen Wartungs-PIN.'
            );
            break;
          case 'top-left-complex':
            setDialogText(
              'Das alte „ROOMS“-Wohngebäude – genau hier oben in den kleinen Kapseln wohnst du. Über die linke Haustür gelangt man ins Treppenhaus.'
            );
            break;
          case 'kai-apartment-door':
            setDialogText(
              isApartmentDoorOpen
                ? 'Die Haustür zum „ROOMS“-Wohngebäude steht offen – dahinter leuchtet der Eingangsbereich der Lobby.'
                : 'Die linke Eingangstür unter dem pinken „ROOMS“-Schild: Hier wohnt Kai – über diese Tür kommst du in die Lobby des Gebäudes.'
            );
            break;
          case 'taxi-stand':
            setDialogText(
              'Ein beleuchteter Cyber-Taxistand direkt an der Hauswand. In der Rückwand leuchtet eine digitale Stadt-Karte – schau sie dir genauer an!'
            );
            break;
          case 'taxi-map':
            tronSounds.playHologramBoot();
            setDialogSpeaker('KAI // STADTKARTE');
            setDialogText(
              'Du wirfst einen Blick auf die beleuchtete Sektor-Übersichtskarte im Taxistand.'
            );
            setCityMapMode('view');
            setIsCityMapOpen(true);
            break;
          case 'parked-taxi':
            setDialogText(
              'Ein schnittiges Cyberpunk-Hover-Taxi mit leuchtenden orange-blauen Trägern. Bereit zur Abfahrt!'
            );
            break;
          case 'npc-woman':
            setDialogText(
              'Eine Passantin mit leuchtendem Cyan-Visor und Magenta-Strähne. Sie schlendert entspannt durch Sektor 7.'
            );
            break;
          case 'alley-entrance':
            setDialogText(
              'Zwischen den dunklen Häuserblocks führt eine schmale Seitengasse nach hinten weg. Wähle „Benutzen“, um hineinzugehen.'
            );
            break;
          case 'trash-bin':
            setDialogText(
              hasTrashCrowbar
                ? 'Ein runder Straßen-Mülleimer mit leuchtenden Cyan-Rippen und pinker Einwurfklappe. Außer Bechern und leeren Akkus ist jetzt nichts Brauchbares mehr drin.'
                : 'Ein runder Straßen-Mülleimer mit leuchtenden Cyan-Rippen und pinker Einwurfklappe. Durch den Spalt scheint etwas Schweres aus Metall zu glänzen.'
            );
            break;
          case 'manhole-cover':
            setDialogText(
              isManholeOpen
                ? 'Der schwere Gullideckel liegt aufgehebelt neben der runden Schachtöffnung. Eine rostige Leiter führt hinab in die dunkle Kanalisation unter Sektor 7.'
                : 'Ein schwerer, kreisrunder Gullideckel mitten auf der Kreuzung. An der Seite gibt es eine schmale Hebelkerbe – mit bloßen Händen bewegt er sich keinen Millimeter.'
            );
            break;
        }
        return;
      }

      // 3. Talk verb (Sprechen mit...)
      if (verb === 'talk') {
        switch (hotspotId) {
          case 'npc-woman': {
            tronSounds.playBeep();
            npcTargetRef.current = null;
            setIsNpcWalking(false);
            npcWaitUntilRef.current = performance.now() + 6500;
            setNpcFacing(posRef.current.x >= npcPosRef.current.x ? 'se' : 'sw');
            const line = NPC_DIALOGUES[npcDialogueIndexRef.current % NPC_DIALOGUES.length];
            npcDialogueIndexRef.current += 1;
            setDialogSpeaker('PASSANTIN // SEKTOR 7');
            setDialogText(line);
            setActiveConversation({
              npcId: 'npc-woman',
              npcName: 'PASSANTIN',
              npcRole: 'Sektor 7 · Fußgängerin',
              speaker: 'PASSANTIN // SEKTOR 7',
              text: line,
              accent: 'magenta',
              canContinue: true,
            });
            break;
          }
          case 'parked-taxi': {
            tronSounds.playBeep();
            const taxiLine =
              '„Wohin soll’s gehen, Choom? Sag mir einfach den Sektor auf der Stadtkarte, dann heben wir sofort ab.“';
            setDialogSpeaker('TAXIFAHRER // BORDCOMPUTER');
            setDialogText(taxiLine);
            setActiveConversation({
              npcId: 'taxi-driver',
              npcName: 'TAXIFAHRER',
              npcRole: 'Hover-Cab · Sektor 7',
              speaker: 'TAXIFAHRER // BORDCOMPUTER',
              text: taxiLine,
              accent: 'amber',
              actionLabel: 'Stadtkarte öffnen',
            });
            break;
          }
          case 'taxi-stand':
            tronSounds.playTick(680);
            setDialogSpeaker('TAXI-TERMINAL // SPRACHMODUL');
            setDialogText(
              taxiState === 'idle'
                ? '„Sprachsteuerung im Nachtmodus – bitte das Terminal direkt benutzen, um ein Taxi zu rufen.“'
                : '„Dein Cyber-Hover-Taxi ist bereits für dich bereitgestellt.“'
            );
            break;
          case 'right-kiosk':
            tronSounds.playBeep();
            setDialogSpeaker('NACHT-KIOSK // SPRACHMODUL');
            setDialogText(
              inventory.includes('grid-keycard')
                ? '„Abholung bereits abgeschlossen. Gute Nacht in Sektor 7.“'
                : '„Automatische Fundstelle Sektor 7. Bitte mit 4-stelligem PIN bedienen, um hinterlegte Items freizugeben.“'
            );
            break;
          case 'parking-barrier':
            tronSounds.playError();
            setDialogSpeaker('SCANNER // PARKDECK');
            setDialogText(
              '„Sprachbefehl abgelehnt. Wartungsschnittstelle erwartet physische Kabelverbindung.“'
            );
            break;
          case 'trash-bin':
            tronSounds.playTick(600);
            setDialogSpeaker('KAI // SELBSTGESPRÄCH');
            setDialogText('„Irgendjemand zu Hause?“ – Aus dem Neon-Mülleimer kommt erwartungsgemäß keine Antwort.');
            break;
          case 'manhole-cover':
            tronSounds.playTick(560);
            setDialogSpeaker('KAI // SELBSTGESPRÄCH');
            setDialogText(
              isManholeOpen
                ? '„Hallo da unten?“ – Aus dem offenen Schacht hallt nur das ferne Tropfen von Kühlwasser zurück.'
                : '„Hallo?“ – Der massive Stahldeckel dämpft jedes Geräusch.'
            );
            break;
          case 'kai-apartment-door':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // SELBSTGESPRÄCH');
            setDialogText(
              'Du drückst kurz auf die alte Gegensprechanlage neben deiner Haustür – drinnen ist natürlich niemand, schließlich wohnst du selbst hier.'
            );
            break;
          default:
            tronSounds.playTick(600);
            setDialogSpeaker('KAI // SELBSTGESPRÄCH');
            setDialogText(
              hotspotId === 'cafe-door'
                ? '„Sesam, öffne dich?“ – Die Glastür reagiert offenbar nur auf die Sensortaste bei ‚Benutzen‘.'
                : hotspotId === 'streetlamp-switch' || hotspotId === 'streetlamp-front'
                ? '„Licht an!“ – Keine Sprachsteuerung verbaut, nur ein klassischer Schalter.'
                : `Mit „${
                    SCENE_HOTSPOTS.find((h) => h.id === hotspotId)?.label ?? 'diesem Objekt'
                  }“ lässt sich leider kein Gespräch führen.`
            );
            break;
        }
        return;
      }

      // 4. Take verb (Nehmen)
      if (verb === 'take') {
        switch (hotspotId) {
          case 'shop-note':
          case 'shop-window':
            if (!hasShopNote) {
              tronSounds.playHologramBoot();
              setHasShopNote(true);
              setInventory((prev) => (prev.includes('note-pin') ? prev : [...prev, 'note-pin']));
              setIsShopNoteOpen(true);
              setDialogSpeaker('KAI // GENOMMEN');
              setDialogText(
                'Du nimmst die gelbe Fund-Notiz vom Schaufenster mit: Abhol-PIN 7742 für den Nacht-Kiosk. (Fund-Notiz ins Inventar gelegt!)'
              );
            } else {
              tronSounds.playTick();
              setDialogSpeaker('KAI // NEHMEN');
              setDialogText(
                'Die Fund-Notiz mit dem Abhol-PIN 7742 habe ich bereits in meinem Inventar.'
              );
            }
            break;
          case 'streetlamp-front':
            if (!hasLampCable) {
              tronSounds.playBeep();
              setHasLampCable(true);
              setInventory((prev) => [...prev, 'opto-cable']);
              setDialogSpeaker('KAI // GENOMMEN');
              setDialogText(
                'Du öffnest die Wartungsklappe am Sockel und nimmst das lose Opto-Kabel heraus. (Opto-Kabel ins Inventar gelegt!)'
              );
            } else {
              tronSounds.playTick();
              setDialogSpeaker('KAI // NEHMEN');
              setDialogText('In der Wartungsklappe liegt nichts weiter zum Mitnehmen.');
            }
            break;
          case 'right-kiosk':
            if (inventory.includes('grid-keycard')) {
              tronSounds.playTick();
              setDialogSpeaker('KAI // NEHMEN');
              setDialogText('Die Grid-Keycard aus dem Nacht-Kiosk habe ich bereits eingesteckt.');
            } else if (inventory.includes('note-pin')) {
              tronSounds.playHologramBoot();
              setInventory((prev) => [...prev, 'grid-keycard']);
              setDialogSpeaker('KAI // GENOMMEN');
              setDialogText(
                'Du tippst den PIN 7742 ein und nimmst die leuchtende Grid-Keycard aus dem Ausgabefach!'
              );
            } else {
              tronSounds.playError();
              setDialogSpeaker('NACHT-KIOSK // VERWIEGERT');
              setDialogText(
                'Das Fach ist verschlossen – ohne den 4-stelligen Abhol-PIN kommst du an nichts heran.'
              );
            }
            break;
          case 'trash-bin':
            if (!hasTrashCrowbar) {
              tronSounds.playBeep();
              setHasTrashCrowbar(true);
              setInventory((prev) => (prev.includes('crowbar') ? prev : [...prev, 'crowbar']));
              setDialogSpeaker('KAI // GENOMMEN');
              setDialogText(
                'Du greifst durch die pinke Klappe des Mülleimers und ziehst ein schweres Stahl-Brecheisen heraus! (Brecheisen ins Inventar gelegt!)'
              );
            } else {
              tronSounds.playTick();
              setDialogSpeaker('KAI // NEHMEN');
              setDialogText('Im Neon-Mülleimer liegt nichts Brauchbares mehr zum Mitnehmen.');
            }
            break;
          case 'manhole-cover':
            tronSounds.playError();
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText('Der gusseiserne Gullideckel ist viel zu schwer, um ihn einzustecken.');
            break;
          case 'npc-woman':
            tronSounds.playError();
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText('Ähm, nein – Passanten kann man nicht einfach einstecken.');
            break;
          case 'parked-taxi':
            tronSounds.playError();
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText('Ein ganzes Cyber-Hover-Taxi passt beim besten Willen in keine Tasche.');
            break;
          default:
            tronSounds.playError();
            setDialogSpeaker('KAI // NEHMEN');
            setDialogText(
              `„${
                SCENE_HOTSPOTS.find((h) => h.id === hotspotId)?.label ?? 'Das'
              }“ ist fest verbaut und lässt sich nicht mitnehmen.`
            );
            break;
        }
        return;
      }

      // 4b. Open verb (Öffnen)
      if (verb === 'open') {
        switch (hotspotId) {
          case 'cafe-door':
            if (isCafeDoorOpen) {
              tronSounds.playTick(760);
              setDialogSpeaker('CYBER-CAFÉ // TÜR');
              setDialogText(
                'Die Glastüren des Cyber-Cafés stehen bereits offen – klicke mit „Benutzen“, um einzutreten.'
              );
            } else {
              clearCafeDoorCloseTimer();
              tronSounds.playServoOpen();
              setIsCafeDoorOpen(true);
              setDialogSpeaker('CYBER-CAFÉ // TÜR OFFEN');
              setDialogText(
                'Zisch! Du öffnest die automatischen Glastüren des Cyber-Cafés. Mit „Benutzen“ kannst du jetzt eintreten!'
              );
            }
            break;
          case 'streetlamp-front':
            if (!hasLampCable) {
              tronSounds.playBeep();
              setHasLampCable(true);
              setInventory((prev) => [...prev, 'opto-cable']);
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText(
                'Du klappst die kleine Wartungsklappe unten am Sockel auf und findest ein loses Opto-Kabel! (Opto-Kabel ins Inventar gelegt!)'
              );
            } else {
              tronSounds.playTick(600);
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText('Die Wartungsklappe am Sockel der Laterne ist bereits geöffnet und leer.');
            }
            break;
          case 'trash-bin':
            if (!hasTrashCrowbar) {
              tronSounds.playBeep();
              setHasTrashCrowbar(true);
              setInventory((prev) => (prev.includes('crowbar') ? prev : [...prev, 'crowbar']));
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText(
                'Du klappst die pinke Einwurfklappe des Neon-Mülleimers weit auf – zwischen alten Bechern steckt ein massives Brecheisen! Du nimmst es an dich. (Brecheisen ins Inventar gelegt!)'
              );
            } else {
              tronSounds.playTick(660);
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText(
                'Du öffnest die pinke Einwurfklappe des Neon-Mülleimers: Nur zerknüllte Becher und leere Energiezellen.'
              );
            }
            break;
          case 'manhole-cover':
            if (isManholeOpen) {
              tronSounds.playTick(660);
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText('Der Gullideckel wurde bereits aufgehebelt und liegt neben der runden Öffnung.');
            } else if (inventory.includes('crowbar')) {
              tronSounds.playError();
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText(
                'Der schwere Stahldeckel klemmt fest im Rahmen – wähle das Brecheisen im Inventar aus und benutze es direkt mit dem Gullideckel!'
              );
            } else {
              tronSounds.playError();
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText(
                'Keine Chance mit bloßen Händen! Der schwere Gullideckel lässt sich nur mit einem stabilen Brecheisen aufhebeln.'
              );
            }
            break;
          case 'parking-barrier':
            if (isBarrierOpen) {
              tronSounds.playTick(720);
              setDialogSpeaker('KAI // ÖFFNEN');
              setDialogText('Die Parkhaus-Schranke steht bereits offen.');
            } else {
              tronSounds.playServoOpen();
              setIsBarrierOpen(true);
              setDialogSpeaker('SYSTEM // PARKDECK');
              setDialogText(
                inventory.includes('opto-cable')
                  ? 'Du schließt dein Opto-Kabel am Wartungs-Port an und öffnest damit die Neon-Schranke!'
                  : 'Du betätigst die manuelle Notentriegelung am Scanner-Pfosten – die Neon-Schranke klappt nach oben!'
              );
            }
            break;
          case 'right-kiosk':
            if (inventory.includes('grid-keycard')) {
              tronSounds.playTick(640);
              setDialogSpeaker('NACHT-KIOSK');
              setDialogText('Das Ausgabefach des Nacht-Kiosks ist bereits geöffnet und leer.');
            } else if (inventory.includes('note-pin')) {
              tronSounds.playHologramBoot();
              setInventory((prev) => [...prev, 'grid-keycard']);
              setDialogSpeaker('NACHT-KIOSK // TERMINAL');
              setDialogText(
                'Du gibst PIN 7742 ein, öffnest das Ausgabefach und nimmst die leuchtende Grid-Keycard heraus!'
              );
            } else {
              tronSounds.playError();
              setDialogSpeaker('NACHT-KIOSK // GESPERRT');
              setDialogText(
                'Das Ausgabefach ist verriegelt – ohne den 4-stelligen Abhol-PIN lässt es sich nicht öffnen.'
              );
            }
            break;
          case 'parked-taxi':
            tronSounds.playHologramBoot();
            setCityMapMode('taxi');
            setIsCityMapOpen(true);
            setDialogSpeaker('TAXIFAHRER // BORDCOMPUTER');
            setDialogText(
              'Du öffnest die Flügeltür des Cyber-Taxis. Wähle ein Ziel auf der Sektor-Karte, um loszufliegen!'
            );
            break;
          case 'taxi-map':
            tronSounds.playHologramBoot();
            setCityMapMode('view');
            setIsCityMapOpen(true);
            setDialogSpeaker('KAI // STADTKARTE');
            setDialogText('Du öffnest die vergrößerte Sektor-Übersichtskarte.');
            break;
          case 'alley-entrance':
            tronSounds.playTick(620);
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(
              'Die Seitengasse ist nach hinten hin offen – wähle „Benutzen“, um hineinzugehen.'
            );
            break;
          case 'npc-woman':
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText('Leute lassen sich nicht öffnen – nutze lieber „Sprechen mit...“!');
            break;
          case 'kai-apartment-door':
            if (isApartmentDoorOpen) {
              tronSounds.playTick(760);
              setDialogSpeaker('ROOMS // HAUSTÜR');
              setDialogText(
                'Die Haustür zum „ROOMS“-Gebäude steht bereits offen – klicke mit „Benutzen“, um in die Lobby zu gehen!'
              );
            } else {
              clearApartmentDoorCloseTimer();
              tronSounds.playServoOpen();
              setIsApartmentDoorOpen(true);
              setDialogSpeaker('ROOMS // TÜR OFFEN');
              setDialogText(
                'Piep! Dein Wohnungs-Chip entriegelt die linke Tür zum „ROOMS“-Gebäude – sie schwingt auf und gibt den Blick in die Lobby frei. Klicke mit „Benutzen“ hinein, um reinzugehen!'
              );
            }
            break;
          default:
            tronSounds.playError();
            setDialogSpeaker('KAI // ÖFFNEN');
            setDialogText(
              `„${
                SCENE_HOTSPOTS.find((h) => h.id === hotspotId)?.label ?? 'Das'
              }“ lässt sich nicht öffnen.`
            );
            break;
        }
        return;
      }

      // 5. Use / Interact verb (Benutzen)
      switch (hotspotId) {
        case 'shop-window':
          if (!hasShopNote) {
            tronSounds.playHologramBoot();
            setHasShopNote(true);
            setInventory((prev) => (prev.includes('note-pin') ? prev : [...prev, 'note-pin']));
            setIsShopNoteOpen(true);
            setDialogSpeaker('KAI // FUND');
            setDialogText(
              'An der Scheibe klebt eine gelbe Notiz: „Keycard gefunden, beim Nacht-Kiosk abgegeben. Abhol-PIN: 7742.“ (Fund-Notiz ins Inventar gelegt!)'
            );
          } else {
            tronSounds.playTick();
            setDialogSpeaker('KAI // PROTAGONIST');
            setDialogText('Der Laden hat geschlossen. Nur die alten Displays summen vor sich hin.');
          }
          break;

        case 'shop-note':
          tronSounds.playHologramBoot();
          setIsShopNoteOpen(true);
          if (!hasShopNote) {
            setHasShopNote(true);
            setInventory((prev) => (prev.includes('note-pin') ? prev : [...prev, 'note-pin']));
            setDialogSpeaker('KAI // FUND');
            setDialogText(
              'Du liest die gelbe Notiz am Schaufenster: „Keycard gefunden, beim Nacht-Kiosk abgegeben. Abhol-PIN: 7742.“ (Fund-Notiz ins Inventar gelegt!)'
            );
          } else {
            setDialogSpeaker('NOTIZ // SCHAUFENSTER');
            setDialogText(
              'Du schaust dir den Zettel noch einmal aus der Nähe an: Abholung am Nacht-Kiosk mit PIN 7742.'
            );
          }
          break;

        case 'streetlamp-front':
          if (!hasLampCable) {
            tronSounds.playBeep();
            setHasLampCable(true);
            setInventory((prev) => [...prev, 'opto-cable']);
            setDialogSpeaker('KAI // FUND');
            setDialogText(
              'Du klappst die kleine Wartungsklappe unten am Sockel auf und löst ein ungenutztes Opto-Kabel. (Opto-Kabel ins Inventar gelegt!)'
            );
          } else {
            tronSounds.playTick();
            setDialogSpeaker('KAI // PROTAGONIST');
            setDialogText(
              isStreetlampOn
                ? 'Die Laterne spendet kühles Cyan-Licht. Über den gelben Schalter am Pfahl kannst du sie jederzeit ausschalten.'
                : 'Die Laterne ist aus. Über den gelben Schalter am Pfahl kannst du sie wieder einschalten.'
            );
          }
          break;

        case 'streetlamp-switch': {
          const nextOn = !isStreetlampOn;
          tronSounds.playTick(nextOn ? 920 : 420);
          setIsStreetlampOn(nextOn);
          setDialogSpeaker('STRASSENLATERNE // SCHALTER');
          setDialogText(
            nextOn
              ? 'Klick! Du legst den gelben Schalter nach oben – die Straßenlaterne strahlt wieder in hellem Neon-Cyan.'
              : 'Klack! Du drückst den gelben Schalter nach unten – das Licht der Straßenlaterne erlischt.'
          );
          break;
        }

        case 'parking-barrier':
          handleEnterParkhaus();
          break;

        case 'right-kiosk':
          if (inventory.includes('grid-keycard')) {
            tronSounds.playTick();
            setDialogSpeaker('NACHT-KIOSK');
            setDialogText('Ausgabefach leer. Deine Grid-Keycard ist bereits aktiv.');
          } else if (inventory.includes('note-pin')) {
            tronSounds.playHologramBoot();
            setInventory((prev) => [...prev, 'grid-keycard']);
            setDialogSpeaker('NACHT-KIOSK // TERMINAL');
            setDialogText(
              'Du gibst den PIN 7742 von der Fund-Notiz ein und bestätigst deine ID. Das Ausgabefach öffnet sich und gibt eine Grid-Keycard frei!'
            );
          } else {
            tronSounds.playError();
            setDialogSpeaker('NACHT-KIOSK // TERMINAL');
            setDialogText(
              'ZUGANG GESPERRT: Bitte 4-stelligen Abhol-PIN eingeben. Vielleicht hängt hier irgendwo eine Notiz?'
            );
          }
          break;

        case 'cafe-door':
          if (isCafeDoorOpen) {
            handleEnterCafe();
          } else {
            clearCafeDoorCloseTimer();
            tronSounds.playServoOpen();
            setIsCafeDoorOpen(true);
            setDialogSpeaker('CYBER-CAFÉ // TÜR OFFEN');
            setDialogText(
              'Zisch! Die automatischen Glastüren des Cyber-Cafés gleiten auseinander und geben den beleuchteten Eingang frei. Klicke erneut hinein, um einzutreten!'
            );
          }
          break;

        case 'top-left-complex':
          tronSounds.playTick();
          setDialogSpeaker('KAI // ROOMS-GEBÄUDE');
          setDialogText(
            'Dein altes Wohnhaus unter dem „ROOMS“-Schild. Wenn du willst, probier die linke Haustür aus – erst einmal wartet aber dein Kontakt im Café.'
          );
          break;

        case 'kai-apartment-door':
          if (isApartmentDoorOpen) {
            handleEnterLobby();
          } else {
            clearApartmentDoorCloseTimer();
            tronSounds.playServoOpen();
            setIsApartmentDoorOpen(true);
            setDialogSpeaker('ROOMS // TÜR OFFEN');
            setDialogText(
              'Piep! Die Haustür zum „ROOMS“-Gebäude schwingt auf und gibt den beleuchteten Flur frei. Klicke erneut hinein, um in die Lobby zu gehen!'
            );
          }
          break;

        case 'taxi-stand':
          if (taxiState === 'idle') {
            tronSounds.playServoOpen();
            setTaxiPos(TAXI_START_POS);
            setTaxiState('arriving');
            setDialogSpeaker('TAXI-TERMINAL // SEKTOR 7');
            setDialogText(
              'Rufsignal gesendet! Ein Cyber-Hover-Taxi fährt von der unteren Straße zum Taxistand vor...'
            );
          } else if (taxiState === 'arriving') {
            tronSounds.playTick();
            setDialogSpeaker('TAXI-TERMINAL // SEKTOR 7');
            setDialogText('Das Cyber-Taxi schwebt gerade auf den Taxistand zu...');
          } else {
            tronSounds.playBeep();
            setDialogSpeaker('TAXI-TERMINAL // SEKTOR 7');
            setDialogText(
              'Dein Cyber-Taxi wartet bereits direkt vor dem Taxistand. Klicke auf das Taxi, um einzusteigen!'
            );
          }
          break;

        case 'taxi-map':
          tronSounds.playHologramBoot();
          setDialogSpeaker('KAI // STADTKARTE');
          setDialogText(
            'Du aktivierst die digitale Stadt-Karte im Taxistand.'
          );
          setCityMapMode('view');
          setIsCityMapOpen(true);
          break;

        case 'parked-taxi':
          tronSounds.playHologramBoot();
          setCityMapMode('taxi');
          setIsCityMapOpen(true);
          setDialogSpeaker('TAXIFAHRER // BORDCOMPUTER');
          setDialogText(
            'Bereit zur Abfahrt! Wähle ein Ziel auf der Sektor-Karte, dann steigst du ein.'
          );
          break;

        case 'npc-woman': {
          tronSounds.playTick(720);
          npcTargetRef.current = null;
          setIsNpcWalking(false);
          npcWaitUntilRef.current = performance.now() + 4500;
          setNpcFacing(posRef.current.x >= npcPosRef.current.x ? 'se' : 'sw');
          setDialogSpeaker('KAI // INTERAKTION');
          setDialogText(
            'Du nickst ihr kurz zu. Wähle „Sprechen mit...“, um dich mit ihr zu unterhalten!'
          );
          break;
        }

        case 'alley-entrance':
          handleEnterGasse();
          break;

        case 'trash-bin':
          if (!hasTrashCrowbar) {
            tronSounds.playBeep();
            setHasTrashCrowbar(true);
            setInventory((prev) => (prev.includes('crowbar') ? prev : [...prev, 'crowbar']));
            setDialogSpeaker('KAI // NEON-MÜLLEIMER');
            setDialogText(
              'Du drückst die pinke Klappe auf, durchwühlst den Mülleimer und ziehst tatsächlich ein schweres Brecheisen heraus! (Brecheisen ins Inventar gelegt!)'
            );
          } else {
            tronSounds.playTick(640);
            setDialogSpeaker('KAI // NEON-MÜLLEIMER');
            setDialogText(
              'Du drückst die pinke Klappe kurz auf und wirfst einen Blick hinein – nur leere Synth-Espressobecher und verbrauchte Akkus.'
            );
          }
          break;

        case 'manhole-cover':
          if (isManholeOpen) {
            tronSounds.playTick(680);
            setDialogSpeaker('KAI // GULLIDECKEL');
            setDialogText(
              'Du wirfst einen Blick in die offene, runde Schachtöffnung: Eine rostige Leiter führt in die Kanalisation. Dieser Bereich wird im nächsten Ausbauschritt begehbar!'
            );
          } else if (inventory.includes('crowbar')) {
            tronSounds.playError();
            setDialogSpeaker('KAI // GULLIDECKEL');
            setDialogText(
              'Der Deckel sitzt bombenfest – wähle dein Brecheisen im Inventar aus und benutze es mit dem Gullideckel!'
            );
          } else {
            tronSounds.playError();
            setDialogSpeaker('KAI // GULLIDECKEL');
            setDialogText(
              'Der schwere Gullideckel sitzt fest im Asphalt. Du brauchst ein Brecheisen, um ihn aufzuhebeln.'
            );
          }
          break;
      }
    },
    [
      applyPlayerDomState,
      clearApartmentDoorCloseTimer,
      clearCafeDoorCloseTimer,
      handleEnterCafe,
      handleEnterGasse,
      handleEnterLobby,
      handleEnterParkhaus,
      hasLampCable,
      hasSeenDrugsGlitch,
      hasShopNote,
      hasTrashCrowbar,
      inventory,
      isApartmentDoorOpen,
      isBarrierOpen,
      isCafeDoorOpen,
      isManholeOpen,
      isStreetlampOn,
      taxiState,
    ]
  );

  const startTaxiDeparture = useCallback(
    (targetDistrict: CityDistrictId) => {
      clearTransitTimers();
      setIsCityMapOpen(false);
      setIsTaxiHovered(false);
      setPendingDestination(targetDistrict);
      setTaxiState('boarding');
      setIsBoardingAnim(true);
      tronSounds.playServoOpen();
      setDialogSpeaker('KAI // EINSTEIGEN');
      setDialogText(`Alles klar – ab zum Ziel: ${LOCATION_META[targetDistrict].name}!`);

      const tBoard = window.setTimeout(() => {
        setIsBoardingAnim(false);
        setIsInTaxi(true);
        setTaxiState('departing');
        tronSounds.playLaserScan();
      }, 520);

      transitTimersRef.current.push(tBoard);
    },
    [clearTransitTimers]
  );

  // Smooth arrival animation for the Cyber-Taxi from bottom-right along the street angle
  useEffect(() => {
    if (taxiState !== 'arriving') return;

    const duration = 1550;
    const startTime = performance.now();
    let rafId = 0;

    const animateTaxi = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setTaxiPos({
        tx: TAXI_START_POS.tx + (TAXI_PARKED_POS.tx - TAXI_START_POS.tx) * eased,
        ty: TAXI_START_POS.ty + (TAXI_PARKED_POS.ty - TAXI_START_POS.ty) * eased,
      });

      if (t < 1) {
        rafId = requestAnimationFrame(animateTaxi);
      } else {
        setTaxiPos(TAXI_PARKED_POS);
        setTaxiState('parked');
        tronSounds.playBeep();
        setDialogSpeaker('CYBER-TAXI // EINGETROFFEN');
        setDialogText(
          'Das Hover-Taxi hält genau auf Höhe des Taxistands. Klicke auf das Taxi zum Einsteigen!'
        );
      }
    };

    rafId = requestAnimationFrame(animateTaxi);
    return () => cancelAnimationFrame(rafId);
  }, [taxiState]);

  // Smooth departure animation continuing in the same up-left direction past the Cafe off-screen, followed by cinema film fade
  useEffect(() => {
    if (taxiState !== 'departing' || !pendingDestination) return;

    const duration = 1350;
    const startTime = performance.now();
    let rafId = 0;

    const animateExit = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t * t * t; // accelerate smoothly forward along the same street angle
      setTaxiPos({
        tx: TAXI_PARKED_POS.tx + (TAXI_EXIT_POS.tx - TAXI_PARKED_POS.tx) * eased,
        ty: TAXI_PARKED_POS.ty + (TAXI_EXIT_POS.ty - TAXI_PARKED_POS.ty) * eased,
      });

      if (t < 1) {
        rafId = requestAnimationFrame(animateExit);
      } else {
        const dest = pendingDestination;
        setPendingDestination(null);
        runFilmTransition(dest, () => {
          setTaxiState('idle');
          setTaxiPos(TAXI_START_POS);
          setIsInTaxi(false);
          if (dest === 'hafen') {
            posRef.current = { ...HARBOR_START_POS };
            setHarborPlayerPos({ ...HARBOR_START_POS });
            targetRef.current = null;
            waypointsRef.current = [];
            pendingActionRef.current = null;
            harborPendingActionRef.current = null;
            bodyFacingRef.current = 'se';
            setBodyFacing('se');
            setGazeFacing('sw');
            setIsWalking(false);
            setHarborWalkTarget(null);
            setHoveredHarborHotspot(null);
          }
        });
      }
    };

    rafId = requestAnimationFrame(animateExit);
    return () => cancelAnimationFrame(rafId);
  }, [taxiState, pendingDestination, runFilmTransition]);

  // Smooth requestAnimationFrame walking loop (handles Downtown, Harbor, and Cafe scenes)
  useEffect(() => {
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const target = targetRef.current;
      if (target) {
        const curr = posRef.current;
        const dx = target.x - curr.x;
        const dy = target.y - curr.y;
        const dist = Math.hypot(dx, dy);
        const loc = currentLocationRef.current;
        const isHarbor = loc === 'hafen';
        const isCafe = loc === 'cafe';
        const isGasse = loc === 'gasse';
        const isLobby = loc === 'lobby';
        const isElevator = loc === 'elevator';
        const isParkhaus = loc === 'parkhaus';
        const isParkhausInterior = loc === 'parkhaus-interior';
        const isApartment = loc === 'apartment';
        const speed = isHarbor
          ? 95
          : isCafe
          ? 175
          : isParkhaus || isParkhausInterior || isApartment
          ? 225
          : isGasse || isLobby || isElevator
          ? 185
          : 210; // SVG units per second

        if (dist <= speed * dt + 1.5) {
          // Reached current waypoint or destination
          posRef.current = { x: target.x, y: target.y };
          if (isHarbor) {
            setHarborPlayerPos(posRef.current);
          } else if (isCafe) {
            setCafePlayerPos(posRef.current);
          } else if (isGasse) {
            setGassePlayerPos(posRef.current);
          } else if (isLobby) {
            setLobbyPlayerPos(posRef.current);
          } else if (isElevator) {
            setElevatorPlayerPos(posRef.current);
          } else if (isParkhaus) {
            setParkhausPlayerPos(posRef.current);
          } else if (isParkhausInterior) {
            setParkhausInteriorPlayerPos(posRef.current);
          } else if (isApartment) {
            setApartmentPlayerPos(posRef.current);
          } else {
            setPlayerPos(posRef.current);
          }

          if (waypointsRef.current.length > 0) {
            const nextWaypoint = waypointsRef.current.shift()!;
            targetRef.current = nextWaypoint;
            const nextDx = nextWaypoint.x - posRef.current.x;
            const nextBodyDir: 'se' | 'sw' =
              Math.abs(nextDx) > 0.5 ? (nextDx >= 0 ? 'se' : 'sw') : bodyFacingRef.current;
            bodyFacingRef.current = nextBodyDir;
            setBodyFacing(nextBodyDir);
            setGazeFacing(nextBodyDir);
            applyPlayerDomState(true, nextBodyDir, nextBodyDir);
          } else {
            targetRef.current = null;
            setIsWalking(false);

            const finalBodyDir: 'se' | 'sw' =
              Math.abs(dx) > 0.5 ? (dx >= 0 ? 'se' : 'sw') : bodyFacingRef.current;
            bodyFacingRef.current = finalBodyDir;
            setBodyFacing(finalBodyDir);
            setGazeFacing(finalBodyDir);
            applyPlayerDomState(false, finalBodyDir, finalBodyDir);

            if (isHarbor && harborPendingActionRef.current) {
              const action = harborPendingActionRef.current;
              harborPendingActionRef.current = null;
              executeHarborHotspotAction(action);
            } else if (isCafe && cafePendingActionRef.current) {
              const action = cafePendingActionRef.current;
              cafePendingActionRef.current = null;
              executeCafeHotspotAction(action);
            } else if (isGasse && gassePendingActionRef.current) {
              const action = gassePendingActionRef.current;
              gassePendingActionRef.current = null;
              executeGasseHotspotAction(action);
            } else if (isLobby && lobbyPendingActionRef.current) {
              const action = lobbyPendingActionRef.current;
              lobbyPendingActionRef.current = null;
              executeLobbyHotspotAction(action);
            } else if (isElevator && elevatorPendingActionRef.current) {
              const action = elevatorPendingActionRef.current;
              elevatorPendingActionRef.current = null;
              executeElevatorHotspotAction(action);
            } else if (isParkhaus && parkhausPendingActionRef.current) {
              const action = parkhausPendingActionRef.current;
              parkhausPendingActionRef.current = null;
              executeParkhausHotspotAction(action);
            } else if (isParkhausInterior && parkhausInteriorPendingActionRef.current) {
              const action = parkhausInteriorPendingActionRef.current;
              parkhausInteriorPendingActionRef.current = null;
              executeParkhausInteriorHotspotAction(action);
            } else if (isApartment && apartmentPendingActionRef.current) {
              const action = apartmentPendingActionRef.current;
              apartmentPendingActionRef.current = null;
              executeApartmentHotspotAction(action);
            } else if (
              !isHarbor &&
              !isCafe &&
              !isGasse &&
              !isLobby &&
              !isElevator &&
              !isParkhaus &&
              !isParkhausInterior &&
              !isApartment &&
              pendingActionRef.current
            ) {
              const action = pendingActionRef.current;
              pendingActionRef.current = null;
              executeHotspotAction(action);
            }
          }
        } else {
          const vx = (dx / dist) * speed * dt;
          const vy = (dy / dist) * speed * dt;
          const next = { x: curr.x + vx, y: curr.y + vy };
          posRef.current = next;
          if (isHarbor) {
            setHarborPlayerPos(next);
          } else if (isCafe) {
            setCafePlayerPos(next);
          } else if (isGasse) {
            setGassePlayerPos(next);
          } else if (isLobby) {
            setLobbyPlayerPos(next);
          } else if (isElevator) {
            setElevatorPlayerPos(next);
          } else if (isParkhaus) {
            setParkhausPlayerPos(next);
          } else if (isParkhausInterior) {
            setParkhausInteriorPlayerPos(next);
          } else if (isApartment) {
            setApartmentPlayerPos(next);
          } else {
            setPlayerPos(next);
          }

          // Laufrichtung: Rechts (+X / Süd-Ost) -> scaleX(1), Links (-X / Süd-West) -> scaleX(-1)
          const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
          bodyFacingRef.current = moveBodyDir;
          setBodyFacing(moveBodyDir);
          setGazeFacing(moveBodyDir);
          setIsWalking(true);
          applyPlayerDomState(true, moveBodyDir, moveBodyDir);

          // Subtle footstep tick every ~320ms
          if (now - lastStepSoundRef.current > 320) {
            lastStepSoundRef.current = now;
            tronSounds.playStep();
          }
        }
      }

      // Autonomous casual stroll for the Downtown NPC woman
      if (currentLocationRef.current === 'downtown') {
        const npcTarget = npcTargetRef.current;
        if (npcTarget) {
          const currNpc = npcPosRef.current;
          const ndx = npcTarget.x - currNpc.x;
          const ndy = npcTarget.y - currNpc.y;
          const nDist = Math.hypot(ndx, ndy);
          const npcSpeed = 118;

          if (nDist <= npcSpeed * dt + 1.5) {
            npcPosRef.current = { x: npcTarget.x, y: npcTarget.y };
            setNpcPos(npcPosRef.current);
            npcTargetRef.current = null;
            setIsNpcWalking(false);
            npcWaitUntilRef.current = now + 3200 + Math.random() * 3800;
          } else {
            const nextNpc = {
              x: currNpc.x + (ndx / nDist) * npcSpeed * dt,
              y: currNpc.y + (ndy / nDist) * npcSpeed * dt,
            };
            npcPosRef.current = nextNpc;
            setNpcPos(nextNpc);
            setNpcFacing(ndx >= 0 ? 'se' : 'sw');
            setIsNpcWalking(true);
          }
        } else if (now >= npcWaitUntilRef.current) {
          const candidates = DOWNTOWN_NPC_SPOTS.filter(
            (s) => Math.hypot(s.x - npcPosRef.current.x, s.y - npcPosRef.current.y) > 40
          );
          if (candidates.length > 0) {
            const picked = candidates[Math.floor(Math.random() * candidates.length)];
            npcTargetRef.current = picked;
            setNpcFacing(picked.x >= npcPosRef.current.x ? 'se' : 'sw');
            setIsNpcWalking(true);
          } else {
            npcWaitUntilRef.current = now + 3000;
          }
        }

        // Autonomous Delivery Robot patrolling the lower street (off-screen to off-screen)
        const bot = robotRef.current;
        if (bot.active) {
          const stepX = (bot.direction === 'right' ? 1 : -1) * bot.speed * dt;
          const nextX = bot.x + stepX;
          const finished =
            (bot.direction === 'right' && nextX >= ROBOT_MAX_X) ||
            (bot.direction === 'left' && nextX <= ROBOT_MIN_X);

          if (finished) {
            bot.active = false;
            bot.waitUntil = now + 2400 + Math.random() * 6400;
            setIsRobotHovered(false);
            setRobotVisual((prev) => ({ ...prev, active: false }));
          } else {
            bot.x = nextX;
            setRobotVisual({
              active: true,
              x: bot.x,
              y: bot.y,
              direction: bot.direction,
            });
          }
        } else if (now >= bot.waitUntil) {
          const dir: 'left' | 'right' = Math.random() < 0.5 ? 'right' : 'left';
          const laneY = 762 + Math.random() * 34;
          const startX = dir === 'right' ? ROBOT_MIN_X : ROBOT_MAX_X;
          bot.active = true;
          bot.direction = dir;
          bot.speed = 98 + Math.random() * 52;
          bot.x = startX;
          bot.y = laneY;
          setRobotVisual({
            active: true,
            x: startX,
            y: laneY,
            direction: dir,
          });
        }
      }

      animFrameRef.current = requestAnimationFrame(step);
    };

    animFrameRef.current = requestAnimationFrame(step);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    applyPlayerDomState,
    executeCafeHotspotAction,
    executeGasseHotspotAction,
    executeHarborHotspotAction,
    executeHotspotAction,
    executeLobbyHotspotAction,
    executeElevatorHotspotAction,
    executeParkhausHotspotAction,
    executeParkhausInteriorHotspotAction,
  ]);

  // Convert mouse click on stage into 1000x850 SVG coordinates
  const getStageCoords = (e: React.MouseEvent): Point | null => {
    if (!stageRef.current) return null;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 850;
    return { x, y };
  };

  const clampHarborPan = useCallback((rawPan: Point, scale: number): Point => {
    if (scale <= 1) return { x: 0, y: 0 };
    const vp = harborViewportRef.current;
    const stage = harborStageRef.current;
    if (!vp || !stage) return rawPan;

    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    const sw = stage.offsetWidth;
    const sh = stage.offsetHeight;

    const maxX = Math.max(0, (sw * scale - vw) / 2);
    const maxY = Math.max(0, (sh * scale - vh) / 2);

    return {
      x: Math.max(-maxX, Math.min(maxX, rawPan.x)),
      y: Math.max(-maxY, Math.min(maxY, rawPan.y)),
    };
  }, []);

  const applyHarborZoom = useCallback(
    (nextZoomRaw: number, clientX?: number, clientY?: number) => {
      const clampedZoom = Number(Math.max(1, Math.min(4, nextZoomRaw)).toFixed(2));
      const oldZoom = harborZoomRef.current;
      const oldPan = harborPanRef.current;

      let nextPan: Point = { x: 0, y: 0 };
      if (clampedZoom > 1) {
        const vp = harborViewportRef.current;
        if (vp && clientX !== undefined && clientY !== undefined) {
          const rect = vp.getBoundingClientRect();
          const mx = clientX - (rect.left + rect.width / 2);
          const my = clientY - (rect.top + rect.height / 2);
          const ratio = clampedZoom / oldZoom;
          nextPan = clampHarborPan(
            {
              x: mx - (mx - oldPan.x) * ratio,
              y: my - (my - oldPan.y) * ratio,
            },
            clampedZoom
          );
        } else {
          const ratio = clampedZoom / oldZoom;
          nextPan = clampHarborPan(
            {
              x: oldPan.x * ratio,
              y: oldPan.y * ratio,
            },
            clampedZoom
          );
        }
      }

      harborZoomRef.current = clampedZoom;
      harborPanRef.current = nextPan;
      setHarborZoom(clampedZoom);
      setHarborPan(nextPan);
    },
    [clampHarborPan]
  );

  const resetHarborZoom = useCallback(() => {
    harborZoomRef.current = 1;
    harborPanRef.current = { x: 0, y: 0 };
    harborDragRef.current.active = false;
    harborDragRef.current.pointerId = null;
    harborDragRef.current.moved = false;
    suppressHarborClickRef.current = false;
    setIsHarborDragging(false);
    setHarborZoom(1);
    setHarborPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (currentLocation !== 'hafen') {
      resetHarborZoom();
      return;
    }
    const vp = harborViewportRef.current;
    if (!vp) return;

    const handleWheel = (e: WheelEvent) => {
      if (isFoodtruckOpen) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.25 : -0.25;
      applyHarborZoom(harborZoomRef.current + step, e.clientX, e.clientY);
    };

    vp.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      vp.removeEventListener('wheel', handleWheel);
    };
  }, [currentLocation, isFoodtruckOpen, applyHarborZoom, resetHarborZoom]);

  // Convert mouse click on Harbor stage into 1200x675 SVG coordinates
  const getHarborStageCoords = (e: React.MouseEvent): Point | null => {
    if (!harborStageRef.current) return null;
    const rect = harborStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1200;
    const y = ((e.clientY - rect.top) / rect.height) * 675;
    return { x, y };
  };

  // Convert mouse click on Cafe stage into 800x800 SVG coordinates
  const getCafeStageCoords = (e: React.MouseEvent): Point | null => {
    if (!cafeStageRef.current) return null;
    const rect = cafeStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 800;
    return { x, y };
  };

  // Convert mouse click on Gasse stage into 1000x562 SVG coordinates
  const getGasseStageCoords = (e: React.MouseEvent): Point | null => {
    if (!gasseStageRef.current) return null;
    const rect = gasseStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 562;
    return { x, y };
  };

  // Convert mouse click on Lobby stage into 1200x675 SVG coordinates
  const getLobbyStageCoords = (e: React.MouseEvent): Point | null => {
    if (!lobbyStageRef.current) return null;
    const rect = lobbyStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1200;
    const y = ((e.clientY - rect.top) / rect.height) * 675;
    return { x, y };
  };

  // Convert mouse click on Elevator stage into 800x600 SVG coordinates
  const getElevatorStageCoords = (e: React.MouseEvent): Point | null => {
    if (!elevatorStageRef.current) return null;
    const rect = elevatorStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 600;
    return { x, y };
  };

  // Convert mouse click on Parkhaus stage into viewBox (45 60 810 1080) SVG coordinates
  const getParkhausStageCoords = (e: React.MouseEvent): Point | null => {
    if (!parkhausStageRef.current) return null;
    const rect = parkhausStageRef.current.getBoundingClientRect();
    const x = 45 + ((e.clientX - rect.left) / rect.width) * 810;
    const y = 60 + ((e.clientY - rect.top) / rect.height) * 1080;
    return { x, y };
  };

  // Convert mouse click on Parkhaus Interior stage into 1376x768 SVG coordinates
  const getParkhausInteriorStageCoords = (e: React.MouseEvent): Point | null => {
    if (!parkhausInteriorStageRef.current) return null;
    const rect = parkhausInteriorStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1376;
    const y = ((e.clientY - rect.top) / rect.height) * 768;
    return { x, y };
  };

  // Convert mouse click on Apartment stage into 1200x800 SVG coordinates
  const getApartmentStageCoords = (e: React.MouseEvent): Point | null => {
    if (!apartmentStageRef.current) return null;
    const rect = apartmentStageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1200;
    const y = ((e.clientY - rect.top) / rect.height) * 800;
    return { x, y };
  };

  const walkToPoint = (rawPoint: Point, pending?: PendingAction) => {
    const dest = clampToWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = pending || null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;

    const path = findDowntownPath(curr, dest);
    targetRef.current = path[0];
    waypointsRef.current = path.slice(1);

    setWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const firstTarget = targetRef.current;
    const dx = firstTarget.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToHarborPoint = (rawPoint: Point, pending?: HarborPendingAction) => {
    cancelHarborFishing();
    const dest = clampToHarborWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = pending || null;

    if (segmentIntersectsBox(curr, dest, HARBOR_FOODTRUCK_BOX)) {
      const bottomLeft: Point = { x: 908, y: 436 };
      const bottomRight: Point = { x: 1020, y: 434 };
      if (curr.x <= HARBOR_FOODTRUCK_BOX.minX && dest.x >= HARBOR_FOODTRUCK_BOX.maxX) {
        targetRef.current = bottomLeft;
        waypointsRef.current = [bottomRight, dest];
      } else if (curr.x >= HARBOR_FOODTRUCK_BOX.maxX && dest.x <= HARBOR_FOODTRUCK_BOX.minX) {
        targetRef.current = bottomRight;
        waypointsRef.current = [bottomLeft, dest];
      } else if (curr.x >= HARBOR_FOODTRUCK_BOX.maxX || dest.x >= HARBOR_FOODTRUCK_BOX.maxX) {
        targetRef.current = bottomRight;
        waypointsRef.current = [dest];
      } else {
        targetRef.current = bottomLeft;
        waypointsRef.current = [dest];
      }
    } else {
      waypointsRef.current = [];
      targetRef.current = dest;
    }

    setHarborWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const firstTarget = targetRef.current;
    const dx = firstTarget.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToCafePoint = (rawPoint: Point, pending?: CafePendingAction) => {
    const dest = clampToCafeWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = pending || null;
    gassePendingActionRef.current = null;
    waypointsRef.current = [];
    targetRef.current = dest;

    setCafeWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const dx = dest.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToGassePoint = (rawPoint: Point, pending?: GassePendingAction) => {
    const dest = clampToGasseWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = pending || null;
    lobbyPendingActionRef.current = null;
    waypointsRef.current = [];
    targetRef.current = dest;

    setGasseWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const dx = dest.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToLobbyPoint = (rawPoint: Point, pending?: LobbyPendingAction) => {
    const dest = clampToLobbyWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = pending || null;
    elevatorPendingActionRef.current = null;
    parkhausPendingActionRef.current = null;
    waypointsRef.current = [];
    targetRef.current = dest;

    setLobbyWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const dx = dest.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToElevatorPoint = (rawPoint: Point, pending?: ElevatorPendingAction) => {
    const dest = clampToElevatorWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;
    elevatorPendingActionRef.current = pending || null;
    parkhausPendingActionRef.current = null;
    waypointsRef.current = [];
    targetRef.current = dest;

    setElevatorWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const dx = dest.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToParkhausPoint = (rawPoint: Point, pending?: ParkhausPendingAction) => {
    const dest = clampToParkhausWalkable(rawPoint, isBarrierOpen);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;
    elevatorPendingActionRef.current = null;
    parkhausPendingActionRef.current = pending || null;
    waypointsRef.current = [];
    targetRef.current = dest;

    setParkhausWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const dx = dest.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToParkhausInteriorPoint = (
    rawPoint: Point,
    pending?: ParkhausInteriorPendingAction
  ) => {
    const dest = clampToParkhausInteriorWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;
    elevatorPendingActionRef.current = null;
    parkhausPendingActionRef.current = null;
    parkhausInteriorPendingActionRef.current = pending || null;
    waypointsRef.current = [];
    targetRef.current = dest;

    setParkhausInteriorWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const dx = dest.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const walkToApartmentPoint = (rawPoint: Point, pending?: ApartmentPendingAction) => {
    const dest = clampToApartmentWalkable(rawPoint);
    const curr = posRef.current;
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;
    elevatorPendingActionRef.current = null;
    parkhausPendingActionRef.current = null;
    apartmentPendingActionRef.current = pending || null;

    const path = findApartmentPath(curr, dest);
    targetRef.current = path[0];
    waypointsRef.current = path.slice(1);

    setApartmentWalkTarget({ x: dest.x, y: dest.y, key: Date.now() });

    const firstTarget = targetRef.current;
    const dx = firstTarget.x - curr.x;
    const moveBodyDir: 'se' | 'sw' = dx >= 0 ? 'se' : 'sw';
    bodyFacingRef.current = moveBodyDir;
    setBodyFacing(moveBodyDir);
    setGazeFacing(moveBodyDir);
    setIsWalking(true);
    applyPlayerDomState(true, moveBodyDir, moveBodyDir);
  };

  const handleStageClick = (e: React.MouseEvent) => {
    if (
      currentLocation !== 'downtown' ||
      taxiState === 'boarding' ||
      taxiState === 'departing' ||
      transitionState.phase !== 'none'
    ) {
      return;
    }
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    pendingCafeDrugsModeRef.current = false;
    const pt = getStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToPoint(pt);
  };

  const handleHarborStageClick = (e: React.MouseEvent) => {
    if (suppressHarborClickRef.current) {
      suppressHarborClickRef.current = false;
      return;
    }
    if (currentLocation !== 'hafen' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getHarborStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToHarborPoint(pt);
  };

  const handleHarborPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      currentLocation !== 'hafen' ||
      transitionState.phase !== 'none' ||
      isFoodtruckOpen ||
      harborZoomRef.current <= 1 ||
      e.button !== 0
    ) {
      return;
    }
    harborDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: harborPanRef.current.x,
      startPanY: harborPanRef.current.y,
      moved: false,
    };
  };

  const handleHarborPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = harborDragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      suppressHarborClickRef.current = true;
      setIsHarborDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (drag.moved) {
      const nextPan = clampHarborPan(
        { x: drag.startPanX + dx, y: drag.startPanY + dy },
        harborZoomRef.current
      );
      harborPanRef.current = nextPan;
      setHarborPan(nextPan);
    }
  };

  const handleHarborPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = harborDragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const wasMoved = drag.moved;
    drag.active = false;
    drag.pointerId = null;
    drag.moved = false;
    setIsHarborDragging(false);

    if (wasMoved) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if already released
      }
      window.setTimeout(() => {
        suppressHarborClickRef.current = false;
      }, 0);
    }
  };

  const handleCafeStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'cafe' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getCafeStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToCafePoint(pt);
  };

  const handleGasseStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'gasse' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getGasseStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToGassePoint(pt);
  };

  const handleLobbyStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'lobby' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getLobbyStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToLobbyPoint(pt);
  };

  const handleElevatorStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'elevator' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getElevatorStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToElevatorPoint(pt);
  };

  const handleParkhausStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'parkhaus' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getParkhausStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToParkhausPoint(pt);
  };

  const handleParkhausInteriorStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'parkhaus-interior' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getParkhausInteriorStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToParkhausInteriorPoint(pt);
  };

  const handleApartmentStageClick = (e: React.MouseEvent) => {
    if (currentLocation !== 'apartment' || transitionState.phase !== 'none') return;
    if (selectedItemId) {
      setSelectedItemId(null);
    }
    const pt = getApartmentStageCoords(e);
    if (!pt) return;
    tronSounds.playTick(520);
    walkToApartmentPoint(pt);
  };

  const handleHarborHotspotClick = (id: HarborHotspotId) => {
    if (transitionState.phase !== 'none') return;
    if (id === 'harbor-water' && harborFishingState.phase !== 'idle') return;
    const hotspot = HARBOR_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: HarborPendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    // For fishing at the quay wall, let Kai cast cleanly from his current open quay spot if he's already standing along open water
    let targetStandPoint = hotspot.standPoint;
    if (id === 'harbor-water') {
      const cx = posRef.current.x;
      const cy = posRef.current.y;
      if (cx >= 628 && cx <= 776 && cy >= 458) {
        const t = (cx - 600) / (785 - 600);
        targetStandPoint = clampToHarborWalkable({ x: cx, y: 472 + t * 38 - 5 });
      } else if (cx >= 796 && cx <= 985 && cy >= 452) {
        const t = (cx - 785) / (1005 - 785);
        targetStandPoint = clampToHarborWalkable({ x: cx, y: 510 - t * 50 - 5 });
      }
    }

    const dist = Math.hypot(
      targetStandPoint.x - posRef.current.x,
      targetStandPoint.y - posRef.current.y
    );

    if (dist < 10) {
      executeHarborHotspotAction(action);
    } else {
      walkToHarborPoint(targetStandPoint, action);
    }
  };

  const handleHarborHotspotContextMenu = (id: HarborHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeHarborHotspotAction({ hotspotId: id, verb: 'look', withItem: null });
  };

  const handleCafeHotspotClick = (id: CafeHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = CAFE_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: CafePendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 14) {
      executeCafeHotspotAction(action);
    } else {
      walkToCafePoint(hotspot.standPoint, action);
    }
  };

  const handleCafeHotspotContextMenu = (id: CafeHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeCafeHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleGasseHotspotClick = (id: GasseHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = GASSE_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: GassePendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 16) {
      executeGasseHotspotAction(action);
    } else {
      walkToGassePoint(hotspot.standPoint, action);
    }
  };

  const handleGasseHotspotContextMenu = (id: GasseHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeGasseHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleLobbyHotspotClick = (id: LobbyHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = LOBBY_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: LobbyPendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 16) {
      executeLobbyHotspotAction(action);
    } else {
      walkToLobbyPoint(hotspot.standPoint, action);
    }
  };

  const handleLobbyHotspotContextMenu = (id: LobbyHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeLobbyHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleElevatorHotspotClick = (id: ElevatorHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = ELEVATOR_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: ElevatorPendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 28) {
      executeElevatorHotspotAction(action);
    } else {
      walkToElevatorPoint(hotspot.standPoint, action);
    }
  };

  const handleElevatorHotspotContextMenu = (id: ElevatorHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeElevatorHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleElevatorPanelControlClick = (ctrl: ElevatorFloorId | 'O/C' | 'BUTTON') => {
    if (transitionState.phase !== 'none') return;
    const hotspot = ELEVATOR_HOTSPOTS.find((h) => h.id === 'elevator-panel');
    if (!hotspot) return;

    const action: ElevatorPendingAction = {
      hotspotId: 'elevator-panel',
      verb: activeVerb === 'look' || activeVerb === 'talk' || activeVerb === 'take' ? activeVerb : 'use',
      withItem: selectedItemId,
      panelControl:
        activeVerb === 'look' || activeVerb === 'talk' || activeVerb === 'take' || selectedItemId
          ? undefined
          : ctrl,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 42) {
      executeElevatorHotspotAction(action);
    } else {
      walkToElevatorPoint(hotspot.standPoint, action);
    }
  };

  const handleParkhausHotspotClick = (id: ParkhausHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = PARKHAUS_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: ParkhausPendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const targetStandPoint =
      id === 'parkhaus-tunnel' && isBarrierOpen ? { x: 450, y: 966 } : hotspot.standPoint;

    const dist = Math.hypot(
      targetStandPoint.x - posRef.current.x,
      targetStandPoint.y - posRef.current.y
    );

    if (dist < 18) {
      executeParkhausHotspotAction(action);
    } else {
      walkToParkhausPoint(targetStandPoint, action);
    }
  };

  const handleParkhausHotspotContextMenu = (id: ParkhausHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeParkhausHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleParkhausInteriorHotspotClick = (id: ParkhausInteriorHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = PARKHAUS_INTERIOR_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: ParkhausInteriorPendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 22) {
      executeParkhausInteriorHotspotAction(action);
    } else {
      walkToParkhausInteriorPoint(hotspot.standPoint, action);
    }
  };

  const handleParkhausInteriorHotspotContextMenu = (id: ParkhausInteriorHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeParkhausInteriorHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleApartmentHotspotClick = (id: ApartmentHotspotId) => {
    if (transitionState.phase !== 'none') return;
    const hotspot = APARTMENT_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    const action: ApartmentPendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 18) {
      executeApartmentHotspotAction(action);
    } else {
      walkToApartmentPoint(hotspot.standPoint, action);
    }
  };

  const handleApartmentHotspotContextMenu = (id: ApartmentHotspotId) => {
    if (transitionState.phase !== 'none') return;
    executeApartmentHotspotAction({ hotspotId: id, verb: 'look' });
  };

  const handleHotspotClick = (id: SceneHotspotId) => {
    const hotspot = SCENE_HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return;

    if (id === 'cafe-door' && activeVerb === 'use' && !selectedItemId && isCafeDoorOpen) {
      pendingCafeDrugsModeRef.current =
        lastDrugsGlitchAtRef.current > 0 && performance.now() - lastDrugsGlitchAtRef.current <= 2200;
    } else {
      pendingCafeDrugsModeRef.current = false;
    }

    const action: PendingAction = {
      hotspotId: id,
      verb: activeVerb,
      withItem: selectedItemId,
    };

    // If looking at distant object, no need to walk all the way unless desired; walking feels authentic!
    const dist = Math.hypot(
      hotspot.standPoint.x - posRef.current.x,
      hotspot.standPoint.y - posRef.current.y
    );

    if (dist < 14) {
      executeHotspotAction(action);
    } else {
      walkToPoint(hotspot.standPoint, action);
    }
  };

  const handleHotspotContextMenu = (id: SceneHotspotId) => {
    // Right-click always inspects directly
    executeHotspotAction({ hotspotId: id, verb: 'look', withItem: null });
  };

  const handleNpcClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (transitionState.phase !== 'none') return;

    if (activeVerb === 'look') {
      executeHotspotAction({ hotspotId: 'npc-woman', verb: 'look', withItem: null });
      return;
    }

    const offsetX = posRef.current.x <= npcPosRef.current.x ? -42 : 42;
    const standPoint = clampToWalkable({
      x: npcPosRef.current.x + offsetX,
      y: npcPosRef.current.y + 4,
    });
    const dist = Math.hypot(
      npcPosRef.current.x - posRef.current.x,
      npcPosRef.current.y - posRef.current.y
    );

    if (activeVerb === 'walk') {
      if (dist >= 62) {
        walkToPoint(standPoint, { hotspotId: 'npc-woman', verb: 'walk', withItem: null });
      } else {
        executeHotspotAction({ hotspotId: 'npc-woman', verb: 'walk', withItem: null });
      }
      return;
    }

    npcTargetRef.current = null;
    setIsNpcWalking(false);
    npcWaitUntilRef.current = performance.now() + 5500;
    setNpcFacing(posRef.current.x >= npcPosRef.current.x ? 'se' : 'sw');

    const action: PendingAction = {
      hotspotId: 'npc-woman',
      verb: activeVerb,
      withItem: selectedItemId,
    };

    if (dist < 62) {
      executeHotspotAction(action);
    } else {
      walkToPoint(standPoint, action);
    }
  };

  const handleNpcContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    executeHotspotAction({ hotspotId: 'npc-woman', verb: 'look', withItem: null });
  };

  const handleTaxiClick = () => {
    if (taxiState !== 'parked') return;
    const action: PendingAction = {
      hotspotId: 'parked-taxi',
      verb: activeVerb,
      withItem: selectedItemId,
    };

    const dist = Math.hypot(
      TAXI_BOARD_POINT.x - posRef.current.x,
      TAXI_BOARD_POINT.y - posRef.current.y
    );

    if (dist < 18) {
      executeHotspotAction(action);
    } else {
      walkToPoint(TAXI_BOARD_POINT, action);
    }
  };

  const handleTaxiContextMenu = () => {
    if (taxiState !== 'parked') return;
    executeHotspotAction({ hotspotId: 'parked-taxi', verb: 'look', withItem: null });
  };

  const interactWithDeliveryRobot = (verb: ActionVerb, withItem: InventoryItem['id'] | null) => {
    if (withItem) {
      setSelectedItemId(null);
      tronSounds.playBeep();
      setDialogSpeaker('LIEFERROBOTER // EINHEIT 743');
      setDialogText(
        `Einheit 743 scannt „${INVENTORY_ITEMS[withItem].name}“ kurz mit blauem Licht, piept abweisend und rollt weiter.`
      );
      return;
    }

    if (verb === 'take') {
      tronSounds.playError();
      setDialogSpeaker('KAI // NEHMEN');
      setDialogText(
        'Der kleine Kerl wiegt gefühlte 80 Kilo und ist mitten auf Tour – den steckst du lieber nicht ein.'
      );
      return;
    }

    if (verb === 'open') {
      tronSounds.playTick(480);
      setDialogSpeaker('LIEFERROBOTER // FRACHTLUKE');
      setDialogText(
        'Die Frachtluke ist elektronisch verriegelt. Nur mit einem passenden Liefer-Code öffnet sie sich.'
      );
      return;
    }

    tronSounds.playTick(920);
    window.setTimeout(() => tronSounds.playBeep(), 90);
    const line = ROBOT_LINES[robotLineIdxRef.current % ROBOT_LINES.length];
    robotLineIdxRef.current += 1;
    const speakerLabel = verb === 'talk' ? 'LIEFERROBOTER // EINHEIT 743' : 'KAI // ANALYSE';
    setDialogSpeaker(speakerLabel);
    setDialogText(line);
    if (verb === 'talk') {
      setActiveConversation({
        npcId: 'delivery-robot',
        npcName: 'EINHEIT 743',
        npcRole: 'Autonomer Lieferroboter',
        speaker: 'LIEFERROBOTER // EINHEIT 743',
        text: line,
        accent: 'cyan',
        canContinue: true,
      });
    }
  };

  const handleContinueConversation = () => {
    if (!activeConversation) return;
    switch (activeConversation.npcId) {
      case 'npc-woman': {
        tronSounds.playBeep();
        const line = NPC_DIALOGUES[npcDialogueIndexRef.current % NPC_DIALOGUES.length];
        npcDialogueIndexRef.current += 1;
        setDialogSpeaker('PASSANTIN // SEKTOR 7');
        setDialogText(line);
        setActiveConversation((prev) => (prev ? { ...prev, speaker: 'PASSANTIN // SEKTOR 7', text: line } : prev));
        break;
      }
      case 'cafe-npc': {
        tronSounds.playBeep();
        let line: string;
        if (hasSeenDrugsGlitch && !hasAskedNpcAboutDrugs) {
          setHasAskedNpcAboutDrugs(true);
          line =
            'Du sprichst ihn leise auf das Schild draußen an („…flackert manchmal kurz auf DRUGS?“). Er grinst schmal unter seinem Visor: „Pssst, Choom. Nur ein alter Schaltkreis vom Untergeschoss… oder man kennt irgendwann den richtigen Code für die Hintertür in der Seitengasse.“';
        } else {
          line = CAFE_NPC_DIALOGUES[cafeNpcDialogueIndexRef.current % CAFE_NPC_DIALOGUES.length];
          cafeNpcDialogueIndexRef.current += 1;
        }
        setDialogSpeaker('STAMMGAST // NEON-LOUNGE');
        setDialogText(line);
        setActiveConversation((prev) => (prev ? { ...prev, speaker: 'STAMMGAST // NEON-LOUNGE', text: line } : prev));
        break;
      }
      case 'cafe-barkeeper': {
        tronSounds.playBeep();
        const line =
          CAFE_BARKEEPER_DIALOGUES[
            barkeeperDialogueIndexRef.current % CAFE_BARKEEPER_DIALOGUES.length
          ];
        barkeeperDialogueIndexRef.current += 1;
        setDialogSpeaker('JAX // BARKEEPER');
        setDialogText(line);
        setActiveConversation((prev) =>
          prev ? { ...prev, speaker: 'JAX // BARKEEPER', text: line } : prev
        );
        break;
      }
      case 'gasse-karton-npc': {
        tronSounds.playTick(680);
        const line =
          KARTON_NPC_DIALOGUES[kartonNpcDialogueIndexRef.current % KARTON_NPC_DIALOGUES.length];
        kartonNpcDialogueIndexRef.current += 1;
        setDialogSpeaker('OBDACHLOSER // KARTON-UNTERSCHLUPF');
        setDialogText(line);
        setActiveConversation((prev) =>
          prev ? { ...prev, speaker: 'OBDACHLOSER // KARTON-UNTERSCHLUPF', text: line } : prev
        );
        break;
      }
      case 'foodtruck-chef': {
        tronSounds.playBeep();
        const line =
          FOODTRUCK_CHEF_DIALOGUES[chefDialogueIndexRef.current % FOODTRUCK_CHEF_DIALOGUES.length];
        chefDialogueIndexRef.current += 1;
        setDialogSpeaker('CYBER FOOD // KOCH');
        setDialogText(line);
        setActiveConversation((prev) => (prev ? { ...prev, speaker: 'CYBER FOOD // KOCH', text: line } : prev));
        break;
      }
      case 'delivery-robot': {
        tronSounds.playTick(920);
        window.setTimeout(() => tronSounds.playBeep(), 90);
        const line = ROBOT_LINES[robotLineIdxRef.current % ROBOT_LINES.length];
        robotLineIdxRef.current += 1;
        setDialogSpeaker('LIEFERROBOTER // EINHEIT 743');
        setDialogText(line);
        setActiveConversation((prev) =>
          prev ? { ...prev, speaker: 'LIEFERROBOTER // EINHEIT 743', text: line } : prev
        );
        break;
      }
    }
  };

  const handleConversationAction = () => {
    if (!activeConversation) return;
    if (activeConversation.npcId === 'foodtruck-chef') {
      setActiveConversation(null);
      setIsFoodtruckOpen(true);
    } else if (activeConversation.npcId === 'taxi-driver') {
      setActiveConversation(null);
      setCityMapMode('taxi');
      setIsCityMapOpen(true);
    } else if (activeConversation.npcId === 'cafe-barkeeper') {
      setActiveConversation(null);
      tronSounds.playServoOpen();
      setIsCoffeeBrewed(true);
      setDialogSpeaker('JAX // BARKEEPER');
      setDialogText(
        '„Kommt sofort, Kai!“ Zischhh – Jax zapft dir einen dampfenden Synth-Espresso und schiebt die Tasse über die Theke.'
      );
    }
  };

  const handleRobotClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (transitionState.phase !== 'none') return;
    interactWithDeliveryRobot(activeVerb, selectedItemId);
  };

  const handleRobotContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (transitionState.phase !== 'none') return;
    interactWithDeliveryRobot('look', null);
  };

  const handleReturnToDowntown = () => {
    if (transitionState.phase !== 'none') return;
    tronSounds.playTick();
    setActiveConversation(null);
    runFilmTransition('downtown', () => {
      posRef.current = { x: 412, y: 502 };
      setPlayerPos({ x: 412, y: 502 });
      targetRef.current = null;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      harborPendingActionRef.current = null;
      bodyFacingRef.current = 'se';
      setBodyFacing('se');
      setGazeFacing('sw');
      setIsWalking(false);
      applyPlayerDomState(false, 'se', 'sw');
      setTaxiState('idle');
      setTaxiPos(TAXI_START_POS);
      setIsInTaxi(false);
      setIsBoardingAnim(false);
      setIsFoodtruckOpen(false);
      setIsShopNoteOpen(false);
      cancelHarborFishing();
      resetHarborZoom();
    });
  };

  type QuickJumpSceneId =
    | 'apartment'
    | 'elevator'
    | 'lobby'
    | 'downtown'
    | 'cafe'
    | 'gasse'
    | 'parkhaus'
    | 'parkhaus-interior'
    | 'hafen';

  const QUICK_JUMP_SCENES: Array<{ id: QuickJumpSceneId; label: string; shortLabel: string }> = [
    { id: 'apartment', label: '01 · Kais Apartment (3B)', shortLabel: 'Apartment' },
    { id: 'elevator', label: '02 · Aufzugkabine', shortLabel: 'Aufzug' },
    { id: 'lobby', label: '03 · ROOMS Lobby', shortLabel: 'Lobby' },
    { id: 'downtown', label: '04 · Downtown (Kreuzung)', shortLabel: 'Downtown' },
    { id: 'cafe', label: '05 · Cyber-Café', shortLabel: 'Cyber-Café' },
    { id: 'gasse', label: '06 · Seitengasse', shortLabel: 'Seitengasse' },
    { id: 'parkhaus', label: '07 · Parkhaus-Einfahrt', shortLabel: 'Parkhaus' },
    { id: 'parkhaus-interior', label: '08 · Parkdeck (Innen)', shortLabel: 'Parkdeck' },
    { id: 'hafen', label: '09 · Hafen-Terminal', shortLabel: 'Hafen' },
  ];

  const handleQuickJumpScene = (targetScene: QuickJumpSceneId) => {
    setIsScenePickerOpen(false);
    tronSounds.playHologramBoot();
    clearTransitTimers();
    clearCafeDoorCloseTimer();
    clearApartmentDoorCloseTimer();
    clearElevatorTimers();
    setTransitionState({ phase: 'none', label: '', subtitle: '' });
    setActiveConversation(null);
    setPendingDestination(null);
    setTaxiState('idle');
    setTaxiPos(TAXI_START_POS);
    setIsInTaxi(false);
    setIsBoardingAnim(false);
    setIsCityMapOpen(false);
    setIsFoodtruckOpen(false);
    setIsShopNoteOpen(false);
    setIsHoloPanelOpen(false);
    cancelHarborFishing();
    resetHarborZoom();

    targetRef.current = null;
    waypointsRef.current = [];
    pendingActionRef.current = null;
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;
    elevatorPendingActionRef.current = null;
    parkhausPendingActionRef.current = null;
    parkhausInteriorPendingActionRef.current = null;
    apartmentPendingActionRef.current = null;

    setWalkTarget(null);
    setHarborWalkTarget(null);
    setCafeWalkTarget(null);
    setGasseWalkTarget(null);
    setLobbyWalkTarget(null);
    setElevatorWalkTarget(null);
    setParkhausWalkTarget(null);
    setParkhausInteriorWalkTarget(null);
    setApartmentWalkTarget(null);

    setHoveredHotspot(null);
    setHoveredHarborHotspot(null);
    setHoveredCafeHotspot(null);
    setHoveredGasseHotspot(null);
    setHoveredLobbyHotspot(null);
    setHoveredElevatorHotspot(null);
    setHoveredElevatorPanelControl(null);
    setHoveredParkhausHotspot(null);
    setHoveredParkhausInteriorHotspot(null);
    setHoveredApartmentHotspot(null);

    let startPoint: Point = { ...APARTMENT_START_POS };
    let nextBodyFacing: 'se' | 'sw' = 'se';
    let nextGazeFacing: 'se' | 'sw' = 'se';

    switch (targetScene) {
      case 'apartment':
        startPoint = { ...APARTMENT_START_POS };
        setApartmentPlayerPos(startPoint);
        break;
      case 'elevator':
        startPoint = { ...ELEVATOR_START_POS };
        setElevatorPlayerPos(startPoint);
        nextGazeFacing = 'sw';
        setIsElevatorOpen(true);
        setIsElevatorCabinDoorOpen(true);
        setIsElevatorMoving(false);
        setElevatorTargetFloor(null);
        setIsElevatorIntercomActive(false);
        break;
      case 'lobby':
        startPoint = { ...LOBBY_START_POS };
        setLobbyPlayerPos(startPoint);
        break;
      case 'downtown':
        startPoint = { x: 485, y: 580 };
        setPlayerPos(startPoint);
        break;
      case 'cafe':
        startPoint = { ...CAFE_START_POS };
        setCafePlayerPos(startPoint);
        setIsCafeDrugsMode(false);
        break;
      case 'gasse':
        startPoint = { ...GASSE_START_POS };
        setGassePlayerPos(startPoint);
        break;
      case 'parkhaus':
        startPoint = { ...PARKHAUS_START_POS };
        setParkhausPlayerPos(startPoint);
        break;
      case 'parkhaus-interior':
        startPoint = { ...PARKHAUS_INTERIOR_START_POS };
        setParkhausInteriorPlayerPos(startPoint);
        break;
      case 'hafen':
        startPoint = { ...HARBOR_START_POS };
        setHarborPlayerPos(startPoint);
        nextGazeFacing = 'sw';
        break;
    }

    posRef.current = startPoint;
    bodyFacingRef.current = nextBodyFacing;
    setBodyFacing(nextBodyFacing);
    setGazeFacing(nextGazeFacing);
    setIsWalking(false);
    applyPlayerDomState(false, nextBodyFacing, nextGazeFacing);
    setCurrentLocation(targetScene);

    const meta = LOCATION_META[targetScene];
    setDialogSpeaker(`KAI // ${meta.name}`);
    setDialogText(meta.arrivalText);
  };

  const handleResetScene = () => {
    tronSounds.playTick();
    clearTransitTimers();
    setActiveConversation(null);
    setTransitionState({ phase: 'none', label: '', subtitle: '' });
    setCurrentLocation('apartment');
    setPendingDestination(null);
    targetRef.current = null;
    waypointsRef.current = [];
    pendingActionRef.current = null;
    clearCafeDoorCloseTimer();
    clearApartmentDoorCloseTimer();
    clearElevatorTimers();
    harborPendingActionRef.current = null;
    cafePendingActionRef.current = null;
    gassePendingActionRef.current = null;
    lobbyPendingActionRef.current = null;
    elevatorPendingActionRef.current = null;
    parkhausPendingActionRef.current = null;
    parkhausInteriorPendingActionRef.current = null;
    apartmentPendingActionRef.current = null;
    posRef.current = { ...APARTMENT_START_POS };
    setPlayerPos({ x: 485, y: 580 });
    setHarborPlayerPos({ ...HARBOR_START_POS });
    setCafePlayerPos({ ...CAFE_START_POS });
    setGassePlayerPos({ ...GASSE_START_POS });
    setLobbyPlayerPos({ ...LOBBY_START_POS });
    setElevatorPlayerPos({ ...ELEVATOR_START_POS });
    setParkhausPlayerPos({ ...PARKHAUS_START_POS });
    setParkhausInteriorPlayerPos({ ...PARKHAUS_INTERIOR_START_POS });
    setApartmentPlayerPos({ ...APARTMENT_START_POS });
    bodyFacingRef.current = 'se';
    setBodyFacing('se');
    setGazeFacing('se');
    setIsWalking(false);
    applyPlayerDomState(false, 'se', 'se');
    setWalkTarget(null);
    setHarborWalkTarget(null);
    setCafeWalkTarget(null);
    setGasseWalkTarget(null);
    setLobbyWalkTarget(null);
    setElevatorWalkTarget(null);
    setParkhausWalkTarget(null);
    setParkhausInteriorWalkTarget(null);
    setApartmentWalkTarget(null);
    setHoveredHarborHotspot(null);
    setHoveredCafeHotspot(null);
    setHoveredGasseHotspot(null);
    setHoveredLobbyHotspot(null);
    setHoveredElevatorHotspot(null);
    setHoveredElevatorPanelControl(null);
    setHoveredParkhausHotspot(null);
    setHoveredParkhausInteriorHotspot(null);
    setHoveredApartmentHotspot(null);
    setIsApartmentAmbientBoosted(false);
    setIsHoloPanelOpen(false);
    setInventory([]);
    setSelectedItemId(null);
    setIsBarrierOpen(false);
    setIsParkdeckTerminalScanned(false);
    setIsCafeDoorOpen(false);
    setIsApartmentDoorOpen(false);
    setIsElevatorOpen(false);
    setElevatorFloor('3');
    setElevatorTargetFloor(null);
    setIsElevatorCabinDoorOpen(true);
    setIsElevatorMoving(false);
    setIsElevatorIntercomActive(false);
    setHasCheckedMailbox(false);
    setIsManholeOpen(false);
    setHasTrashCrowbar(false);
    setIsCoffeeBrewed(false);
    setIsPendulumBoosted(false);
    setHasReadContactPad(false);
    setHasLampCable(false);
    setIsStreetlampOn(true);
    setHasShopNote(false);
    setIsShopNoteOpen(false);
    setIsDrugsGlitchActive(false);
    setHasSeenDrugsGlitch(false);
    setHasAskedNpcAboutDrugs(false);
    setIsCafeDrugsMode(false);
    lastDrugsGlitchAtRef.current = 0;
    pendingCafeDrugsModeRef.current = false;
    setIsCityMapOpen(false);
    setCityMapMode('view');
    setIsFoodtruckOpen(false);
    setHasHarborPole(false);
    setHasHarborRope(false);
    setHasHarborMagnet(false);
    harborFishingCountRef.current = 0;
    cancelHarborFishing();
    resetHarborZoom();
    setTaxiState('idle');
    setTaxiPos(TAXI_START_POS);
    setIsTaxiHovered(false);
    setIsBoardingAnim(false);
    setIsInTaxi(false);
    const resetNpcIdx = Math.floor(Math.random() * DOWNTOWN_NPC_SPOTS.length);
    const resetNpcSpot = DOWNTOWN_NPC_SPOTS[resetNpcIdx];
    npcPosRef.current = { ...resetNpcSpot };
    npcTargetRef.current = null;
    npcWaitUntilRef.current = performance.now() + 2200;
    setNpcPos({ ...resetNpcSpot });
    setIsNpcWalking(false);
    setIsNpcHovered(false);
    robotRef.current = {
      active: false,
      x: ROBOT_MIN_X,
      y: ROBOT_DEFAULT_Y,
      direction: 'right',
      speed: 120,
      waitUntil: performance.now() + 900,
    };
    setRobotVisual({
      active: false,
      x: ROBOT_MIN_X,
      y: ROBOT_DEFAULT_Y,
      direction: 'right',
    });
    setIsRobotHovered(false);
    setActiveVerb('use');
    setDialogSpeaker('KAI // APARTMENT 3B');
    setDialogText(
      'Szene zurückgesetzt. Du stehst wieder in deinem Apartment (3B) – erkunde das Zimmer oder geh rechts unten hinaus zum Aufzug.'
    );
  };

  // Isometric Y-depth scaling (smaller further up toward ROOMS entrance, larger in foreground)
  const depthScale = Math.max(0.42, Math.min(1.16, 0.42 + ((playerPos.y - 264) / 496) * 0.74));
  const npcDepthScale = Math.max(0.42, Math.min(1.16, 0.42 + ((npcPos.y - 264) / 496) * 0.74));

  // Foreground occlusion check for Streetlamp 1 at (622, 538)
  const isBehindFrontLamp =
    playerPos.y < 538 || (npcPos.y < 538 && Math.abs(npcPos.x - 622) < 35);

  // Foreground occlusion check for Cafe building (curved base: M 5,678 Q 150,724 295,678)
  const cafeT = Math.max(0, Math.min(1, (playerPos.x - 5) / 290));
  const cafeBaseY = 678 + 92 * cafeT * (1 - cafeT);
  const isBehindCafe = playerPos.y < cafeBaseY;
  const showCafeInForeground =
    isBehindCafe || (taxiState === 'departing' && taxiPos.tx < 295);

  // 2.5D depth sorting for the Cyber-Taxi along its isometric ground edge
  const taxiEdgeX = Math.max(taxiPos.tx + 39, Math.min(taxiPos.tx + 125, playerPos.x));
  const taxiGroundY = taxiPos.ty + 76 + (taxiEdgeX - (taxiPos.tx + 39)) * 0.68;
  const isBehindTaxi = playerPos.y < taxiGroundY;

  const harborDepthScale = Math.max(
    0.92,
    Math.min(1.22, 0.92 + ((harborPlayerPos.y - 406) / 105) * 0.3)
  );

  const cafeDepthScale = Math.max(
    0.78,
    Math.min(1.22, 0.78 + ((cafePlayerPos.y - 545) / 235) * 0.44)
  );

  const gasseDepthScale = Math.max(
    0.58,
    Math.min(1.16, 0.58 + ((gassePlayerPos.y - 424) / 130) * 0.58)
  );

  const lobbyDepthScale = Math.max(
    0.74,
    Math.min(1.1, 0.74 + ((lobbyPlayerPos.y - 472) / 184) * 0.36)
  );

  const elevatorDepthScale = Math.max(
    0.94,
    Math.min(1.22, 0.94 + ((elevatorPlayerPos.y - 418) / 160) * 0.28)
  );

  const parkhausDepthScale = Math.max(
    0.58,
    Math.min(1.12, 0.58 + ((parkhausPlayerPos.y - 966) / 160) * 0.54)
  );

  const parkhausInteriorDepthScale = Math.max(
    0.22,
    Math.min(1.08, 0.22 + ((parkhausInteriorPlayerPos.y - 425) / 320) * 0.86)
  );

  const apartmentDepthScale = Math.max(
    0.86,
    Math.min(1.12, 0.86 + ((apartmentPlayerPos.y - 568) / 214) * 0.26)
  );

  const hoveredHotspotDef = hoveredHotspot
    ? SCENE_HOTSPOTS.find((h) => h.id === hoveredHotspot)
    : null;

  const hoveredHarborHotspotDef = hoveredHarborHotspot
    ? HARBOR_HOTSPOTS.find((h) => h.id === hoveredHarborHotspot)
    : null;

  const hoveredCafeHotspotDef = hoveredCafeHotspot
    ? CAFE_HOTSPOTS.find((h) => h.id === hoveredCafeHotspot)
    : null;

  const hoveredGasseHotspotDef = hoveredGasseHotspot
    ? GASSE_HOTSPOTS.find((h) => h.id === hoveredGasseHotspot)
    : null;

  const hoveredLobbyHotspotDef = hoveredLobbyHotspot
    ? LOBBY_HOTSPOTS.find((h) => h.id === hoveredLobbyHotspot)
    : null;

  const hoveredElevatorHotspotDef = hoveredElevatorHotspot
    ? ELEVATOR_HOTSPOTS.find((h) => h.id === hoveredElevatorHotspot)
    : null;

  const hoveredParkhausHotspotDef = hoveredParkhausHotspot
    ? PARKHAUS_HOTSPOTS.find((h) => h.id === hoveredParkhausHotspot)
    : null;

  const hoveredParkhausInteriorHotspotDef = hoveredParkhausInteriorHotspot
    ? PARKHAUS_INTERIOR_HOTSPOTS.find((h) => h.id === hoveredParkhausInteriorHotspot)
    : null;

  const hoveredApartmentHotspotDef = hoveredApartmentHotspot
    ? APARTMENT_HOTSPOTS.find((h) => h.id === hoveredApartmentHotspot)
    : null;

  const renderItemIcon = (icon: InventoryItem['icon']) => {
    if (icon === 'note') return <FileText className="w-4 h-4 text-amber-300" />;
    if (icon === 'cable') return <Cable className="w-4 h-4 text-cyan-300" />;
    if (icon === 'crowbar') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19L16.5 7.5C17.8 6.2 19.6 6.2 20.5 7.2C21.1 7.9 21.1 9 20.4 9.7L19 11" />
          <path d="M4 17.5L6.5 20" />
        </svg>
      );
    }
    if (icon === 'rope') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-sky-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <ellipse cx="12" cy="8" rx="6" ry="2.5" />
          <path d="M6 8v8c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V8" />
          <path d="M6 12c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5" />
        </svg>
      );
    }
    if (icon === 'magnet') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-rose-400" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 7v6a6 6 0 0 0 12 0V7" stroke="currentColor" />
          <path d="M5 7h3M16 7h3" stroke="#e2e8f0" />
        </svg>
      );
    }
    if (icon === 'stick') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <line x1="4" y1="20" x2="20" y2="4" />
          <line x1="4" y1="20" x2="8" y2="16" stroke="#ff6b00" strokeWidth="3.2" />
        </svg>
      );
    }
    if (icon === 'magnet-line') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="3" x2="12" y2="11" stroke="#7dd3fc" />
          <path d="M8 15a4 4 0 0 1 8 0v3" stroke="#ff3b5c" />
          <path d="M8 15v3" stroke="#ff3b5c" />
          <path d="M7.5 18.5h1.2M15.3 18.5h1.2" stroke="#e2e8f0" />
        </svg>
      );
    }
    if (icon === 'rod-line') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" strokeWidth="2" strokeLinecap="round">
          <line x1="4" y1="19" x2="17" y2="6" stroke="#00f0ff" />
          <line x1="17" y1="6" x2="17" y2="18" stroke="#7dd3fc" strokeWidth="1.5" />
          <line x1="4" y1="19" x2="7.5" y2="15.5" stroke="#ff6b00" strokeWidth="3" />
        </svg>
      );
    }
    if (icon === 'magnet-rod') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" strokeWidth="2" strokeLinecap="round">
          <line x1="3.5" y1="19.5" x2="17.5" y2="5.5" stroke="#00f0ff" />
          <line x1="3.5" y1="19.5" x2="7" y2="16" stroke="#ff6b00" strokeWidth="3" />
          <line x1="17.5" y1="5.5" x2="17.5" y2="14" stroke="#7dd3fc" strokeWidth="1.5" />
          <path d="M14.5 18a3 3 0 0 1 6 0" stroke="#ff3b5c" />
          <path d="M14.5 18v1.8M20.5 18v1.8" stroke="#e2e8f0" />
        </svg>
      );
    }
    if (icon === 'capsule') {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <rect x="6" y="4" width="12" height="16" rx="4" fill="#082032" />
          <line x1="9" y1="10" x2="15" y2="10" stroke="#39ff14" />
          <line x1="9" y1="14" x2="15" y2="14" stroke="#00f0ff" />
        </svg>
      );
    }
    return <KeyRound className="w-4 h-4 text-emerald-300" />;
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Top Scene Utility Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-cyan-500/25 bg-[#050a16]/90">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono-code text-cyan-300">
            <span className="font-orbitron font-bold text-white tracking-wider">
              {LOCATION_META[currentLocation].headerTitle}
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-cyan-400/80 hidden sm:inline">
              {currentLocation === 'downtown'
                ? `Pos: (${Math.round(playerPos.x)}, ${Math.round(playerPos.y)}) · ${
                    isWalking ? 'LÄUFT' : taxiState === 'boarding' ? 'EINSTEIGEN' : 'BEREIT'
                  } · Stand: ${bodyFacing.toUpperCase()} · Blick: ${gazeFacing.toUpperCase()}`
                : currentLocation === 'hafen'
                ? `Pier Pos: (${Math.round(harborPlayerPos.x)}, ${Math.round(harborPlayerPos.y)}) · ${
                    isWalking ? 'LÄUFT' : 'BEREIT'
                  }`
                : currentLocation === 'cafe'
                ? `Café Pos: (${Math.round(cafePlayerPos.x)}, ${Math.round(cafePlayerPos.y)}) · ${
                    isWalking ? 'LÄUFT' : 'BEREIT'
                  }`
                : currentLocation === 'gasse'
                ? `Gasse Pos: (${Math.round(gassePlayerPos.x)}, ${Math.round(gassePlayerPos.y)}) · ${
                    isWalking ? 'LÄUFT' : 'BEREIT'
                  }`
                : currentLocation === 'lobby'
                ? `Lobby Pos: (${Math.round(lobbyPlayerPos.x)}, ${Math.round(lobbyPlayerPos.y)}) · ${
                    isWalking ? 'LÄUFT' : 'BEREIT'
                  }`
                : currentLocation === 'elevator'
                ? `Aufzug Etage ${elevatorFloor} · Pos: (${Math.round(elevatorPlayerPos.x)}, ${Math.round(
                    elevatorPlayerPos.y
                  )}) · ${isElevatorMoving ? 'FÄHRT' : isWalking ? 'LÄUFT' : 'BEREIT'}`
                : currentLocation === 'parkhaus'
                ? `Parkhaus Pos: (${Math.round(parkhausPlayerPos.x)}, ${Math.round(parkhausPlayerPos.y)}) · ${
                    isWalking ? 'LÄUFT' : 'BEREIT'
                  }`
                : currentLocation === 'parkhaus-interior'
                ? `Parkdeck UG1 · Pos: (${Math.round(parkhausInteriorPlayerPos.x)}, ${Math.round(
                    parkhausInteriorPlayerPos.y
                  )}) · ${isWalking ? 'LÄUFT' : 'BEREIT'}`
                : currentLocation === 'apartment'
                ? `Apartment 3B · Pos: (${Math.round(apartmentPlayerPos.x)}, ${Math.round(
                    apartmentPlayerPos.y
                  )}) · ${isWalking ? 'LÄUFT' : 'BEREIT'}`
                : LOCATION_META[currentLocation].subtitle}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quest Progress Indicators */}
          <div className="hidden md:flex items-center gap-3 mr-2 text-xs font-mono-code">
            <span className={isBarrierOpen ? 'text-emerald-400 flex items-center gap-1' : 'text-slate-400'}>
              {isBarrierOpen && <CheckCircle2 className="w-3.5 h-3.5" />}
              Schranke {isBarrierOpen ? 'Offen' : 'Zu'}
            </span>
            <span className="text-slate-600">·</span>
            <span className={isCafeDoorOpen ? 'text-emerald-400 flex items-center gap-1' : 'text-slate-400'}>
              {isCafeDoorOpen && <CheckCircle2 className="w-3.5 h-3.5" />}
              Café-Tür {isCafeDoorOpen ? 'Offen' : 'Geschlossen'}
            </span>
          </div>

          {/* Schnell-Szenenauswahl */}
          <div className="relative z-30">
            <button
              type="button"
              onClick={() => {
                tronSounds.playTick();
                setIsScenePickerOpen((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                isScenePickerOpen
                  ? 'border-cyan-400 bg-cyan-950/90 text-white shadow-[0_0_12px_rgba(0,242,255,0.28)]'
                  : 'border-cyan-500/45 bg-black/60 text-cyan-200 hover:border-cyan-400 hover:bg-cyan-950/50'
              }`}
              title="Direkt zu einer Szene springen"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                {QUICK_JUMP_SCENES.find((s) => s.id === currentLocation)?.shortLabel ?? 'Szene'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-cyan-400/80 transition-transform ${
                  isScenePickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isScenePickerOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsScenePickerOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-60 rounded-xl border border-cyan-400/60 bg-[#050a16]/98 backdrop-blur-md shadow-[0_0_28px_rgba(0,242,255,0.28)] p-1.5 z-50">
                  <div className="px-2.5 py-1 text-[10px] font-orbitron tracking-wider text-cyan-400/80 border-b border-cyan-500/20 mb-1">
                    SZENEN-AUSWAHL
                  </div>
                  <div className="flex flex-col gap-0.5 max-h-72 overflow-y-auto">
                    {QUICK_JUMP_SCENES.map((scene) => {
                      const isActive = currentLocation === scene.id;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => handleQuickJumpScene(scene.id)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono-code transition-colors flex items-center justify-between cursor-pointer ${
                            isActive
                              ? 'bg-cyan-500/20 text-white border border-cyan-400/60 font-semibold'
                              : 'text-slate-300 hover:bg-cyan-950/70 hover:text-cyan-100 border border-transparent'
                          }`}
                        >
                          <span>{scene.label}</span>
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f3ff]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => {
              tronSounds.playTick();
              setIsMusicEnabled((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
              isMusicEnabled
                ? 'border-fuchsia-400/70 bg-fuchsia-950/60 text-fuchsia-200'
                : 'border-cyan-900/70 bg-black/50 text-slate-400 hover:border-cyan-500/50'
            }`}
            title={
              isMusicEnabled
                ? isMusicPlaying
                  ? 'Hintergrundmusik (Für Elise – Noir Edition) ausschalten'
                  : 'Musik startet automatisch beim ersten Klick im Spiel'
                : 'Hintergrundmusik einschalten'
            }
          >
            {isMusicEnabled ? (
              <Music className={`w-3.5 h-3.5 ${isMusicPlaying ? 'animate-pulse' : ''}`} />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{isMusicEnabled ? 'Musik' : 'Stumm'}</span>
          </button>

          <button
            onClick={() => {
              tronSounds.playTick();
              setIsRaining((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
              isRaining
                ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200'
                : 'border-cyan-900/70 bg-black/50 text-slate-300 hover:border-cyan-500/50'
            }`}
            title="Regen manuell ein-/ausschalten (wechselt auch automatisch)"
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>Regen</span>
          </button>

          <button
            onClick={() => {
              tronSounds.playTick();
              setShowHotspots((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
              showHotspots
                ? 'border-cyan-400 bg-cyan-950/80 text-cyan-200'
                : 'border-cyan-900/70 bg-black/50 text-slate-300 hover:border-cyan-500/50'
            }`}
            title="Interaktive Objekte hervorheben"
          >
            <Radar className="w-3.5 h-3.5" />
            <span>Hotspots</span>
          </button>

          <button
            onClick={handleResetScene}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-slate-800 bg-black/50 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Adventure Viewport (1000:850 aspect ratio, fits cleanly on desktop) */}
      <div className="w-full flex justify-center">
        <div
          ref={stageRef}
          onClick={handleStageClick}
          className={`relative w-full max-w-[820px] aspect-[1000/850] rounded-2xl border border-cyan-500/40 bg-[#05070f] overflow-hidden shadow-[0_0_40px_rgba(0,242,255,0.12)] ${
            currentLocation === 'downtown' ? 'cursor-crosshair' : 'cursor-default'
          }`}
        >
          {currentLocation === 'downtown' ? (
            <>
              {/* Layer 1: Isometric TRON / Cyberpunk Street Scene */}
              <NeonStreetScene
                isBarrierOpen={isBarrierOpen}
                isCafeDoorOpen={isCafeDoorOpen}
                isApartmentDoorOpen={isApartmentDoorOpen}
                isManholeOpen={isManholeOpen}
                hasLampCable={hasLampCable}
                isStreetlampOn={isStreetlampOn}
                isDrugsGlitchActive={isDrugsGlitchActive}
                showHotspots={showHotspots}
                renderCafeInScene={!showCafeInForeground}
                hoveredHotspot={hoveredHotspot}
                onHotspotHover={setHoveredHotspot}
                onHotspotClick={handleHotspotClick}
                onHotspotContextMenu={handleHotspotContextMenu}
                walkTarget={walkTarget}
              />

              {/* Layer 1.5 / 2.5: Cyber-Taxi Overlay (dynamic 2.5D depth against protagonist & Cafe) */}
              {taxiState !== 'idle' && (
                <CyberTaxiOverlay
                  tx={taxiPos.tx}
                  ty={taxiPos.ty}
                  zIndexClass={taxiState === 'departing' || isBehindTaxi ? 'z-[15]' : 'z-[5]'}
                  isHovered={isTaxiHovered}
                  isArriving={taxiState === 'arriving' || taxiState === 'boarding'}
                  isDeparting={taxiState === 'departing'}
                  onHover={setIsTaxiHovered}
                  onClick={handleTaxiClick}
                  onContextMenu={handleTaxiContextMenu}
                />
              )}

              {/* Layer 2a: Wandering NPC Woman in Downtown */}
              <div
                className={`absolute pointer-events-auto ${
                  npcPos.y < playerPos.y ? 'z-[9]' : 'z-[11]'
                }`}
                style={{
                  left: `${(npcPos.x / 1000) * 100}%`,
                  top: `${(npcPos.y / 850) * 100}%`,
                  width: `${(56 / 1000) * 100}%`,
                  height: `${(112 / 850) * 100}%`,
                  transform: `translate(-51.25%, -94.06%) scale(${npcDepthScale})`,
                  transformOrigin: '51.25% 94.06%',
                }}
              >
                <NpcWoman
                  id="downtown-npc-woman"
                  isWalking={isNpcWalking}
                  facing={npcFacing}
                  isHovered={isNpcHovered}
                  onMouseEnter={() => setIsNpcHovered(true)}
                  onMouseLeave={() => setIsNpcHovered(false)}
                  onClick={handleNpcClick}
                  onContextMenu={handleNpcContextMenu}
                />
              </div>

              {/* Layer 2b: Protagonist (#protagonist) - smoothly steps into taxi when boarding */}
              {!isInTaxi && (
                <div
                  className="absolute pointer-events-none z-10"
                  style={{
                    left: `${(playerPos.x / 1000) * 100}%`,
                    top: `${(playerPos.y / 850) * 100}%`,
                    width: `${(56 / 1000) * 100}%`,
                    height: `${(112 / 850) * 100}%`,
                    opacity: isBoardingAnim ? 0 : 1,
                    transform: isBoardingAnim
                      ? `translate(-85%, -115%) scale(${depthScale * 0.58})`
                      : `translate(-51.25%, -94.06%) scale(${depthScale})`,
                    transformOrigin: '51.25% 94.06%',
                    transition: isBoardingAnim
                      ? 'transform 460ms ease-in, opacity 440ms ease-in'
                      : undefined,
                  }}
                >
                  <Protagonist ref={playerRef} id="protagonist" />
                </div>
              )}

              {/* Layer 2c: Autonomous Delivery Robot patrolling lower street */}
              {robotVisual.active && (
                <DeliveryRobotOverlay
                  x={robotVisual.x}
                  y={robotVisual.y}
                  direction={robotVisual.direction}
                  scale={0.195 + Math.max(0, Math.min(1, (robotVisual.y - 742) / 76)) * 0.025}
                  zIndexClass={robotVisual.y < playerPos.y ? 'z-[9]' : 'z-[12]'}
                  isHovered={isRobotHovered}
                  onHover={setIsRobotHovered}
                  onClick={handleRobotClick}
                  onContextMenu={handleRobotContextMenu}
                />
              )}

              {/* Layer 3: 2.5D Occlusion Layer for Foreground Cafe & Streetlamp */}
              {showCafeInForeground && (
                <CafeForegroundOverlay
                  isCafeDoorOpen={isCafeDoorOpen}
                  isDrugsGlitchActive={isDrugsGlitchActive}
                  isHovered={hoveredHotspot === 'cafe-door'}
                  showHotspots={showHotspots}
                />
              )}

              {isBehindFrontLamp && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1000 850"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                >
                  <g
                    fill="none"
                    stroke={isStreetlampOn ? '#8cffff' : '#2b5e73'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M622 538 L622 421 Q622 408 635 408 L646 408" />
                  </g>
                  <rect
                    x="619"
                    y="526"
                    width="6"
                    height="9"
                    rx="1"
                    fill={hasLampCable ? '#030812' : '#0b2236'}
                    stroke={hasLampCable ? '#1e4a5f' : '#00f2ff'}
                    strokeWidth="1"
                  />
                  <rect
                    x="617"
                    y="506"
                    width="10"
                    height="16"
                    rx="1.5"
                    fill={isStreetlampOn ? '#ffbb00' : '#9c6b00'}
                    stroke="#00f2ff"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="619"
                    y={isStreetlampOn ? 508 : 515}
                    width="6"
                    height="5"
                    rx="0.8"
                    fill={isStreetlampOn ? '#fff7b2' : '#ffcf4d'}
                    opacity={isStreetlampOn ? 0.95 : 0.75}
                  />
                  <g
                    fill={isStreetlampOn ? '#cfffff' : '#0b1424'}
                    stroke={isStreetlampOn ? '#00f2ff' : '#2b5e73'}
                    strokeWidth="2.5"
                  >
                    <path d="M635 403 L652 403 L656 409 L632 409 Z" />
                  </g>
                </svg>
              )}

              {/* Layer 4: Intermittent Blade Runner Neon Rain */}
              <RainOverlay isRaining={isRaining} variant="downtown" />

              {/* Hover Tooltip inside stage */}
              {(hoveredHotspotDef || isTaxiHovered || isNpcHovered || isRobotHovered || selectedItemId) && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,242,255,0.3)] whitespace-nowrap">
                  {selectedItemId && (hoveredHotspotDef || isTaxiHovered || isNpcHovered || isRobotHovered)
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${
                        isTaxiHovered
                          ? 'Cyber-Hover-Taxi'
                          : isNpcHovered
                          ? 'Passantin'
                          : isRobotHovered
                          ? 'Lieferroboter 743'
                          : hoveredHotspotDef!.label
                      }`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : isTaxiHovered
                    ? `${activeVerb === 'use' ? 'Einsteigen' : getVerbPrefix(activeVerb)}: Cyber-Hover-Taxi`
                    : isNpcHovered
                    ? `${getVerbPrefix(activeVerb)}: Passantin`
                    : isRobotHovered
                    ? `${getVerbPrefix(activeVerb)}: Lieferroboter 743`
                    : hoveredHotspotDef?.id === 'streetlamp-switch' && activeVerb === 'use'
                    ? isStreetlampOn
                      ? 'Ausschalten: Straßenlaterne'
                      : 'Einschalten: Straßenlaterne'
                    : hoveredHotspotDef?.id === 'cafe-door' && activeVerb === 'use'
                    ? isCafeDoorOpen
                      ? 'Betreten: Cyber-Café'
                      : 'Tür öffnen: Cyber-Café'
                    : hoveredHotspotDef?.id === 'kai-apartment-door' && activeVerb === 'use'
                    ? isApartmentDoorOpen
                      ? 'Betreten: ROOMS Lobby'
                      : 'Tür öffnen: Haustür (ROOMS)'
                    : hoveredHotspotDef?.id === 'alley-entrance' && activeVerb === 'use'
                    ? 'Betreten: Seitengasse (Sektor 7)'
                    : hoveredHotspotDef?.id === 'parking-barrier' && activeVerb === 'use'
                    ? 'Betreten: Parkhaus-Einfahrt'
                    : hoveredHotspotDef?.id === 'shop-note' && activeVerb === 'use'
                    ? `Lesen: ${hoveredHotspotDef.label}`
                    : hoveredHotspotDef
                    ? `${getVerbPrefix(activeVerb)}: ${hoveredHotspotDef.label}`
                    : ''}
                </div>
              )}

              {/* City Map Overlay (via Ansehen am Taxistand oder nach Einsteigen ins Taxi) */}
              {isCityMapOpen && (
                <CityMapModal
                  mode={cityMapMode}
                  onSelectDistrict={(districtId: CityDistrictId, districtName: string) => {
                    if (cityMapMode === 'taxi') {
                      if (districtId === currentLocation) {
                        setDialogSpeaker('TAXIFAHRER // BORDCOMPUTER');
                        setDialogText('Wir stehen bereits mitten in Downtown (Sektor 7), Choom!');
                      } else {
                        startTaxiDeparture(districtId);
                      }
                    } else {
                      setDialogSpeaker('KAI // STADTKARTE');
                      setDialogText(`Sektor-Info: ${districtName}`);
                    }
                  }}
                  onClose={() => {
                    setIsCityMapOpen(false);
                    if (cityMapMode === 'taxi') {
                      setDialogSpeaker('KAI // PROTAGONIST');
                      setDialogText('Du bleibst vorerst noch in Downtown (Sektor 7).');
                    }
                  }}
                />
              )}
            </>
          ) : currentLocation === 'hafen' ? (
            <div
              ref={harborViewportRef}
              onClickCapture={(e) => {
                if (suppressHarborClickRef.current) {
                  e.stopPropagation();
                  e.preventDefault();
                  suppressHarborClickRef.current = false;
                }
              }}
              onClick={handleHarborStageClick}
              onPointerDown={handleHarborPointerDown}
              onPointerMove={handleHarborPointerMove}
              onPointerUp={handleHarborPointerEnd}
              onPointerCancel={handleHarborPointerEnd}
              className={`relative w-full h-full bg-[#010408] flex items-center justify-center overflow-hidden ${
                harborZoom > 1
                  ? isHarborDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-crosshair'
              }`}
            >
              <div
                ref={harborStageRef}
                className="relative w-full aspect-[1200/675] origin-center will-change-transform"
                style={{
                  transform: `translate(${harborPan.x}px, ${harborPan.y}px) scale(${harborZoom})`,
                }}
              >
                <HarborScene
                  showHotspots={showHotspots}
                  hoveredHotspot={hoveredHarborHotspot}
                  hasHarborPole={hasHarborPole}
                  hasHarborRope={hasHarborRope}
                  hasHarborMagnet={hasHarborMagnet}
                  onHotspotHover={setHoveredHarborHotspot}
                  onHotspotClick={handleHarborHotspotClick}
                  onHotspotContextMenu={handleHarborHotspotContextMenu}
                  walkTarget={harborWalkTarget}
                />
                {/* Walkable Protagonist on the Harbor Pier */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(harborPlayerPos.x / 1200) * 100}%`,
                    top: `${(harborPlayerPos.y / 675) * 100}%`,
                    width: `${(20 / 1200) * 100}%`,
                    height: `${(40 / 675) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${harborDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist
                    ref={playerRef}
                    id="harbor-protagonist"
                    fishingPhase={harborFishingState.phase}
                    fishingTool={harborFishingState.tool}
                  />
                </div>
                <HarborRailingForegroundOverlay />
                <HarborFishingLineOverlay
                  fishingPhase={harborFishingState.phase}
                  anchorPos={harborFishingState.anchorPos}
                  waterPos={harborFishingState.waterPos}
                  catchKind={harborFishingState.catchKind}
                />
              </div>
              <RainOverlay isRaining={isRaining} variant="hafen" />
              {(hoveredHarborHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredHarborHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredHarborHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : `${getVerbPrefix(activeVerb)}: ${hoveredHarborHotspotDef!.label}`}
                </div>
              )}
              {/* Bottom-right Zoom & Pan HUD Controls */}
              {!isFoodtruckOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute bottom-3 right-3 z-30 flex items-center gap-1 p-1 rounded-lg border border-cyan-400/50 bg-[#030812]/90 backdrop-blur-sm shadow-[0_0_16px_rgba(0,240,255,0.22)]"
                >
                  <button
                    type="button"
                    title="Herauszoomen"
                    aria-label="Herauszoomen"
                    disabled={harborZoom <= 1}
                    onClick={() => {
                      tronSounds.playTick(440);
                      applyHarborZoom(harborZoom - 0.4);
                    }}
                    className="p-1.5 rounded bg-[#07111f] border border-cyan-500/30 text-cyan-200 hover:text-white hover:border-cyan-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 min-w-[48px] text-center text-[11px] font-mono-code font-semibold text-cyan-100 select-none">
                    {Math.round(harborZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    title="Reinzoomen"
                    aria-label="Reinzoomen"
                    disabled={harborZoom >= 4}
                    onClick={() => {
                      tronSounds.playTick(680);
                      applyHarborZoom(harborZoom + 0.4);
                    }}
                    className="p-1.5 rounded bg-[#07111f] border border-cyan-500/30 text-cyan-200 hover:text-white hover:border-cyan-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {harborZoom > 1 && (
                    <button
                      type="button"
                      title="Ansicht zurücksetzen (100%)"
                      aria-label="Ansicht zurücksetzen"
                      onClick={() => {
                        tronSounds.playTick(520);
                        resetHarborZoom();
                      }}
                      className="ml-0.5 px-2 py-1 rounded bg-[#0b192d] border border-orange-400/60 text-orange-200 hover:text-white hover:border-white text-[10px] font-orbitron font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>1:1</span>
                    </button>
                  )}
                </div>
              )}
              {/* Top-left Sector Badge & Return Taxi Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#030812]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">HAFEN</span>
                  <span className="text-orange-400">Container-Terminal · Sektor NW</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReturnToDowntown();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-orange-400/70 bg-[#140b05]/90 hover:bg-orange-950/90 hover:border-white text-orange-200 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(255,106,0,0.3)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Per Taxi nach Downtown</span>
                </button>
              </div>

              {/* Ego-Perspective Foodtruck Counter Scene */}
              {isFoodtruckOpen && (
                <FoodtruckCounterModal
                  onOrderComplete={(itemName, chefMessage) => {
                    setDialogSpeaker(`CYBER FOOD // ${itemName}`);
                    setDialogText(chefMessage);
                  }}
                  onClose={() => {
                    setIsFoodtruckOpen(false);
                    setDialogSpeaker('KAI // HAFEN');
                    setDialogText('Du trittst wieder zurück auf den Container-Pier.');
                  }}
                />
              )}
            </div>
          ) : currentLocation === 'cafe' ? (
            <div
              onClick={handleCafeStageClick}
              className="relative w-full h-full bg-[#06090f] flex items-center justify-center cursor-crosshair"
            >
              <div ref={cafeStageRef} className="relative h-full aspect-square max-w-full">
                <CafeScene
                  isRaining={isRaining}
                  isCoffeeBrewed={isCoffeeBrewed}
                  isPendulumBoosted={isPendulumBoosted}
                  isCafeDrugsMode={isCafeDrugsMode}
                  hasReadContactPad={hasReadContactPad}
                  showHotspots={showHotspots}
                  hoveredHotspot={hoveredCafeHotspot}
                  onHotspotHover={setHoveredCafeHotspot}
                  onHotspotClick={handleCafeHotspotClick}
                  onHotspotContextMenu={handleCafeHotspotContextMenu}
                  walkTarget={cafeWalkTarget}
                />
                {/* Walkable Protagonist inside Cyber-Café */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(cafePlayerPos.x / 800) * 100}%`,
                    top: `${(cafePlayerPos.y / 800) * 100}%`,
                    width: `${(116 / 800) * 100}%`,
                    height: `${(232 / 800) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${cafeDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="cafe-protagonist" />
                </div>
              </div>

              {(hoveredCafeHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredCafeHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredCafeHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : `${getVerbPrefix(activeVerb)}: ${hoveredCafeHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Cafe Badge & Exit Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">CYBER-CAFÉ</span>
                  <span className="text-pink-400">Neon-Lounge · Sektor 7</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitCafe();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-[#050d1c]/90 hover:bg-cyan-950/90 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(0,242,255,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zurück nach Downtown</span>
                </button>
              </div>
            </div>
          ) : currentLocation === 'gasse' ? (
            <div
              onClick={handleGasseStageClick}
              className="relative w-full h-full bg-[#02050c] flex items-center justify-center cursor-crosshair"
            >
              <div ref={gasseStageRef} className="relative w-full aspect-[1000/562]">
                <GasseScene
                  isRaining={isRaining}
                  showHotspots={showHotspots}
                  renderKartonInScene={gassePlayerPos.y >= 524}
                  hoveredHotspot={hoveredGasseHotspot}
                  onHotspotHover={setHoveredGasseHotspot}
                  onHotspotClick={handleGasseHotspotClick}
                  onHotspotContextMenu={handleGasseHotspotContextMenu}
                  walkTarget={gasseWalkTarget}
                />
                {/* Walkable Protagonist inside Seitengasse */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(gassePlayerPos.x / 1000) * 100}%`,
                    top: `${(gassePlayerPos.y / 562) * 100}%`,
                    width: `${(96 / 1000) * 100}%`,
                    height: `${(192 / 562) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${gasseDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="gasse-protagonist" />
                </div>
                {gassePlayerPos.y < 524 && (
                  <div className="absolute inset-0 z-[25] pointer-events-none">
                    <GasseKartonForegroundOverlay
                      showHotspots={showHotspots}
                      hoveredHotspot={hoveredGasseHotspot}
                      onHotspotHover={setHoveredGasseHotspot}
                      onHotspotClick={handleGasseHotspotClick}
                      onHotspotContextMenu={handleGasseHotspotContextMenu}
                    />
                  </div>
                )}
              </div>

              {(hoveredGasseHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredGasseHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredGasseHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : hoveredGasseHotspotDef?.id === 'gasse-exit' && activeVerb === 'use'
                    ? 'Verlassen: Zurück nach Downtown'
                    : `${getVerbPrefix(activeVerb)}: ${hoveredGasseHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Gasse Badge & Exit Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">SEITENGASSE</span>
                  <span className="text-pink-400">Hinterhof · Sektor 7</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitGasse();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-[#050d1c]/90 hover:bg-cyan-950/90 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(0,242,255,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zurück nach Downtown</span>
                </button>
              </div>
            </div>
          ) : currentLocation === 'lobby' ? (
            <div
              onClick={handleLobbyStageClick}
              className="relative w-full h-full bg-[#0d1314] flex items-center justify-center cursor-crosshair"
            >
              <div ref={lobbyStageRef} className="relative w-full aspect-[1200/675]">
                <LobbyScene
                  isElevatorOpen={isElevatorOpen}
                  hasCheckedMailbox={hasCheckedMailbox}
                  cameraMode={lobbyCameraMode}
                  showHotspots={showHotspots}
                  hoveredHotspot={hoveredLobbyHotspot}
                  onHotspotHover={setHoveredLobbyHotspot}
                  onHotspotClick={handleLobbyHotspotClick}
                  onHotspotContextMenu={handleLobbyHotspotContextMenu}
                  walkTarget={lobbyWalkTarget}
                />
                {/* Walkable Protagonist inside ROOMS Apartment Lobby */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(lobbyPlayerPos.x / 1200) * 100}%`,
                    top: `${(lobbyPlayerPos.y / 675) * 100}%`,
                    width: `${(116 / 1200) * 100}%`,
                    height: `${(232 / 675) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${lobbyDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="lobby-protagonist" />
                </div>
              </div>

              {(hoveredLobbyHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredLobbyHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredLobbyHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : hoveredLobbyHotspotDef?.id === 'lobby-exit' && activeVerb === 'use'
                    ? 'Verlassen: Zurück nach Downtown'
                    : hoveredLobbyHotspotDef?.id === 'lobby-camera' && activeVerb === 'use'
                    ? lobbyCameraMode === 'auto'
                      ? 'Nach links drehen: Überwachungskamera'
                      : lobbyCameraMode === 'left'
                      ? 'Nach rechts drehen: Überwachungskamera'
                      : 'Auto-Schwenk aktivieren: Überwachungskamera'
                    : hoveredLobbyHotspotDef?.id === 'lobby-elevator' && activeVerb === 'use'
                    ? isElevatorOpen
                      ? 'Einsteigen: Aufzugkabine betreten'
                      : 'Aufzug rufen: Aufzug (Etagen G / 2 / 3)'
                    : `${getVerbPrefix(activeVerb)}: ${hoveredLobbyHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Lobby Badge & Exit Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">ROOMS LOBBY</span>
                  <span className="text-pink-400">Wohnblock · Erdgeschoss</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitLobby();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-[#050d1c]/90 hover:bg-cyan-950/90 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(0,242,255,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zurück nach Downtown</span>
                </button>
              </div>
            </div>
          ) : currentLocation === 'elevator' ? (
            <div
              onClick={handleElevatorStageClick}
              className="relative w-full h-full bg-[#070B14] flex items-center justify-center cursor-crosshair"
            >
              <div ref={elevatorStageRef} className="relative h-full aspect-[800/600] max-w-full">
                <ElevatorScene
                  currentFloor={elevatorFloor}
                  targetFloor={elevatorTargetFloor}
                  isDoorOpen={isElevatorCabinDoorOpen}
                  isMoving={isElevatorMoving}
                  isIntercomActive={isElevatorIntercomActive}
                  showHotspots={showHotspots}
                  hoveredHotspot={hoveredElevatorHotspot}
                  hoveredPanelControl={hoveredElevatorPanelControl}
                  onHotspotHover={setHoveredElevatorHotspot}
                  onHotspotClick={handleElevatorHotspotClick}
                  onHotspotContextMenu={handleElevatorHotspotContextMenu}
                  onPanelControlHover={setHoveredElevatorPanelControl}
                  onPanelControlClick={handleElevatorPanelControlClick}
                  walkTarget={elevatorWalkTarget}
                />
                {/* Walkable Protagonist inside ROOMS Apartment Elevator */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(elevatorPlayerPos.x / 800) * 100}%`,
                    top: `${(elevatorPlayerPos.y / 600) * 100}%`,
                    width: `${(106 / 800) * 100}%`,
                    height: `${(212 / 600) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${elevatorDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="elevator-protagonist" />
                </div>
              </div>

              {(hoveredElevatorHotspotDef || hoveredElevatorPanelControl || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredElevatorHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredElevatorHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : hoveredElevatorPanelControl &&
                      activeVerb !== 'look' &&
                      activeVerb !== 'talk' &&
                      activeVerb !== 'take'
                    ? hoveredElevatorPanelControl === 'O/C'
                      ? isElevatorCabinDoorOpen
                        ? 'Tür schließen (O/C)'
                        : 'Tür öffnen (O/C)'
                      : hoveredElevatorPanelControl === 'BUTTON'
                      ? 'Drücken: Sprechanlage / Rufknopf'
                      : `Fahren zu Etage ${hoveredElevatorPanelControl}`
                    : hoveredElevatorHotspotDef?.id === 'elevator-door' && activeVerb === 'use'
                    ? isElevatorCabinDoorOpen && elevatorFloor === 'G'
                      ? 'Aussteigen: Zurück in die ROOMS Lobby'
                      : isElevatorCabinDoorOpen && elevatorFloor === '3'
                      ? 'Aussteigen: Kais Apartment (3B) betreten'
                      : isElevatorCabinDoorOpen
                      ? `Hinaussehen: Etage ${elevatorFloor}`
                      : 'Aufzugtür öffnen'
                    : `${getVerbPrefix(activeVerb)}: ${hoveredElevatorHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Elevator Badge & Return to Lobby Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">ROOMS AUFZUG</span>
                  <span className="text-orange-400">
                    {isElevatorMoving && elevatorTargetFloor
                      ? `Fährt: ${elevatorFloor} → ${elevatorTargetFloor}`
                      : `Etage ${elevatorFloor} · ${
                          elevatorFloor === 'G'
                            ? 'Lobby'
                            : elevatorFloor === '2'
                            ? '2. Stock'
                            : '3. Stock (Wohnkapseln)'
                        }`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitElevator();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-[#050d1c]/90 hover:bg-cyan-950/90 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(0,242,255,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zurück in die Lobby</span>
                </button>
              </div>
            </div>
          ) : currentLocation === 'parkhaus' ? (
            <div
              onClick={handleParkhausStageClick}
              className="relative w-full h-full bg-[#06080d] flex items-center justify-center cursor-crosshair"
            >
              <div ref={parkhausStageRef} className="relative h-full aspect-[810/1080] max-w-full">
                <ParkhausScene
                  isBarrierOpen={isBarrierOpen}
                  showHotspots={showHotspots}
                  hoveredHotspot={hoveredParkhausHotspot}
                  onHotspotHover={setHoveredParkhausHotspot}
                  onHotspotClick={handleParkhausHotspotClick}
                  onHotspotContextMenu={handleParkhausHotspotContextMenu}
                  walkTarget={parkhausWalkTarget}
                />
                {/* Walkable Protagonist inside Parkhaus-Einfahrt (viewBox 45 60 810 1080) */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${((parkhausPlayerPos.x - 45) / 810) * 100}%`,
                    top: `${((parkhausPlayerPos.y - 60) / 1080) * 100}%`,
                    width: `${(105 / 810) * 100}%`,
                    height: `${(210 / 1080) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${parkhausDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="parkhaus-protagonist" />
                </div>
              </div>

              {(hoveredParkhausHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredParkhausHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredParkhausHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : hoveredParkhausHotspotDef?.id === 'parkhaus-exit' && activeVerb === 'use'
                    ? 'Verlassen: Zurück nach Downtown'
                    : hoveredParkhausHotspotDef?.id === 'parkhaus-barrier' && !isBarrierOpen && activeVerb === 'use'
                    ? 'Öffnen: Parkhaus-Schranke & Scanner'
                    : hoveredParkhausHotspotDef?.id === 'parkhaus-tunnel' && isBarrierOpen && (activeVerb === 'use' || activeVerb === 'walk')
                    ? 'Hineingehen: Parkhaus-Einfahrt (Tunnel)'
                    : `${getVerbPrefix(activeVerb)}: ${hoveredParkhausHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Parkhaus Badge & Exit Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">PARKHAUS</span>
                  <span className="text-pink-400">Einfahrt · Sektor 7</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitParkhaus();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-[#050d1c]/90 hover:bg-cyan-950/90 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(0,242,255,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zurück nach Downtown</span>
                </button>
              </div>
            </div>
          ) : currentLocation === 'parkhaus-interior' ? (
            <div
              onClick={handleParkhausInteriorStageClick}
              className="relative w-full h-full bg-[#05080c] flex items-center justify-center cursor-crosshair"
            >
              <div ref={parkhausInteriorStageRef} className="relative w-full aspect-[1376/768]">
                <ParkhausInteriorScene
                  showHotspots={showHotspots}
                  hoveredHotspot={hoveredParkhausInteriorHotspot}
                  isTerminalScanned={isParkdeckTerminalScanned}
                  onHotspotHover={setHoveredParkhausInteriorHotspot}
                  onHotspotClick={handleParkhausInteriorHotspotClick}
                  onHotspotContextMenu={handleParkhausInteriorHotspotContextMenu}
                  walkTarget={parkhausInteriorWalkTarget}
                />
                {/* Walkable Protagonist inside Parkhaus UG1 (1376x768 SVG space) */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(parkhausInteriorPlayerPos.x / 1376) * 100}%`,
                    top: `${(parkhausInteriorPlayerPos.y / 768) * 100}%`,
                    width: `${(110 / 1376) * 100}%`,
                    height: `${(220 / 768) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${parkhausInteriorDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="parkhaus-interior-protagonist" />
                </div>
              </div>

              {(hoveredParkhausInteriorHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredParkhausInteriorHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredParkhausInteriorHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : hoveredParkhausInteriorHotspotDef?.id === 'parkdeck-exit-barrier' &&
                      (activeVerb === 'use' || activeVerb === 'open' || activeVerb === 'walk')
                    ? 'Ausgang: Zurück zur Parkhaus-Einfahrt'
                    : `${getVerbPrefix(activeVerb)}: ${hoveredParkhausInteriorHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Parkdeck Badge & Exit Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">PARKDECK // UG1</span>
                  <span className="text-cyan-400">Bucht B3 · Sektor 7</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitParkhausInterior();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-[#050d1c]/90 hover:bg-cyan-950/90 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(0,242,255,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zurück zur Einfahrt</span>
                </button>
              </div>
            </div>
          ) : currentLocation === 'apartment' ? (
            <div
              onClick={handleApartmentStageClick}
              className="relative w-full h-full bg-[#090d14] flex items-center justify-center cursor-crosshair"
            >
              <div ref={apartmentStageRef} className="relative w-full aspect-[1200/800]">
                <ApartmentScene
                  isAmbientBoosted={isApartmentAmbientBoosted}
                  showHotspots={showHotspots}
                  renderFurnitureInScene={apartmentPlayerPos.y >= 686}
                  hoveredHotspot={hoveredApartmentHotspot}
                  onHotspotHover={setHoveredApartmentHotspot}
                  onHotspotClick={handleApartmentHotspotClick}
                  onHotspotContextMenu={handleApartmentHotspotContextMenu}
                  walkTarget={apartmentWalkTarget}
                />
                {/* Walkable Protagonist inside Kai's Apartment (1200x800 SVG space) */}
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${(apartmentPlayerPos.x / 1200) * 100}%`,
                    top: `${(apartmentPlayerPos.y / 800) * 100}%`,
                    width: `${(196 / 1200) * 100}%`,
                    height: `${(392 / 800) * 100}%`,
                    transform: `translate(-51.25%, -94.06%) scale(${apartmentDepthScale})`,
                    transformOrigin: '51.25% 94.06%',
                  }}
                >
                  <Protagonist ref={playerRef} id="apartment-protagonist" />
                </div>
                {apartmentPlayerPos.y < 686 && (
                  <div className="absolute inset-0 z-[25] pointer-events-none">
                    <ApartmentFurnitureForegroundOverlay
                      showHotspots={showHotspots}
                      hoveredHotspot={hoveredApartmentHotspot}
                      onHotspotHover={setHoveredApartmentHotspot}
                      onHotspotClick={handleApartmentHotspotClick}
                      onHotspotContextMenu={handleApartmentHotspotContextMenu}
                    />
                  </div>
                )}
              </div>

              {(hoveredApartmentHotspotDef || selectedItemId) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#040914]/95 border border-cyan-400/70 text-xs font-mono-code text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.3)] whitespace-nowrap">
                  {selectedItemId && hoveredApartmentHotspotDef
                    ? `Benutze ${INVENTORY_ITEMS[selectedItemId].name} mit ${hoveredApartmentHotspotDef.label}`
                    : selectedItemId
                    ? `Wähle Ziel für: ${INVENTORY_ITEMS[selectedItemId].name}`
                    : hoveredApartmentHotspotDef?.id === 'apt-exit' && activeVerb === 'use'
                    ? 'Verlassen: Zum Aufzug (Etage 3)'
                    : hoveredApartmentHotspotDef?.id === 'apt-holopanel' &&
                      (activeVerb === 'use' || activeVerb === 'open')
                    ? 'Anzeigen: Wand-Holo-Panel'
                    : `${getVerbPrefix(activeVerb)}: ${hoveredApartmentHotspotDef!.label}`}
                </div>
              )}

              {/* Top-left Apartment Badge & Exit to Elevator Button */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
                <div className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-[#040914]/85 backdrop-blur-sm text-xs font-mono-code text-cyan-200">
                  <span className="font-orbitron font-bold text-white mr-2">APARTMENT 3B</span>
                  <span className="text-emerald-400">Wohnblock ROOMS · 3. Etage</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitApartment();
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-400/70 bg-[#051412]/90 hover:bg-emerald-950/90 hover:border-white text-emerald-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shadow-[0_0_14px_rgba(57,255,156,0.28)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Zum Aufzug (Etage 3)</span>
                </button>
              </div>
            </div>
          ) : (
            /* Stylized TRON Arrival Card for Sectors without dedicated scene SVG yet */
            <div className="relative w-full h-full bg-[#030712] flex flex-col items-center justify-center p-6 text-center">
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(0,242,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,242,255,0.2) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />
              <div className="relative z-10 max-w-md rounded-2xl border border-cyan-400/40 bg-[#060d1d]/90 p-6 shadow-[0_0_30px_rgba(0,242,255,0.15)]">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl border border-cyan-400/60 bg-cyan-950/50 flex items-center justify-center">
                  <Navigation className="w-6 h-6 text-cyan-300" />
                </div>
                <div className="text-xs font-mono-code text-orange-400 tracking-widest mb-1">
                  SEKTOR ERREICHT
                </div>
                <h3 className="text-xl font-orbitron font-bold text-white tracking-wider mb-2">
                  {LOCATION_META[currentLocation].name}
                </h3>
                <p className="text-xs sm:text-sm font-mono-code text-slate-300 leading-relaxed mb-5">
                  {LOCATION_META[currentLocation].arrivalText}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReturnToDowntown();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-400/70 bg-cyan-950/80 hover:bg-cyan-900/80 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Per Taxi zurück nach Downtown</span>
                </button>
              </div>
            </div>
          )}

          {/* Dual-Portrait NPC Conversation Modal (außer Vorgeschichte) */}
          {activeConversation && (
            <ConversationModal
              conversation={activeConversation}
              onContinue={activeConversation.canContinue ? handleContinueConversation : undefined}
              onAction={activeConversation.actionLabel ? handleConversationAction : undefined}
              onClose={() => setActiveConversation(null)}
            />
          )}

          {/* Shop Window Note Close-up SVG Modal (also re-openable from inventory) */}
          {isShopNoteOpen && (
            <ShopNoteModal onClose={() => setIsShopNoteOpen(false)} />
          )}

          {/* Apartment Wall Holo-Panel Close-up (Weather, Date & Kai's Appointments) */}
          {isHoloPanelOpen && (
            <HoloPanelModal
              isRaining={isRaining}
              hasReadContactPad={hasReadContactPad}
              onClose={() => setIsHoloPanelOpen(false)}
            />
          )}

          {/* Cinematic Film Transition Curtain & Location Title Card */}
          {transitionState.phase !== 'none' && (
            <div
              className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#02050b] pointer-events-auto transition-opacity duration-500 ${
                transitionState.phase === 'fade-prepare' || transitionState.phase === 'fade-in'
                  ? 'opacity-0'
                  : 'opacity-100'
              }`}
            >
              <div className="flex flex-col items-center gap-2 px-6 text-center">
                <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mb-2" />
                <span className="text-[11px] font-mono-code tracking-[0.35em] text-orange-400 uppercase">
                  SEKTOR-TRANSIT
                </span>
                <h2 className="text-2xl sm:text-3xl font-orbitron font-bold text-white tracking-[0.2em] drop-shadow-[0_0_14px_rgba(0,242,255,0.6)]">
                  {transitionState.label}
                </h2>
                <p className="text-xs font-mono-code text-cyan-300/85 tracking-wider">
                  {transitionState.subtitle}
                </p>
                <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent mt-2" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Point & Click Adventure Console (LucasArts / Cyberpunk HUD) */}
      <div className="w-full max-w-[820px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Left: Dialog & Verb Bar (8 cols) */}
        <div className="md:col-span-8 rounded-xl border border-cyan-500/30 bg-[#040914]/95 p-3.5 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            {/* Mini Cyborg Portrait Crop */}
            <div className="w-12 h-12 rounded-lg border border-cyan-500/40 bg-[#070e1c] shrink-0 overflow-hidden flex items-center justify-center">
              <svg viewBox="118 38 72 98" className="w-full h-full">
                <path d="M 172 74 C 172 54, 134 54, 132 76 C 130 94, 132 112, 140 124 C 146 132, 158 132, 166 124 C 172 114, 174 94, 172 74 Z" fill="#8f7e75" />
                <path d="M 152 62 C 138 62, 133 68, 132 76 C 130 94, 132 112, 140 124 C 144 129, 150 131, 154 130 C 148 118, 146 102, 150 86 C 152 76, 154 68, 152 62 Z" fill="#b8a69c" />
                <path d="M 174 80 C 178 62, 170 46, 152 44 C 138 44, 130 52, 132 66 C 142 62, 158 62, 168 72 L 170 86 Z" fill="#14171f" />
                <path d="M 162 54 C 158 42, 142 40, 134 50 C 140 54, 152 56, 162 54 Z" fill="#29b854" />
                <path d="M 148 80 L 130 79 L 129 89 L 147 90 Z" fill="#12161f" />
                <circle cx="137" cy="84.5" r="3.2" fill="#39ff14" />
                <circle cx="136" cy="84" r="1.1" fill="#ffffff" />
              </svg>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-orbitron font-bold text-cyan-400 tracking-wider">
                  {dialogSpeaker}
                </span>
                <span className="text-[10px] font-mono-code text-slate-400 hidden sm:inline">
                  Boden = Laufen · Rechtsklick = Ansehen
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-100 font-mono-code leading-relaxed">
                {dialogText}
              </p>
            </div>
          </div>

          {/* Action Verbs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-cyan-900/50">
            <button
              type="button"
              onClick={() => {
                setActiveVerb('walk');
                setSelectedItemId(null);
                tronSounds.playTick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                activeVerb === 'walk' && !selectedItemId
                  ? 'border-sky-400 bg-sky-950/90 text-sky-100 font-bold'
                  : 'border-slate-800 bg-black/40 text-slate-400 hover:text-sky-200'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span>Gehen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveVerb('use');
                setSelectedItemId(null);
                tronSounds.playTick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                activeVerb === 'use' && !selectedItemId
                  ? 'border-cyan-400 bg-cyan-950/90 text-cyan-100 font-bold'
                  : 'border-slate-800 bg-black/40 text-slate-400 hover:text-cyan-200'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>Benutzen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveVerb('open');
                setSelectedItemId(null);
                tronSounds.playTick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                activeVerb === 'open' && !selectedItemId
                  ? 'border-violet-400 bg-violet-950/75 text-violet-100 font-bold'
                  : 'border-slate-800 bg-black/40 text-slate-400 hover:text-violet-200'
              }`}
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span>Öffnen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveVerb('look');
                setSelectedItemId(null);
                tronSounds.playTick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                activeVerb === 'look' && !selectedItemId
                  ? 'border-pink-500 bg-pink-950/50 text-pink-200 font-bold'
                  : 'border-slate-800 bg-black/40 text-slate-400 hover:text-pink-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ansehen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveVerb('talk');
                setSelectedItemId(null);
                tronSounds.playTick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                activeVerb === 'talk' && !selectedItemId
                  ? 'border-amber-400 bg-amber-950/60 text-amber-100 font-bold'
                  : 'border-slate-800 bg-black/40 text-slate-400 hover:text-amber-200'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Sprechen mit...</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveVerb('take');
                setSelectedItemId(null);
                tronSounds.playTick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                activeVerb === 'take' && !selectedItemId
                  ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100 font-bold'
                  : 'border-slate-800 bg-black/40 text-slate-400 hover:text-emerald-200'
              }`}
            >
              <Grab className="w-3.5 h-3.5" />
              <span>Nehmen</span>
            </button>
          </div>
        </div>

        {/* Right: Inventory Grid (4 cols, 8 slots, supports item-to-item crafting) */}
        <div className="md:col-span-4 rounded-xl border border-cyan-500/30 bg-[#040914]/95 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-orbitron font-bold text-cyan-400 tracking-wider">
              INVENTAR ({inventory.length}/8)
            </span>
            {selectedItemId ? (
              <button
                onClick={() => setSelectedItemId(null)}
                className="text-[10px] font-mono-code text-pink-400 hover:underline cursor-pointer"
              >
                Abbrechen
              </button>
            ) : (
              <span className="text-[10px] font-mono-code text-slate-500">
                Teile verbindbar
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 flex-1">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((slotIdx) => {
              const itemId = inventory[slotIdx];
              const item = itemId ? INVENTORY_ITEMS[itemId] : null;
              const isSelected = item && selectedItemId === item.id;

              return (
                <div
                  key={slotIdx}
                  className={`relative min-h-[48px] rounded-lg border transition-all ${
                    item
                      ? isSelected
                        ? 'border-pink-500 bg-pink-950/40 shadow-[0_0_12px_rgba(255,0,119,0.35)]'
                        : 'border-cyan-500/40 bg-cyan-950/30 hover:border-cyan-400'
                      : 'border-slate-800/80 bg-black/40'
                  }`}
                >
                  <button
                    type="button"
                    disabled={!item}
                    onClick={() => {
                      if (!item) return;
                      if (item.id === 'note-pin' && activeVerb === 'look') {
                        tronSounds.playHologramBoot();
                        setIsShopNoteOpen(true);
                        setDialogSpeaker('INVENTAR // FUND-NOTIZ');
                        setDialogText(item.description);
                        return;
                      }
                      if (selectedItemId && selectedItemId !== item.id) {
                        tryCombineInventoryItems(selectedItemId, item.id);
                        return;
                      }
                      tronSounds.playTick(820);
                      if (isSelected) {
                        setSelectedItemId(null);
                      } else {
                        setSelectedItemId(item.id);
                        setDialogSpeaker('INVENTAR // OBJEKT');
                        setDialogText(item.description);
                      }
                    }}
                    onContextMenu={(e) => {
                      if (!item) return;
                      e.preventDefault();
                      if (item.id === 'note-pin') {
                        tronSounds.playHologramBoot();
                        setIsShopNoteOpen(true);
                      } else {
                        tronSounds.playTick(760);
                      }
                      setDialogSpeaker('INVENTAR // OBJEKT');
                      setDialogText(item.description);
                    }}
                    className={`w-full h-full p-1 flex flex-col items-center justify-center gap-0.5 ${
                      item ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {item ? (
                      <>
                        {renderItemIcon(item.icon)}
                        <span className="text-[9px] font-mono-code text-cyan-100 leading-tight text-center line-clamp-2">
                          {item.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px] font-mono-code text-slate-700">Leer</span>
                    )}
                  </button>
                  {item?.id === 'note-pin' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        tronSounds.playHologramBoot();
                        setIsShopNoteOpen(true);
                      }}
                      title="Notiz in Großansicht lesen"
                      className="absolute top-1 right-1 w-4 h-4 rounded bg-amber-400/20 hover:bg-amber-400/40 border border-amber-300/60 flex items-center justify-center text-amber-200 cursor-pointer"
                    >
                      <Eye className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
