import React, { useState, useEffect, useMemo } from 'react';
import { tronSounds } from '../utils/soundEffects';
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

const STORAGE_KEY = 'neongrid_ideas_container_v1';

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
      // Ignore storage read errors and fall back to initial ideas
    }
    return INITIAL_IDEAS;
  });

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    } catch {
      // Ignore quota errors
    }
  }, [ideas]);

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
    if (editingId === id) setEditingId(null);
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

  const handleResetDefaults = () => {
    if (!confirmReset) {
      tronSounds.playTick(620);
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    tronSounds.playHologramBoot();
    setIdeas(INITIAL_IDEAS);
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
              Sammelbox für Gegenstände, Handlung, Dialoge &amp; Interaktionen · Lokal gespeichert
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border border-cyan-500/40 bg-cyan-950/40 text-cyan-200 hover:border-cyan-400 transition-colors cursor-pointer"
          >
            {copiedNotice ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedNotice ? 'Kopiert!' : 'Liste kopieren'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code border transition-colors cursor-pointer ${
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

        <div className="relative w-full sm:w-64">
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

      {/* Ideas Grid */}
      {filteredIdeas.length === 0 ? (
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
