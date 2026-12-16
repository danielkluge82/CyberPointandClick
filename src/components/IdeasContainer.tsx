import React, { useState, useEffect, useMemo, useRef } from 'react';
import { tronSounds } from '../utils/soundEffects';
import defaultGameIdeasBundle from '../data/gameIdeas.json';
import {
  Lightbulb,
  Package,
  BookOpen,
  MessageSquare,
  Sparkles,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Search,
  Copy,
  RotateCcw,
  LayoutGrid,
  GitBranch,
  Wand2,
  Undo2,
} from 'lucide-react';
import {
  computeAutoLayout,
  GameIdea,
  IdeaCategory,
  IdeaLink,
  IdeaLinkType,
  IdeasMindmap,
  IdeaStatus,
  INITIAL_MINDMAP_LINKS,
  INITIAL_MINDMAP_POSITIONS,
  NodePosition,
} from './IdeasMindmap';

export type { GameIdea, IdeaCategory, IdeaStatus };

const STORAGE_KEY = 'neongrid_ideas_container_v1';
const MINDMAP_STORAGE_KEY = 'neongrid_ideas_mindmap_v1';
const SYNC_META_KEY = 'neongrid_ideas_sync_meta_v1';

interface SyncMeta {
  lastSyncedServerAt: number;
  localDirty: boolean;
}

interface IdeasBundlePayload {
  updatedAt: number;
  ideas: GameIdea[];
  positions: Record<string, NodePosition>;
  links: IdeaLink[];
}

function readSyncMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        lastSyncedServerAt:
          typeof parsed?.lastSyncedServerAt === 'number' ? parsed.lastSyncedServerAt : 0,
        localDirty: Boolean(parsed?.localDirty),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { lastSyncedServerAt: 0, localDirty: false };
}

function writeSyncMeta(meta: SyncMeta): void {
  try {
    localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage write errors
  }
}

const BUNDLED_IDEAS = defaultGameIdeasBundle.ideas as GameIdea[];
const BUNDLED_POSITIONS = defaultGameIdeasBundle.positions as Record<string, NodePosition>;
const BUNDLED_LINKS = defaultGameIdeasBundle.links as IdeaLink[];

const INITIAL_IDEAS: GameIdea[] = [
  {
    id: 'idea-pyramid',
    category: 'item',
    title: 'Handliche Pyramide',
    details: 'Kombiniert mit Wasser entsteht daraus ein optisches Prisma (z. B. für Licht- oder Laser-Rätsel).',
    status: 'idea',
    createdAt: 1,
  },
  {
    id: 'idea-magnet',
    category: 'item',
    title: 'Magnet',
    details: 'Kann metallische Kleinteile anziehen oder zusammen mit einem Seil zu einer Magnetangel kombiniert werden.',
    status: 'idea',
    createdAt: 2,
  },
  {
    id: 'idea-rope',
    category: 'item',
    title: 'Seil',
    details: 'Nützlich für Schächte, Dächer oder als Basis-Material für die Kombination mit dem Magneten.',
    status: 'idea',
    createdAt: 3,
  },
  {
    id: 'idea-magnet-rod',
    category: 'interaction',
    title: 'Magnetangel (Magnet + Seil)',
    details: 'Item-Kombination: Aus Magnet und Seil eine Magnetangel bauen, um z. B. Metallobjekte aus dem Gully, Hafenwasser oder engen Spalten zu angeln.',
    status: 'idea',
    createdAt: 4,
  },
  {
    id: 'idea-battery',
    category: 'item',
    title: 'Batterie',
    details: 'Tragbare Energiezelle, um stromlose Geräte, Scanner oder verlassene Terminals kurzzeitig zu betreiben.',
    status: 'idea',
    createdAt: 5,
  },
  {
    id: 'idea-wire',
    category: 'item',
    title: 'Metalldraht',
    details: 'Zum Überbrücken von Kontakten, Reparieren von Schaltungen oder zum Öffnen einfacher Mechanismen.',
    status: 'idea',
    createdAt: 6,
  },
  {
    id: 'idea-coin',
    category: 'item',
    title: 'Geldstück',
    details: 'Alte Münze / Token – passend für den alten Automaten.',
    status: 'idea',
    createdAt: 7,
  },
  {
    id: 'idea-vending',
    category: 'interaction',
    title: 'Alter Automat (funktioniert mit Geldstück)',
    details: 'Mechanischer Retro-Automat in einer Gasse oder Halle, der nur durch Einwerfen des Geldstücks ein benötigtes Objekt ausgibt.',
    status: 'idea',
    createdAt: 8,
  },
  {
    id: 'idea-water-prism',
    category: 'interaction',
    title: 'Handliche Pyramide + Wasser → Prisma',
    details: 'Durch Wasser benetzt oder gefüllt wirkt die Pyramide als Prisma und spaltet Lichtstrahlen auf (z. B. für einen Geheimcode oder Sensor).',
    status: 'idea',
    createdAt: 9,
  },
  {
    id: 'idea-kai-apt',
    category: 'story',
    title: 'Startszene in Kais Apartment („ROOMS“)',
    details: 'Das Abenteuer startet in Kais eigener Wohnung im „ROOMS“-Gebäude, bevor er durch die linke Haustür in Sektor 7 tritt.',
    status: 'planned',
    createdAt: 10,
  },
  {
    id: 'idea-sewer',
    category: 'story',
    title: 'Kanalisation unter dem Gullideckel (569/637)',
    details: 'Nach dem Aufhebeln mit dem Brecheisen führt die Leiter hinab in ein unterirdisches Wartungssystem.',
    status: 'planned',
    createdAt: 11,
  },
  {
    id: 'idea-drugs-dialogue',
    category: 'dialogue',
    title: 'Café „CAFE / DRUGS“-Geheimnis',
    details: 'Wenn man das seltene grüne „DRUGS“-Flackern am Schild gesehen hat, schaltet das neue Dialogoptionen im Café und bei Kontaktpersonen frei.',
    status: 'done',
    createdAt: 12,
  },
];

