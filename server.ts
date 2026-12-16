import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const IDEAS_FILE = path.resolve(process.cwd(), 'src/data/gameIdeas.json');

const VALID_CATEGORIES = new Set(['item', 'story', 'dialogue', 'interaction']);
const VALID_STATUSES = new Set(['idea', 'planned', 'done']);
const VALID_LINK_TYPES = new Set(['combines', 'leads_to', 'unlocks', 'relates']);

interface SanitizedBundle {
  updatedAt: number;
  ideas: Array<{
    id: string;
    category: string;
    title: string;
    details: string;
    status: string;
    createdAt: number;
  }>;
  positions: Record<string, { x: number; y: number }>;
  links: Array<{
    id: string;
    fromId: string;
    toId: string;
    type: string;
  }>;
}

function sanitizeBundle(raw: unknown): SanitizedBundle | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.ideas)) return null;

  const ideas = obj.ideas
    .slice(0, 300)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const record = item as Record<string, unknown>;
      const id = typeof record.id === 'string' ? record.id.trim().slice(0, 80) : '';
      const title = typeof record.title === 'string' ? record.title.trim().slice(0, 160) : '';
      if (!id || !title) return null;

      const category =
        typeof record.category === 'string' && VALID_CATEGORIES.has(record.category)
          ? record.category
          : 'item';
      const status =
        typeof record.status === 'string' && VALID_STATUSES.has(record.status)
          ? record.status
          : 'idea';
      const details =
        typeof record.details === 'string'
          ? record.details.trim().slice(0, 800)
          : 'Noch keine Zusatznotiz hinterlegt.';
      const createdAt =
        typeof record.createdAt === 'number' && Number.isFinite(record.createdAt)
          ? record.createdAt
          : Date.now();

      return { id, category, title, details, status, createdAt };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const validIds = new Set(ideas.map((i) => i.id));
  const positions: Record<string, { x: number; y: number }> = {};

  if (obj.positions && typeof obj.positions === 'object') {
    for (const [id, pos] of Object.entries(obj.positions as Record<string, unknown>)) {
      if (!validIds.has(id) || !pos || typeof pos !== 'object') continue;
      const p = pos as Record<string, unknown>;
      if (typeof p.x === 'number' && Number.isFinite(p.x) && typeof p.y === 'number' && Number.isFinite(p.y)) {
        positions[id] = {
          x: Math.max(0, Math.min(2400, Math.round(p.x))),
          y: Math.max(0, Math.min(2400, Math.round(p.y))),
        };
      }
    }
  }

  const links: SanitizedBundle['links'] = [];
  if (Array.isArray(obj.links)) {
    for (const link of obj.links.slice(0, 600)) {
      if (!link || typeof link !== 'object') continue;
      const l = link as Record<string, unknown>;
      const id = typeof l.id === 'string' ? l.id.trim().slice(0, 80) : '';
      const fromId = typeof l.fromId === 'string' ? l.fromId.trim() : '';
      const toId = typeof l.toId === 'string' ? l.toId.trim() : '';
      const type =
        typeof l.type === 'string' && VALID_LINK_TYPES.has(l.type) ? l.type : 'relates';
      if (id && validIds.has(fromId) && validIds.has(toId) && fromId !== toId) {
        links.push({ id, fromId, toId, type });
      }
    }
  }

  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt)
      ? obj.updatedAt
      : Date.now();

  return { updatedAt, ideas, positions, links };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/ideas', async (_req, res) => {
    try {
      const content = await fs.readFile(IDEAS_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      res.json(parsed);
    } catch {
      res.status(500).json({ error: 'Ideen-Datei konnte nicht gelesen werden.' });
    }
  });

  app.post('/api/ideas', async (req, res) => {
    const sanitized = sanitizeBundle(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Ungültiges Ideen-Format.' });
      return;
    }

    const payload: SanitizedBundle = {
      ...sanitized,
      updatedAt: Date.now(),
    };

    try {
      await fs.writeFile(IDEAS_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf-8');
      res.json({ ok: true, updatedAt: payload.updatedAt });
    } catch {
      res.status(500).json({ error: 'Ideen-Datei konnte nicht gespeichert werden.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
