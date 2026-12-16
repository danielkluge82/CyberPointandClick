import React, { useMemo, useRef, useState } from 'react';
import { tronSounds } from '../utils/soundEffects';
import {
  BookOpen,
  GitBranch,
  Link2,
  Maximize2,
  MessageSquare,
  Package,
  Sparkles,
  Trash2,
  Unlink,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export type IdeaCategory = 'item' | 'story' | 'dialogue' | 'interaction';
export type IdeaStatus = 'idea' | 'planned' | 'done';

export interface GameIdea {
  id: string;
  category: IdeaCategory;
  title: string;
  details: string;
  status: IdeaStatus;
  createdAt: number;
}

export type IdeaLinkType = 'combines' | 'leads_to' | 'unlocks' | 'relates';

export interface IdeaLink {
  id: string;
  fromId: string;
  toId: string;
  type: IdeaLinkType;
}

export interface NodePosition {
  x: number;
  y: number;
}

export const LINK_TYPE_META: Record<
  IdeaLinkType,
  { label: string; stroke: string; textClass: string; borderClass: string }
> = {
  combines: {
    label: 'kombiniert mit',
    stroke: '#a78bfa',
    textClass: 'text-violet-200',
    borderClass: 'border-violet-400/50 bg-violet-950/75',
  },
  leads_to: {
    label: 'ergibt / führt zu',
    stroke: '#38bdf8',
    textClass: 'text-cyan-200',
    borderClass: 'border-cyan-400/50 bg-cyan-950/75',
  },
  unlocks: {
    label: 'öffnet / schaltet frei',
    stroke: '#fbbf24',
    textClass: 'text-amber-200',
    borderClass: 'border-amber-400/50 bg-amber-950/75',
  },
  relates: {
    label: 'gehört zu',
    stroke: '#f472b6',
    textClass: 'text-pink-200',
    borderClass: 'border-pink-400/50 bg-pink-950/75',
  },
};

const NODE_WIDTH = 216;
const NODE_HEIGHT = 88;
const CANVAS_WIDTH = 1320;
const CANVAS_HEIGHT = 760;

const CATEGORY_NODE_META: Record<
  IdeaCategory,
  { label: string; border: string; headerBg: string; text: string; icon: React.ReactNode }
> = {
  item: {
    label: 'Gegenstand',
    border: 'border-cyan-400/55',
    headerBg: 'bg-cyan-950/70',
    text: 'text-cyan-300',
    icon: <Package className="w-3.5 h-3.5" />,
  },
  story: {
    label: 'Handlung',
    border: 'border-amber-400/55',
    headerBg: 'bg-amber-950/60',
    text: 'text-amber-300',
    icon: <BookOpen className="w-3.5 h-3.5" />,
  },
  dialogue: {
    label: 'Dialog',
    border: 'border-pink-400/55',
    headerBg: 'bg-pink-950/60',
    text: 'text-pink-300',
    icon: <MessageSquare className="w-3.5 h-3.5" />,
  },
  interaction: {
    label: 'Interaktion',
    border: 'border-violet-400/55',
    headerBg: 'bg-violet-950/60',
    text: 'text-violet-300',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
};

const STATUS_BADGE: Record<IdeaStatus, { label: string; className: string }> = {
  idea: {
    label: 'Idee',
    className: 'border-slate-600/70 bg-slate-900/90 text-slate-300',
  },
  planned: {
    label: 'Geplant',
    className: 'border-amber-400/60 bg-amber-950/70 text-amber-200',
  },
  done: {
    label: 'Eingebaut',
    className: 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200',
  },
};

export const INITIAL_MINDMAP_POSITIONS: Record<string, NodePosition> = {
  'idea-pyramid': { x: 60, y: 70 },
  'idea-water-prism': { x: 370, y: 70 },
  'idea-magnet': { x: 60, y: 215 },
  'idea-rope': { x: 60, y: 345 },
  'idea-magnet-rod': { x: 370, y: 275 },
  'idea-sewer': { x: 700, y: 275 },
  'idea-coin': { x: 60, y: 500 },
  'idea-vending': { x: 370, y: 500 },
  'idea-wire': { x: 60, y: 635 },
  'idea-battery': { x: 370, y: 635 },
  'idea-kai-apt': { x: 700, y: 95 },
  'idea-drugs-dialogue': { x: 1010, y: 95 },
};

export const INITIAL_MINDMAP_LINKS: IdeaLink[] = [
  { id: 'link-1', fromId: 'idea-pyramid', toId: 'idea-water-prism', type: 'combines' },
  { id: 'link-2', fromId: 'idea-magnet', toId: 'idea-magnet-rod', type: 'combines' },
  { id: 'link-3', fromId: 'idea-rope', toId: 'idea-magnet-rod', type: 'combines' },
  { id: 'link-4', fromId: 'idea-magnet-rod', toId: 'idea-sewer', type: 'unlocks' },
  { id: 'link-5', fromId: 'idea-kai-apt', toId: 'idea-sewer', type: 'leads_to' },
  { id: 'link-6', fromId: 'idea-coin', toId: 'idea-vending', type: 'unlocks' },
  { id: 'link-7', fromId: 'idea-wire', toId: 'idea-battery', type: 'combines' },
  { id: 'link-8', fromId: 'idea-battery', toId: 'idea-vending', type: 'relates' },
  { id: 'link-9', fromId: 'idea-kai-apt', toId: 'idea-drugs-dialogue', type: 'leads_to' },
];

export function computeAutoLayout(ideas: GameIdea[]): Record<string, NodePosition> {
  const columns: Record<IdeaCategory, number> = {
    item: 60,
    interaction: 380,
    story: 700,
    dialogue: 1020,
  };
  const rowCounts: Record<IdeaCategory, number> = {
    item: 0,
    interaction: 0,
    story: 0,
    dialogue: 0,
  };
  const positions: Record<string, NodePosition> = {};

  for (const idea of ideas) {
    const colX = columns[idea.category];
    const rowIdx = rowCounts[idea.category];
    rowCounts[idea.category] += 1;
    positions[idea.id] = {
      x: colX,
      y: 60 + rowIdx * 124,
    };
  }
  return positions;
}

interface IdeasMindmapProps {
  ideas: GameIdea[];
  positions: Record<string, NodePosition>;
  links: IdeaLink[];
  highlightedIds: Set<string>;
  onUpdatePosition: (id: string, pos: NodePosition) => void;
  onAutoArrange: () => void;
  onAddLink: (fromId: string, toId: string, type: IdeaLinkType) => void;
  onUpdateLinkType: (linkId: string, type: IdeaLinkType) => void;
  onDeleteLink: (linkId: string) => void;
  onCycleStatus: (id: string) => void;
}

export const IdeasMindmap: React.FC<IdeasMindmapProps> = ({
  ideas,
  positions,
  links,
  highlightedIds,
  onUpdatePosition,
  onAutoArrange,
  onAddLink,
  onUpdateLinkType,
  onDeleteLink,
  onCycleStatus,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    ideas[0]?.id ?? null
  );
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
  const [activeLinkType, setActiveLinkType] = useState<IdeaLinkType>('combines');
  const [zoom, setZoom] = useState<number>(0.92);

  const canvasViewportRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startNodeX: number;
    startNodeY: number;
    moved: boolean;
  } | null>(null);

  const ideaMap = useMemo(() => {
    const map = new Map<string, GameIdea>();
    for (const idea of ideas) map.set(idea.id, idea);
    return map;
  }, [ideas]);

  const validLinks = useMemo(
    () => links.filter((l) => ideaMap.has(l.fromId) && ideaMap.has(l.toId)),
    [links, ideaMap]
  );

  // Alle transitiv verknüpften Knoten für die gewählte Idee (Rätselkette hervorheben)
  const chainNodeIds = useMemo(() => {
    const result = new Set<string>();
    if (!selectedNodeId || !ideaMap.has(selectedNodeId)) return result;

    const queue = [selectedNodeId];
    result.add(selectedNodeId);

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const link of validLinks) {
        if (link.fromId === current && !result.has(link.toId)) {
          result.add(link.toId);
          queue.push(link.toId);
        }
        if (link.toId === current && !result.has(link.fromId)) {
          result.add(link.fromId);
          queue.push(link.fromId);
        }
      }
    }
    return result;
  }, [selectedNodeId, validLinks, ideaMap]);

  const getNodePos = (id: string, fallbackIndex: number): NodePosition => {
    if (positions[id]) return positions[id];
    const col = fallbackIndex % 4;
    const row = Math.floor(fallbackIndex / 4);
    return { x: 60 + col * 310, y: 60 + row * 130 };
  };

  const handleNodePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    ideaId: string,
    currentPos: NodePosition
  ) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();

    if (connectSourceId) {
      if (connectSourceId !== ideaId) {
        tronSounds.playBeep();
        onAddLink(connectSourceId, ideaId, activeLinkType);
        setSelectedNodeId(ideaId);
      } else {
        tronSounds.playTick(500);
      }
      setConnectSourceId(null);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: ideaId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startNodeX: currentPos.x,
      startNodeY: currentPos.y,
      moved: false,
    };
  };

  const handleNodePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    const dx = (e.clientX - drag.startClientX) / zoom;
    const dy = (e.clientY - drag.startClientY) / zoom;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      drag.moved = true;
    }

    const nextX = Math.max(16, Math.min(CANVAS_WIDTH - NODE_WIDTH - 16, Math.round(drag.startNodeX + dx)));
    const nextY = Math.max(16, Math.min(CANVAS_HEIGHT - NODE_HEIGHT - 16, Math.round(drag.startNodeY + dy)));
    onUpdatePosition(drag.id, { x: nextX, y: nextY });
  };

  const handleNodePointerUp = (e: React.PointerEvent<HTMLDivElement>, ideaId: string) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!drag.moved) {
      tronSounds.playTick(720);
      setSelectedNodeId((prev) => (prev === ideaId ? null : ideaId));
      setSelectedLinkId(null);
    }
    dragStateRef.current = null;
  };

  const selectedIdea = selectedNodeId ? ideaMap.get(selectedNodeId) ?? null : null;
  const selectedLink = selectedLinkId
    ? validLinks.find((l) => l.id === selectedLinkId) ?? null
    : null;

  const selectedNodeLinks = useMemo(() => {
    if (!selectedIdea) return { incoming: [], outgoing: [] };
    return {
      incoming: validLinks.filter((l) => l.toId === selectedIdea.id),
      outgoing: validLinks.filter((l) => l.fromId === selectedIdea.id),
    };
  }, [selectedIdea, validLinks]);

  return (
    <div className="flex flex-col gap-3 pb-6">
      {/* Mindmap Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-cyan-500/30 bg-[#040914]/90">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-orbitron font-bold tracking-wider text-cyan-300 flex items-center gap-1.5 whitespace-nowrap">
            <GitBranch className="w-4 h-4" />
            <span>BEZIEHUNG</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(LINK_TYPE_META) as IdeaLinkType[]).map((type) => {
              const meta = LINK_TYPE_META[type];
              const isActive = activeLinkType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    tronSounds.playTick(740);
                    setActiveLinkType(type);
                    if (selectedLink) {
                      onUpdateLinkType(selectedLink.id, type);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-code border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? `${meta.borderClass} ${meta.textClass} font-semibold`
                      : 'border-slate-800 bg-black/50 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {connectSourceId ? (
            <button
              type="button"
              onClick={() => setConnectSourceId(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-amber-400 bg-amber-950/60 text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Unlink className="w-3.5 h-3.5" />
              <span>Zielknoten anklicken (Abbrechen)</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!selectedIdea}
              onClick={() => {
                if (!selectedIdea) return;
                tronSounds.playTick(820);
                setConnectSourceId(selectedIdea.id);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-cyan-500/45 bg-cyan-950/50 text-cyan-200 hover:border-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
              title="Ausgewählte Idee mit einer anderen verknüpfen"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Verknüpfen</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              tronSounds.playTick(680);
              onAutoArrange();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-slate-700 bg-black/50 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Knoten sauber nach Kategorien anordnen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Auto-Anordnen</span>
          </button>

          <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg border border-slate-800 bg-black/60">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))}
              className="p-1 text-slate-300 hover:text-cyan-300 cursor-pointer"
              title="Herauszoomen"
              aria-label="Herauszoomen"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono-code tabular-nums text-slate-300 px-1">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              className="p-1 text-slate-300 hover:text-cyan-300 cursor-pointer"
              title="Hineinzoomen"
              aria-label="Hineinzoomen"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Mindmap Canvas */}
      <div
        ref={canvasViewportRef}
        onClick={() => {
          setSelectedLinkId(null);
          if (!connectSourceId) setSelectedNodeId(null);
        }}
        className="relative w-full h-[540px] overflow-auto rounded-2xl border border-cyan-500/35 bg-[#030711] shadow-[0_0_32px_rgba(0,242,255,0.08)]"
      >
        <div
          className="relative origin-top-left"
          style={{
            width: `${CANVAS_WIDTH * zoom}px`,
            height: `${CANVAS_HEIGHT * zoom}px`,
          }}
        >
          <div
            className="relative origin-top-left"
            style={{
              width: `${CANVAS_WIDTH}px`,
              height: `${CANVAS_HEIGHT}px`,
              transform: `scale(${zoom})`,
              backgroundImage:
                'radial-gradient(rgba(34, 211, 238, 0.14) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* SVG Edges Layer */}
            <svg
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="absolute inset-0 pointer-events-none"
            >
              <defs>
                {(Object.keys(LINK_TYPE_META) as IdeaLinkType[]).map((type) => (
                  <marker
                    key={type}
                    id={`arrow-${type}`}
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={LINK_TYPE_META[type].stroke} />
                  </marker>
                ))}
              </defs>

              {validLinks.map((link, idx) => {
                const fromPos = getNodePos(link.fromId, idx);
                const toPos = getNodePos(link.toId, idx + 1);

                const x1 = fromPos.x + NODE_WIDTH / 2;
                const y1 = fromPos.y + NODE_HEIGHT / 2;
                const x2 = toPos.x + NODE_WIDTH / 2;
                const y2 = toPos.y + NODE_HEIGHT / 2;

                // Start/End sauber an den Seitenrändern ankoppeln
                const isRight = x2 >= x1;
                const startX = isRight ? fromPos.x + NODE_WIDTH : fromPos.x;
                const startY = y1;
                const endX = isRight ? toPos.x : toPos.x + NODE_WIDTH;
                const endY = y2;
                const curveOffset = Math.max(48, Math.abs(endX - startX) * 0.45);
                const cp1X = isRight ? startX + curveOffset : startX - curveOffset;
                const cp2X = isRight ? endX - curveOffset : endX + curveOffset;
                const d = `M ${startX} ${startY} C ${cp1X} ${startY}, ${cp2X} ${endY}, ${endX} ${endY}`;

                const meta = LINK_TYPE_META[link.type];
                const isSelected = selectedLinkId === link.id;
                const inChain =
                  selectedNodeId &&
                  chainNodeIds.has(link.fromId) &&
                  chainNodeIds.has(link.toId);
                const dimmed = Boolean(selectedNodeId && !inChain && !isSelected);

                return (
                  <g
                    key={link.id}
                    opacity={dimmed ? 0.22 : isSelected || inChain ? 1 : 0.78}
                    className="pointer-events-auto cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      tronSounds.playTick(760);
                      setSelectedLinkId(link.id);
                      setSelectedNodeId(null);
                      setActiveLinkType(link.type);
                    }}
                  >
                    {/* Breite unsichtbare Klickfläche */}
                    <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
                    <path
                      d={d}
                      fill="none"
                      stroke={meta.stroke}
                      strokeWidth={isSelected ? 3.2 : inChain ? 2.6 : 2}
                      strokeDasharray={link.type === 'relates' ? '5 4' : undefined}
                      markerEnd={`url(#arrow-${link.type})`}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Edge Midpoint Labels */}
            {validLinks.map((link, idx) => {
              const fromPos = getNodePos(link.fromId, idx);
              const toPos = getNodePos(link.toId, idx + 1);
              const x1 = fromPos.x + NODE_WIDTH / 2;
              const x2 = toPos.x + NODE_WIDTH / 2;
              const isRight = x2 >= x1;
              const startX = isRight ? fromPos.x + NODE_WIDTH : fromPos.x;
              const endX = isRight ? toPos.x : toPos.x + NODE_WIDTH;
              const midX = (startX + endX) / 2;
              const midY = (fromPos.y + toPos.y + NODE_HEIGHT) / 2;

              const meta = LINK_TYPE_META[link.type];
              const isSelected = selectedLinkId === link.id;
              const inChain =
                selectedNodeId &&
                chainNodeIds.has(link.fromId) &&
                chainNodeIds.has(link.toId);
              const dimmed = Boolean(selectedNodeId && !inChain && !isSelected);

              return (
                <button
                  key={`label-${link.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    tronSounds.playTick(760);
                    setSelectedLinkId(link.id);
                    setSelectedNodeId(null);
                    setActiveLinkType(link.type);
                  }}
                  style={{
                    left: `${midX}px`,
                    top: `${midY}px`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute px-2 py-0.5 rounded-md text-[10px] font-mono-code border whitespace-nowrap transition-opacity cursor-pointer ${
                    meta.borderClass
                  } ${meta.textClass} ${
                    isSelected ? 'ring-2 ring-white/70 z-20' : 'z-10'
                  } ${dimmed ? 'opacity-25' : 'opacity-95'}`}
                >
                  {meta.label}
                </button>
              );
            })}

            {/* Idea Nodes */}
            {ideas.map((idea, idx) => {
              const pos = getNodePos(idea.id, idx);
              const cat = CATEGORY_NODE_META[idea.category];
              const status = STATUS_BADGE[idea.status];
              const isSelected = selectedNodeId === idea.id;
              const isConnectOrigin = connectSourceId === idea.id;
              const inSelectedChain = selectedNodeId ? chainNodeIds.has(idea.id) : true;
              const matchesSearch = highlightedIds.has(idea.id);
              const dimmed = !matchesSearch || (Boolean(selectedNodeId) && !inSelectedChain);

              return (
                <div
                  key={idea.id}
                  onPointerDown={(e) => handleNodePointerDown(e, idea.id, pos)}
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={(e) => handleNodePointerUp(e, idea.id)}
                  style={{
                    width: `${NODE_WIDTH}px`,
                    minHeight: `${NODE_HEIGHT}px`,
                    transform: `translate(${pos.x}px, ${pos.y}px)`,
                  }}
                  className={`absolute top-0 left-0 rounded-xl border bg-[#060d1c]/95 select-none touch-none transition-opacity ${
                    cat.border
                  } ${
                    isConnectOrigin
                      ? 'ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.35)] z-30'
                      : isSelected
                      ? 'ring-2 ring-cyan-300 shadow-[0_0_24px_rgba(0,242,255,0.28)] z-20'
                      : 'hover:border-cyan-300/80 z-10'
                  } ${dimmed ? 'opacity-30' : 'opacity-100'} ${
                    connectSourceId ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-t-[11px] border-b border-white/10 ${cat.headerBg}`}
                  >
                    <span className={`flex items-center gap-1 text-[10px] font-mono-code ${cat.text} whitespace-nowrap`}>
                      {cat.icon}
                      <span>{cat.label}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCycleStatus(idea.id);
                        }}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono-code border cursor-pointer ${status.className}`}
                        title="Status umschalten"
                      >
                        {status.label}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          tronSounds.playTick(840);
                          if (connectSourceId && connectSourceId !== idea.id) {
                            onAddLink(connectSourceId, idea.id, activeLinkType);
                            setConnectSourceId(null);
                            setSelectedNodeId(idea.id);
                          } else {
                            setSelectedNodeId(idea.id);
                            setConnectSourceId(idea.id);
                          }
                        }}
                        className={`p-0.5 rounded border text-cyan-200 cursor-pointer ${
                          isConnectOrigin
                            ? 'border-amber-400 bg-amber-900/70 text-amber-200'
                            : 'border-cyan-500/35 bg-black/40 hover:border-cyan-300'
                        }`}
                        title="Von hier aus verknüpfen"
                        aria-label="Knoten verknüpfen"
                      >
                        <Link2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="px-2.5 py-2">
                    <div className="text-xs font-orbitron font-bold text-white leading-snug line-clamp-2">
                      {idea.title}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inspector Strip for Selected Node or Selected Edge */}
      {selectedLink ? (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-cyan-500/30 bg-[#050b18]/90 text-xs font-mono-code">
          <div className="flex flex-wrap items-center gap-2 text-slate-200">
            <span className="text-cyan-300 font-semibold">
              {ideaMap.get(selectedLink.fromId)?.title}
            </span>
            <span className={LINK_TYPE_META[selectedLink.type].textClass}>
              → {LINK_TYPE_META[selectedLink.type].label} →
            </span>
            <span className="text-cyan-300 font-semibold">
              {ideaMap.get(selectedLink.toId)?.title}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              tronSounds.playTick(480);
              onDeleteLink(selectedLink.id);
              setSelectedLinkId(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/50 bg-rose-950/50 text-rose-200 hover:bg-rose-900/60 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Verbindung entfernen</span>
          </button>
        </div>
      ) : selectedIdea ? (
        <div className="flex flex-col gap-2.5 px-4 py-3 rounded-xl border border-cyan-500/30 bg-[#050b18]/90">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-orbitron font-bold text-white">
                {selectedIdea.title}
              </h3>
              <p className="text-xs font-mono-code text-slate-300 mt-0.5 leading-relaxed">
                {selectedIdea.details}
              </p>
            </div>
            <span className="text-[11px] font-mono-code text-cyan-300/80 tabular-nums whitespace-nowrap">
              Kette: {chainNodeIds.size} Knoten · {validLinks.length} Verbindungen gesamt
            </span>
          </div>

          {(selectedNodeLinks.incoming.length > 0 || selectedNodeLinks.outgoing.length > 0) && (
            <div className="flex flex-wrap gap-2 pt-1 border-t border-cyan-500/15 text-[11px] font-mono-code">
              {selectedNodeLinks.incoming.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-700 bg-black/50 text-slate-200"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(link.fromId)}
                    className="text-cyan-300 hover:underline cursor-pointer"
                  >
                    {ideaMap.get(link.fromId)?.title}
                  </button>
                  <span className={LINK_TYPE_META[link.type].textClass}>
                    → {LINK_TYPE_META[link.type].label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteLink(link.id)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Verbindung löschen"
                    aria-label="Verbindung löschen"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {selectedNodeLinks.outgoing.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-700 bg-black/50 text-slate-200"
                >
                  <span className={LINK_TYPE_META[link.type].textClass}>
                    {LINK_TYPE_META[link.type].label} →
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(link.toId)}
                    className="text-cyan-300 hover:underline cursor-pointer"
                  >
                    {ideaMap.get(link.toId)?.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLink(link.id)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Verbindung löschen"
                    aria-label="Verbindung löschen"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="px-4 py-2.5 rounded-xl border border-slate-800 bg-[#040914]/80 text-xs font-mono-code text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            Knoten ziehen zum Verschieben · Knoten anklicken hebt die komplette Rätselkette hervor · Verknüpfen-Symbol verbindet zwei Ideen
          </span>
          <span className="tabular-nums text-cyan-300/80">
            {ideas.length} Knoten · {validLinks.length} Verbindungen
          </span>
        </div>
      )}
    </div>
  );
};