const CATEGORY_META: Record<
  IdeaCategory,
  { label: string; plural: string; badgeClass: string; icon: React.ReactNode }
> = {
  item: {
    label: 'Gegenstand',
    plural: 'Gegenstände',
    badgeClass: 'border-cyan-400/40 bg-cyan-950/60 text-cyan-300',
    icon: <Package className="w-3.5 h-3.5" />,
  },
  story: {
    label: 'Handlung',
    plural: 'Handlung',
    badgeClass: 'border-amber-400/40 bg-amber-950/50 text-amber-300',
    icon: <BookOpen className="w-3.5 h-3.5" />,
  },
  dialogue: {
    label: 'Dialog',
    plural: 'Dialoge',
    badgeClass: 'border-pink-400/40 bg-pink-950/50 text-pink-300',
    icon: <MessageSquare className="w-3.5 h-3.5" />,
  },
  interaction: {
    label: 'Interaktion',
    plural: 'Interaktionen',
    badgeClass: 'border-violet-400/40 bg-violet-950/50 text-violet-300',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
};

const STATUS_META: Record<IdeaStatus, { label: string; next: IdeaStatus; className: string }> = {
  idea: {
    label: 'Idee',
    next: 'planned',
    className: 'border-slate-600/70 bg-slate-900/80 text-slate-300 hover:border-cyan-400/60',
  },
  planned: {
    label: 'Geplant',
    next: 'done',
    className: 'border-amber-400/60 bg-amber-950/60 text-amber-200 hover:border-amber-300',
  },
  done: {
    label: 'Eingebaut',
    next: 'idea',
    className: 'border-emerald-400/60 bg-emerald-950/60 text-emerald-200 hover:border-emerald-300',
  },
};

function inferIdeaCategory(title: string, details: string): IdeaCategory {
  const full = `${title} ${details}`.toLowerCase();
  const scores: Record<IdeaCategory, number> = {
    item: 0,
    interaction: 0,
    story: 0,
    dialogue: 0,
  };

  // Dialog-Signale
  const dialogueMatches = full.match(
    /\b(dialog|dialoge|dialogoption|gespräch|gespräche|redet|reden|spricht|sprechen|fragt|fragen|antwort|antwortet|zitat|flüstert|belauschen|verhör|ausfragen|plaudern|begrüßung|npc|barkeeper|händler|wache|polizist|arzt|informant|kontaktperson|kellner|rezeption|thema|erzählt)\b/g
  );
  if (dialogueMatches) scores.dialogue += dialogueMatches.length * 3;
  if (/[„"»].+[“"«]/.test(full) && /\b(sag|frag|dialog|antwort|flüster|sprech)/.test(full)) {
    scores.dialogue += 2;
  }

  // Interaktions- & Rätsel-Signale
  if (/(\+|→|->)/.test(title)) scores.interaction += 4;
  const interactionMatches = full.match(
    /\b(kombiniert|kombination|verbinden|zusammenbauen|rätsel|automat|terminal|konsole|schalter|hebel|öffnen|aufhebeln|hacken|hack|scannen|scanner|überbrücken|einwerfen|benutzen|einsetzen|aktivieren|prisma|magnetangel|code|passwort|schloss|reparieren|mechanismus|minispiel|angeln|bedienen|klicken)\b/g
  );
  if (interactionMatches) scores.interaction += interactionMatches.length * 3;

  // Handlungs-, Orts- & Szenen-Signale
  const storyMatches = full.match(
    /\b(szene|startszene|vorgeschichte|intro|ende|finale|kapitel|handlung|story|plot|twist|wendung|mission|auftrag|ziel|ort|sektor|gasse|hafen|parkhaus|café|lobby|fahrstuhl|aufzug|kanalisation|wohnung|apartment|dach|keller|stadt|gebäude|flucht|verfolgung|übergang|hinab|führt|entdeckt|geheimnis|erinnerung|vergangenheit)\b/g
  );
  if (storyMatches) scores.story += storyMatches.length * 3;

  // Gegenstands-Signale
  const itemMatches = full.match(
    /\b(schlüssel|keycard|zugangskarte|karte|chip|modul|batterie|akku|energiezelle|draht|metalldraht|kabel|seil|magnet|pyramide|münze|geldstück|token|brecheisen|werkzeug|flasche|wasser|notiz|zettel|foto|ausweis|usb|taschenlampe|medikit|item|objekt|gegenstand|kleinteile|bauteil)\b/g
  );
  if (itemMatches) scores.item += itemMatches.length * 2.5;

  // Tie-Breaker: kurze Nomen ohne Verb/Pfeil sind eher Gegenstände
  if (
    scores.dialogue === 0 &&
    scores.interaction === 0 &&
    scores.story === 0 &&
    scores.item === 0
  ) {
    return 'item';
  }

  const ordered: IdeaCategory[] = ['dialogue', 'interaction', 'story', 'item'];
  let best: IdeaCategory = 'item';
  let bestScore = -1;
  for (const cat of ordered) {
    if (scores[cat] > bestScore) {
      bestScore = scores[cat];
      best = cat;
    }
  }
  return best;
}

export const IdeasContainer: React.FC = () => {
  const [ideas, setIdeas] = useState<GameIdea[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors and fall back to bundled game ideas
    }
    return BUNDLED_IDEAS.length > 0 ? BUNDLED_IDEAS : INITIAL_IDEAS;
  });

  const [viewMode, setViewMode] = useState<'list' | 'mindmap'>('list');
  const [positions, setPositions] = useState<Record<string, NodePosition>>(() => {
    try {
      const saved = localStorage.getItem(MINDMAP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.positions && typeof parsed.positions === 'object') {
          return { ...INITIAL_MINDMAP_POSITIONS, ...BUNDLED_POSITIONS, ...parsed.positions };
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return { ...INITIAL_MINDMAP_POSITIONS, ...BUNDLED_POSITIONS };
  });
  const [links, setLinks] = useState<IdeaLink[]>(() => {
    try {
      const saved = localStorage.getItem(MINDMAP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.links)) {
          return parsed.links;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return BUNDLED_LINKS.length > 0 ? BUNDLED_LINKS : INITIAL_MINDMAP_LINKS;
  });

  const [syncMode, setSyncMode] = useState<'checking' | 'file' | 'browser'>('checking');
  const syncInitializedRef = useRef<boolean>(false);
  const skipNextUploadRef = useRef<boolean>(false);

  const [filterCategory, setFilterCategory] = useState<'all' | IdeaCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [newCategory, setNewCategory] = useState<IdeaCategory>('item');
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDetails, setNewDetails] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editDetails, setEditDetails] = useState<string>('');
  const [editCategory, setEditCategory] = useState<IdeaCategory>('item');
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [autoSortInfo, setAutoSortInfo] = useState<{
    changedCount: number;
    previousIdeas: GameIdea[] | null;
  } | null>(null);

  // Initial sync with server-side gameIdeas.json (merges pre-existing browser ideas automatically)
  useEffect(() => {
    let active = true;

    const pushBundleToServer = async (payload: {
      ideas: GameIdea[];
      positions: Record<string, NodePosition>;
      links: IdeaLink[];
    }) => {
      const res = await fetch('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Static host');
      }
      const data = (await res.json()) as { ok?: boolean; updatedAt?: number };
      if (typeof data.updatedAt === 'number') {
        writeSyncMeta({ lastSyncedServerAt: data.updatedAt, localDirty: false });
      }
    };

    const syncOnMount = async () => {
      try {
        const res = await fetch('/api/ideas');
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          if (active) {
            setSyncMode('browser');
            syncInitializedRef.current = true;
          }
          return;
        }

        const serverData = (await res.json()) as IdeasBundlePayload;
        if (!active || !Array.isArray(serverData.ideas)) return;

        const meta = readSyncMeta();
        const serverMap = new Map(serverData.ideas.map((i) => [i.id, i]));
        const hasLocalCustomIdeas = ideas.some((localIdea) => {
          const match = serverMap.get(localIdea.id);
          return (
            !match ||
            match.title !== localIdea.title ||
            match.details !== localIdea.details ||
            match.category !== localIdea.category ||
            match.status !== localIdea.status
          );
        });
        const hasLocalExtraLinks = links.length !== (serverData.links?.length ?? 0);

        const shouldMigrateOrPushLocal =
          meta.localDirty || (meta.lastSyncedServerAt === 0 && (hasLocalCustomIdeas || hasLocalExtraLinks));

        if (shouldMigrateOrPushLocal) {
          // Merge local user ideas with any ideas present in serverData
          const mergedMap = new Map<string, GameIdea>();
          for (const item of ideas) mergedMap.set(item.id, item);
          for (const item of serverData.ideas) {
            if (!mergedMap.has(item.id)) mergedMap.set(item.id, item);
          }
          const mergedIdeas = Array.from(mergedMap.values());
          const mergedPositions = { ...(serverData.positions || {}), ...positions };
          const linkMap = new Map<string, IdeaLink>();
          for (const l of serverData.links || []) linkMap.set(l.id, l);
          for (const l of links) linkMap.set(l.id, l);
          const mergedLinks = Array.from(linkMap.values());

          skipNextUploadRef.current = true;
          setIdeas(mergedIdeas);
          setPositions(mergedPositions);
          setLinks(mergedLinks);

          await pushBundleToServer({
            ideas: mergedIdeas,
            positions: mergedPositions,
            links: mergedLinks,
          });
        } else if (serverData.updatedAt > meta.lastSyncedServerAt || meta.lastSyncedServerAt === 0) {
          skipNextUploadRef.current = true;
          setIdeas(serverData.ideas);
          setPositions(serverData.positions || {});
          setLinks(serverData.links || []);
          writeSyncMeta({ lastSyncedServerAt: serverData.updatedAt, localDirty: false });
        }

        if (active) {
          setSyncMode('file');
          syncInitializedRef.current = true;
        }
      } catch {
        if (active) {
          setSyncMode('browser');
          syncInitializedRef.current = true;
        }
      }
    };

    syncOnMount();
    return () => {
      active = false;
    };
    // Run once on mount to reconcile localStorage with src/data/gameIdeas.json
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
      localStorage.setItem(
        MINDMAP_STORAGE_KEY,
        JSON.stringify({ positions, links })
      );
    } catch {
      // Ignore quota errors
    }

    if (!syncInitializedRef.current) return;
    if (skipNextUploadRef.current) {
      skipNextUploadRef.current = false;
      return;
    }

    const currentMeta = readSyncMeta();
    writeSyncMeta({ ...currentMeta, localDirty: true });

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/ideas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ideas, positions, links }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          setSyncMode('browser');
          return;
        }
        const data = (await res.json()) as { updatedAt?: number };
        if (typeof data.updatedAt === 'number') {
          writeSyncMeta({ lastSyncedServerAt: data.updatedAt, localDirty: false });
        }
        setSyncMode('file');
      } catch {
        setSyncMode('browser');
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [ideas, positions, links]);

  const counts = useMemo(() => {
    const map: Record<'all' | IdeaCategory, number> = {
      all: ideas.length,
      item: 0,
      story: 0,
      dialogue: 0,
      interaction: 0,
    };
    for (const idea of ideas) {
      map[idea.category] += 1;
    }
    return map;
  }, [ideas]);

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((idea) => {
      if (filterCategory !== 'all' && idea.category !== filterCategory) return false;
      if (!q) return true;
      return (
        idea.title.toLowerCase().includes(q) ||
        idea.details.toLowerCase().includes(q) ||
        CATEGORY_META[idea.category].label.toLowerCase().includes(q)
      );
    });
  }, [ideas, filterCategory, searchQuery]);

  const highlightedIds = useMemo(
    () => new Set(filteredIdeas.map((idea) => idea.id)),
    [filteredIdeas]
  );

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) {
      tronSounds.playError();
      return;
    }
    const created: GameIdea = {
      id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: newCategory,
      title,
      details: newDetails.trim() || 'Noch keine Zusatznotiz hinterlegt.',
      status: 'idea',
      createdAt: Date.now(),
    };
    const categoryColumnX: Record<IdeaCategory, number> = {
      item: 60,
      interaction: 380,
      story: 700,
      dialogue: 1020,
    };
    const sameCategoryCount = ideas.filter((i) => i.category === newCategory).length;
    setPositions((prev) => ({
      ...prev,
      [created.id]: {
        x: categoryColumnX[newCategory],
        y: Math.min(640, 60 + sameCategoryCount * 118),
      },
    }));
    tronSounds.playBeep();
    setIdeas((prev) => [created, ...prev]);
    setNewTitle('');
    setNewDetails('');
  };

  const handleCycleStatus = (id: string) => {
    tronSounds.playTick(780);
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: STATUS_META[item.status].next } : item
      )
    );
  };

  const handleStartEdit = (idea: GameIdea) => {
    tronSounds.playTick(700);
    setEditingId(idea.id);
    setEditTitle(idea.title);
    setEditDetails(idea.details);
    setEditCategory(idea.category);
  };

  const handleSaveEdit = (id: string) => {
    const title = editTitle.trim();
    if (!title) {
      tronSounds.playError();
      return;
    }
    tronSounds.playBeep();
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title,
              details: editDetails.trim() || 'Noch keine Zusatznotiz hinterlegt.',
              category: editCategory,
            }
          : item
      )
    );
    setEditingId(null);
  };

  const handleDeleteIdea = (id: string) => {
    tronSounds.playTick(480);
    setIdeas((prev) => prev.filter((item) => item.id !== id));
    setLinks((prev) => prev.filter((link) => link.fromId !== id && link.toId !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleUpdatePosition = (id: string, pos: NodePosition) => {
    setPositions((prev) => ({ ...prev, [id]: pos }));
  };

  const handleAutoArrange = () => {
    setPositions(computeAutoLayout(ideas));
  };

  const handleAddLink = (fromId: string, toId: string, type: IdeaLinkType) => {
    setLinks((prev) => {
      const existing = prev.find((l) => l.fromId === fromId && l.toId === toId);
      if (existing) {
        return prev.map((l) => (l.id === existing.id ? { ...l, type } : l));
      }
      return [
        ...prev,
        {
          id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromId,
          toId,
          type,
        },
      ];
    });
  };

  const handleUpdateLinkType = (linkId: string, type: IdeaLinkType) => {
    setLinks((prev) => prev.map((l) => (l.id === linkId ? { ...l, type } : l)));
  };

  const handleDeleteLink = (linkId: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== linkId));
  };

  const handleCopyAll = async () => {
    const lines = ideas.map(
      (i) =>
        `- [${CATEGORY_META[i.category].label} | ${STATUS_META[i.status].label}] ${i.title}: ${i.details}`
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      tronSounds.playHologramBoot();
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      tronSounds.playError();
    }
  };

  const handleAutoCategorize = () => {
    let changedCount = 0;
    const previousIdeas = ideas;
    const updated = ideas.map((idea) => {
      const inferred = inferIdeaCategory(idea.title, idea.details);
      if (inferred !== idea.category) {
        changedCount += 1;
        return { ...idea, category: inferred };
      }
      return idea;
    });

    if (changedCount === 0) {
      tronSounds.playTick(680);
      setAutoSortInfo({ changedCount: 0, previousIdeas: null });
      return;
    }

    tronSounds.playHologramBoot();
    setIdeas(updated);
    setAutoSortInfo({ changedCount, previousIdeas });
  };

  const handleUndoAutoCategorize = () => {
    if (!autoSortInfo?.previousIdeas) return;
    tronSounds.playTick(560);
    setIdeas(autoSortInfo.previousIdeas);
    setAutoSortInfo(null);
  };

  const handleResetDefaults = () => {
    if (!confirmReset) {
      tronSounds.playTick(620);
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    tronSounds.playHologramBoot();
    setIdeas(INITIAL_IDEAS);
    setPositions({ ...INITIAL_MINDMAP_POSITIONS });
    setLinks(INITIAL_MINDMAP_LINKS);
    setAutoSortInfo(null);
    setConfirmReset(false);
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-5 max-w-5xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-cyan-500/30 bg-[#040914]/90 shadow-[0_0_30px_rgba(0,242,255,0.08)]">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl border border-amber-400/40 bg-amber-950/40 text-amber-300 shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-orbitron text-white tracking-wide">
              IDEEN-CONTAINER // GAME DESIGN BOARD
            </h1>
            <p className="text-xs font-mono-code text-cyan-300/80 mt-0.5">
              Sammelbox für Gegenstände, Handlung, Dialoge &amp; Interaktionen ·{' '}
              {syncMode === 'file'
                ? 'Direkt in der Spieldatei gespeichert'
                : 'Lokal im Browser gespeichert'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoCategorize}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-violet-400/45 bg-violet-950/45 text-violet-200 hover:border-violet-300 transition-colors cursor-pointer whitespace-nowrap"
            title="Alle gespeicherten Ideen anhand von Titel und Beschreibung automatisch den passenden Kategorien zuordnen"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Kategorien prüfen</span>
          </button>
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-cyan-500/40 bg-cyan-950/40 text-cyan-200 hover:border-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedNotice ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedNotice ? 'Kopiert!' : 'Liste kopieren'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer whitespace-nowrap ${
              confirmReset
                ? 'border-pink-500 bg-pink-950/60 text-pink-200'
                : 'border-slate-700 bg-black/50 text-slate-300 hover:border-slate-500'
            }`}
            title="Start-Ideen wiederherstellen"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{confirmReset ? 'Wirklich zurücksetzen?' : 'Standard-Ideen'}</span>
          </button>
        </div>
      </div>

      {autoSortInfo && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-violet-400/40 bg-violet-950/35 text-xs font-mono-code text-violet-100">
          <span>
            {autoSortInfo.changedCount > 0
              ? `${autoSortInfo.changedCount} ${autoSortInfo.changedCount === 1 ? 'Idee wurde' : 'Ideen wurden'} automatisch in die passende Kategorie einsortiert.`
              : 'Alle vorhandenen Ideen passen bereits zu ihren Kategorien.'}
          </span>
          <div className="flex items-center gap-2">
            {autoSortInfo.previousIdeas && (
              <button
                type="button"
                onClick={handleUndoAutoCategorize}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-violet-300/40 bg-black/40 text-violet-200 hover:text-white cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Rückgängig</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAutoSortInfo(null)}
              className="p-1 text-violet-300 hover:text-white cursor-pointer"
              aria-label="Hinweis schließen"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Add New Idea Form */}
      <form
        onSubmit={handleAddIdea}
        className="rounded-2xl border border-cyan-500/30 bg-[#040914]/90 p-4 sm:p-5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-orbitron font-bold tracking-wider text-cyan-300">
            NEUE IDEE EINTRAGEN
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(CATEGORY_META) as IdeaCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const active = newCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    tronSounds.playTick(720);
                    setNewCategory(cat);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono-code border transition-all cursor-pointer ${
                    active
                      ? `${meta.badgeClass} shadow-[0_0_10px_rgba(0,242,255,0.18)]`
                      : 'border-slate-800 bg-black/40 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {meta.icon}
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Titel (z. B. Handliche Pyramide, Barkeeper-Dialog...)"
            className="sm:col-span-1 px-3 py-2 rounded-xl border border-cyan-500/30 bg-[#02050d] text-sm font-mono-code text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
          />
          <input
            type="text"
            value={newDetails}
            onChange={(e) => setNewDetails(e.target.value)}
            placeholder="Beschreibung / Kombination / Effekt (optional)"
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-cyan-500/30 bg-[#02050d] text-sm font-mono-code text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00f2ff] text-black font-orbitron font-bold text-xs tracking-wider shadow-[0_0_15px_rgba(0,242,255,0.3)] hover:brightness-110 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>In Ideen-Container speichern</span>
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              tronSounds.playTick();
              setFilterCategory('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
              filterCategory === 'all'
                ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100 font-semibold'
                : 'border-slate-800 bg-[#040914]/80 text-slate-400 hover:text-cyan-200'
            }`}
          >
            Alle ({counts.all})
          </button>
          {(Object.keys(CATEGORY_META) as IdeaCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = filterCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  tronSounds.playTick();
                  setFilterCategory(cat);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
                  active
                    ? meta.badgeClass
                    : 'border-slate-800 bg-[#040914]/80 text-slate-400 hover:text-cyan-200'
                }`}
              >
                {meta.icon}
                <span>
                  {meta.plural} ({counts[cat]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg border border-cyan-500/30 bg-[#020610]">
            <button
              type="button"
              onClick={() => {
                tronSounds.playTick(720);
                setViewMode('list');
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono-code transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'text-slate-400 hover:text-cyan-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Liste</span>
            </button>
            <button
              type="button"
              onClick={() => {
                tronSounds.playTick(760);
                setViewMode('mindmap');
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono-code transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'mindmap'
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'text-slate-400 hover:text-cyan-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Mindmap</span>
            </button>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ideen durchsuchen..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-cyan-500/25 bg-[#040914]/90 text-xs font-mono-code text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Ideas View: Mindmap or Card Grid */}
      {viewMode === 'mindmap' ? (
        <IdeasMindmap
          ideas={ideas}
          positions={positions}
          links={links}
          highlightedIds={highlightedIds}
          onUpdatePosition={handleUpdatePosition}
          onAutoArrange={handleAutoArrange}
          onAddLink={handleAddLink}
          onUpdateLinkType={handleUpdateLinkType}
          onDeleteLink={handleDeleteLink}
          onCycleStatus={handleCycleStatus}
        />
      ) : filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#040914]/70 p-8 text-center text-xs font-mono-code text-slate-400">
          Keine passenden Ideen gefunden. Lege oben einfach eine neue Idee an!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-6">
          {filteredIdeas.map((idea) => {
            const catMeta = CATEGORY_META[idea.category];
            const statusMeta = STATUS_META[idea.status];
            const isEditing = editingId === idea.id;

            return (
              <div
                key={idea.id}
                className="rounded-xl border border-cyan-500/25 bg-[#050b18]/90 p-4 flex flex-col gap-2.5 hover:border-cyan-400/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono-code border ${catMeta.badgeClass}`}
                  >
                    {catMeta.icon}
                    <span>{catMeta.label}</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(idea.id)}
                      title="Status umschalten (Idee → Geplant → Eingebaut)"
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono-code border transition-colors cursor-pointer ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </button>
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(idea)}
                        title="Bearbeiten"
                        className="p-1 rounded-md border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteIdea(idea.id)}
                      title="Entfernen"
                      className="p-1 rounded-md border border-slate-800 text-slate-400 hover:text-pink-400 hover:border-pink-500/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex flex-wrap gap-1">
                      {(Object.keys(CATEGORY_META) as IdeaCategory[]).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setEditCategory(cat)}
                          className={`px-2 py-0.5 rounded text-[11px] font-mono-code border cursor-pointer ${
                            editCategory === cat
                              ? CATEGORY_META[cat].badgeClass
                              : 'border-slate-800 text-slate-400'
                          }`}
                        >
                          {CATEGORY_META[cat].label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-[#02050d] text-sm font-mono-code text-white focus:outline-none focus:border-cyan-400"
                    />
                    <textarea
                      rows={2}
                      value={editDetails}
                      onChange={(e) => setEditDetails(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-[#02050d] text-xs font-mono-code text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 text-xs font-mono-code text-slate-300 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Abbrechen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(idea.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-400 text-black font-bold text-xs font-mono-code cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Speichern</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-sm font-orbitron font-bold text-white leading-snug">
                      {idea.title}
                    </h3>
                    <p className="text-xs font-mono-code text-slate-300/90 mt-1 leading-relaxed">
                      {idea.details}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
