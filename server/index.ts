import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { CAMPUS_PLACES } from '../src/data/initialData';
import type { Category, StoryFragment, Visibility } from '../src/types';
import { db, StoredStory } from './db';

/**
 * Backend de TailsUlima.
 *  - API REST en /api (historias, historia colaborativa, lugares y lectura de QR).
 *  - En desarrollo monta Vite como middleware (un solo puerto para todo).
 *  - En producción sirve la carpeta dist/.
 */

const PORT = Number(process.env.PORT ?? 3000);
const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

const CATEGORIES: Category[] = ['Anécdotas', 'Historia', 'Leyendas', 'Recuerdos'];
const VISIBILITIES: Visibility[] = ['Público', 'Solo mi grupo'];

const app = express();
app.use(express.json({ limit: '200kb' }));

// ---------- helpers ----------

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const str = (v: unknown, field: string, max = 4000): string => {
  if (typeof v !== 'string') throw new HttpError(400, `El campo "${field}" debe ser texto.`);
  if (v.length > max) throw new HttpError(400, `El campo "${field}" es demasiado largo.`);
  return v;
};
const num = (v: unknown, field: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new HttpError(400, `El campo "${field}" debe ser numérico.`);
  return v;
};

function parseFragment(raw: any, idx: number): StoryFragment {
  if (!raw || typeof raw !== 'object') throw new HttpError(400, `Fragmento ${idx + 1} inválido.`);
  const paragraphs = Array.isArray(raw.paragraphs) ? raw.paragraphs : [];
  return {
    id: str(raw.id, 'fragment.id', 100),
    placeName: str(raw.placeName, 'fragment.placeName', 120),
    shortPlace: str(raw.shortPlace, 'fragment.shortPlace', 60),
    icon: str(raw.icon, 'fragment.icon', 60),
    x: num(raw.x, 'fragment.x'),
    y: num(raw.y, 'fragment.y'),
    title: str(raw.title ?? '', 'fragment.title', 200),
    paragraphs: paragraphs.map((p: unknown) => str(p, 'fragment.paragraphs', 4000)),
    ...(raw.author ? { author: str(raw.author, 'fragment.author', 60) } : {}),
    ...(raw.authorInitials ? { authorInitials: str(raw.authorInitials, 'fragment.authorInitials', 4) } : {}),
    ...(raw.avatarTone ? { avatarTone: raw.avatarTone } : {}),
  };
}

/** Valida y normaliza una historia recibida del cliente. */
function parseStory(raw: any, ownerId: string | undefined, existing?: StoredStory): StoredStory {
  if (!raw || typeof raw !== 'object') throw new HttpError(400, 'Cuerpo inválido.');
  const category = raw.category as Category;
  if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Categoría inválida.');
  const visibility = raw.visibility as Visibility;
  if (!VISIBILITIES.includes(visibility)) throw new HttpError(400, 'Visibilidad inválida.');
  if (raw.status !== 'publicada' && raw.status !== 'borrador') throw new HttpError(400, 'Estado inválido.');
  if (!Array.isArray(raw.fragments) || raw.fragments.length === 0 || raw.fragments.length > 20) {
    throw new HttpError(400, 'La historia debe tener entre 1 y 20 fragmentos.');
  }
  const fragments = raw.fragments.map(parseFragment);
  const routeSteps = Array.isArray(raw.routeSteps) ? raw.routeSteps.map(parseFragment) : undefined;
  const now = new Date().toISOString();

  return {
    id: str(raw.id, 'id', 100),
    title: str(raw.title, 'title', 200).trim() || 'Historia sin título',
    category,
    author: str(raw.author, 'author', 60),
    dateLabel: str(raw.dateLabel ?? 'Hoy', 'dateLabel', 40),
    status: raw.status,
    visibility,
    placeName: str(raw.placeName, 'placeName', 120),
    shortPlace: str(raw.shortPlace, 'shortPlace', 60),
    detailSubtext: str(raw.detailSubtext ?? '', 'detailSubtext', 200),
    distanceMeters: 0,
    x: num(raw.x, 'x'),
    y: num(raw.y, 'y'),
    icon: str(raw.icon, 'icon', 60),
    fragments,
    routeSteps: routeSteps && routeSteps.length > 1 ? routeSteps : undefined,
    isMine: false,
    ownerId: existing?.ownerId ?? ownerId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

/** Id anónimo del dispositivo enviado en la cabecera X-Client-Id. */
const clientIdOf = (req: Request): string | undefined => {
  const id = req.header('x-client-id');
  return id && /^[\w-]{6,64}$/.test(id) ? id : undefined;
};

/** Lo que ve el cliente: oculta ownerId y marca isMine para quien la creó. */
function toPublic(story: StoredStory, clientId: string | undefined) {
  const { ownerId, ...rest } = story;
  return { ...rest, isMine: Boolean(ownerId && (ownerId === clientId || ownerId === 'seed')) };
}

const storyTouchesPlace = (story: StoredStory, placeName: string) =>
  story.placeName === placeName ||
  story.fragments.some((f) => f.placeName === placeName) ||
  (story.routeSteps ?? []).some((f) => f.placeName === placeName);

/** Acepta "ULIMA-JARDIN", "TAILSULIMA:ULIMA-JARDIN", o una URL con ?qr=ULIMA-JARDIN. */
export function normalizeQrPayload(payload: string): string {
  const text = payload.trim();
  try {
    const url = new URL(text);
    const fromQuery = url.searchParams.get('qr');
    if (fromQuery) return fromQuery.trim().toUpperCase();
  } catch {
    // no es una URL
  }
  return text.replace(/^TAILSULIMA:/i, '').trim().toUpperCase();
}

const findPlaceByQr = (code: string) =>
  CAMPUS_PLACES.find((p) => p.qrCode === normalizeQrPayload(code) || p.id === code.toLowerCase());

// ---------- rutas ----------

const api = express.Router();

api.get('/health', (_req, res) => {
  res.json({ ok: true, stories: db.listStories().length, time: new Date().toISOString() });
});

/** Lugares con QR y cuántas historias publicadas tiene cada uno. */
api.get('/places', (_req, res) => {
  const published = db.listStories().filter((s) => s.status === 'publicada');
  res.json(
    CAMPUS_PLACES.map((p) => ({
      ...p,
      storyCount: published.filter((s) => storyTouchesPlace(s, p.name)).length,
    }))
  );
});

// ---------- lectura por QR ----------
//
// Flujo acordado en clase (reemplaza al GPS):
//  1. El usuario escanea el QR de un lugar → se listan las historias que EMPIEZAN ahí.
//  2. Elige una → se desbloquea el fragmento 1 y se le dice a qué lugar ir después.
//  3. En el siguiente lugar escanea su QR → se desbloquea el siguiente fragmento, y así
//     hasta terminar la historia.
//  4. En cualquier momento puede "Dejar de leer" y vuelve a empezar de cero.

const placeOfFragment = (f: StoryFragment) => CAMPUS_PLACES.find((p) => p.name === f.placeName);

/** Todas las historias legibles (publicadas y públicas) más la colaborativa. */
const readableStories = (): StoredStory[] => [
  ...db.listStories().filter((s) => s.status === 'publicada' && s.visibility === 'Público'),
  db.getCollaborative(),
];

const findReadableStory = (id: string) => readableStories().find((s) => s.id === id);

/** Historias cuyo primer fragmento está en ese lugar. */
const storiesStartingAt = (placeName: string, clientId: string | undefined) =>
  readableStories()
    .filter((s) => s.fragments.length > 0 && s.fragments[0].placeName === placeName)
    .map((s) => toPublic(s, clientId));

function readingView(clientId: string) {
  const progress = db.getProgress(clientId);
  const story = progress ? findReadableStory(progress.storyId) : undefined;
  if (!progress || !story) {
    if (progress) db.setProgress(clientId, null); // la historia ya no existe
    return { reading: null, completed: db.getCompleted(clientId) };
  }
  const next = story.fragments[progress.unlockedIndex + 1];
  return {
    reading: {
      story: toPublic(story, clientId),
      unlockedIndex: progress.unlockedIndex,
      totalFragments: story.fragments.length,
      nextPlace: next ? placeOfFragment(next) ?? null : null,
      startedAt: progress.startedAt,
    },
    completed: db.getCompleted(clientId),
  };
}

const requireClient = (req: Request): string => {
  const id = clientIdOf(req);
  if (!id) throw new HttpError(400, 'Falta la cabecera X-Client-Id.');
  return id;
};

/** Consulta simple de un QR: el lugar y las historias que empiezan ahí. */
api.get('/qr/:code', (req, res) => {
  const place = findPlaceByQr(req.params.code);
  if (!place) throw new HttpError(404, 'Este código QR no pertenece a TailsUlima.');
  res.json({ place, stories: storiesStartingAt(place.name, clientIdOf(req)) });
});

/** Lectura en curso del dispositivo (o null). */
api.get('/reading', (req, res) => {
  res.json(readingView(requireClient(req)));
});

/**
 * Procesa un QR escaneado según el estado de lectura del dispositivo.
 * Respuestas (campo "kind"):
 *  - start-options : no hay lectura en curso → historias que empiezan aquí.
 *  - advanced      : era el siguiente punto → se desbloqueó el siguiente fragmento.
 *  - finished      : era el último punto → historia terminada.
 *  - same-place    : volvió a escanear el punto actual.
 *  - wrong-place   : escaneó un lugar que no es el siguiente de su historia.
 */
api.post('/reading/scan', (req, res) => {
  const clientId = requireClient(req);
  const payload = str(req.body?.payload, 'payload', 500);
  const place = findPlaceByQr(payload);
  if (!place) throw new HttpError(404, 'Este código QR no pertenece a TailsUlima.');

  const view = readingView(clientId);
  const startingHere = storiesStartingAt(place.name, clientId);

  if (!view.reading) {
    res.json({ kind: 'start-options', place, stories: startingHere });
    return;
  }

  const progress = db.getProgress(clientId)!;
  const story = findReadableStory(progress.storyId)!;
  const current = story.fragments[progress.unlockedIndex];
  const next = story.fragments[progress.unlockedIndex + 1];

  if (next && next.placeName === place.name) {
    const unlockedIndex = progress.unlockedIndex + 1;
    const isLast = unlockedIndex === story.fragments.length - 1;
    if (isLast) {
      db.setProgress(clientId, null);
      db.markCompleted(clientId, story.id);
      res.json({ kind: 'finished', place, story: toPublic(story, clientId), unlockedIndex });
      return;
    }
    db.setProgress(clientId, { ...progress, unlockedIndex, updatedAt: new Date().toISOString() });
    res.json({ kind: 'advanced', place, ...readingView(clientId) });
    return;
  }

  if (current?.placeName === place.name) {
    res.json({ kind: 'same-place', place, ...view });
    return;
  }

  res.json({ kind: 'wrong-place', place, stories: startingHere, ...view });
});

/** Empezar a leer una historia (desde el QR del lugar donde empieza). */
api.post('/reading/start', (req, res) => {
  const clientId = requireClient(req);
  const storyId = str(req.body?.storyId, 'storyId', 100);
  const story = findReadableStory(storyId);
  if (!story) throw new HttpError(404, 'Historia no encontrada.');
  if (req.body?.payload) {
    const place = findPlaceByQr(String(req.body.payload));
    if (!place || story.fragments[0]?.placeName !== place.name) {
      throw new HttpError(409, 'Esta historia no empieza en el lugar que escaneaste.');
    }
  }
  const now = new Date().toISOString();
  if (story.fragments.length === 1) {
    // Historia de un solo fragmento: se lee completa en el acto.
    db.setProgress(clientId, null);
    db.markCompleted(clientId, story.id);
    res.json({ kind: 'finished', story: toPublic(story, clientId), unlockedIndex: 0 });
    return;
  }
  db.setProgress(clientId, { storyId, unlockedIndex: 0, startedAt: now, updatedAt: now });
  res.json({ kind: 'started', ...readingView(clientId) });
});

/** "Dejar de leer": cancela la lectura en curso y se empieza de cero. */
api.delete('/reading', (req, res) => {
  db.setProgress(requireClient(req), null);
  res.json({ reading: null });
});

/**
 * Lista de historias: todas las publicadas + los borradores del propio dispositivo.
 * Filtros opcionales: ?place=Jardín Central&category=Leyendas
 */
api.get('/stories', (req, res) => {
  const clientId = clientIdOf(req);
  const { place, category } = req.query as { place?: string; category?: string };
  const stories = db
    .listStories()
    .filter((s) => s.status === 'publicada' || (s.ownerId && (s.ownerId === clientId || s.ownerId === 'seed')))
    .filter((s) => !place || storyTouchesPlace(s, place))
    .filter((s) => !category || s.category === category)
    .map((s) => toPublic(s, clientId));
  res.json(stories);
});

api.get('/stories/:id', (req, res) => {
  const story = db.getStory(req.params.id);
  if (!story) throw new HttpError(404, 'Historia no encontrada.');
  res.json(toPublic(story, clientIdOf(req)));
});

const canEdit = (story: StoredStory, clientId: string | undefined) =>
  !story.ownerId || story.ownerId === 'seed' || story.ownerId === clientId;

/** Crear o actualizar (upsert) una historia. */
api.put('/stories/:id', (req, res) => {
  const clientId = clientIdOf(req);
  const existing = db.getStory(req.params.id);
  if (existing && !canEdit(existing, clientId)) throw new HttpError(403, 'No puedes editar esta historia.');
  const story = parseStory({ ...req.body, id: req.params.id }, clientId, existing);
  db.upsertStory(story);
  res.status(existing ? 200 : 201).json(toPublic(story, clientId));
});

api.post('/stories', (req, res) => {
  const clientId = clientIdOf(req);
  const id = typeof req.body?.id === 'string' ? req.body.id : `historia-${Date.now()}`;
  if (db.getStory(id)) throw new HttpError(409, 'Ya existe una historia con ese id.');
  const story = parseStory({ ...req.body, id }, clientId);
  db.upsertStory(story);
  res.status(201).json(toPublic(story, clientId));
});

api.delete('/stories/:id', (req, res) => {
  const existing = db.getStory(req.params.id);
  if (!existing) throw new HttpError(404, 'Historia no encontrada.');
  if (!canEdit(existing, clientIdOf(req))) throw new HttpError(403, 'No puedes borrar esta historia.');
  db.deleteStory(req.params.id);
  res.status(204).end();
});

api.get('/collaborative', (req, res) => {
  res.json(toPublic(db.getCollaborative(), clientIdOf(req)));
});

/** Sumar un fragmento a la historia colaborativa. */
api.post('/collaborative/fragments', (req, res) => {
  const fragment = parseFragment(req.body, 0);
  if (fragment.paragraphs.join('').trim() === '') throw new HttpError(400, 'El fragmento está vacío.');
  const current = db.getCollaborative();
  const fragments = [...current.fragments, fragment];
  const authors = new Set(fragments.map((f) => f.author).filter(Boolean));
  const updated: StoredStory = {
    ...current,
    fragments,
    routeSteps: fragments,
    authorsCount: authors.size,
    detailSubtext: `${fragments.length} puntos del campus`,
    updatedAt: new Date().toISOString(),
  };
  db.saveCollaborative(updated);
  res.status(201).json(toPublic(updated, clientIdOf(req)));
});

/** Restaurar datos semilla entre sesiones de prueba con participantes. */
api.post('/admin/reset', (_req, res) => {
  db.reset();
  res.json({ ok: true });
});

api.use((_req, _res, next) => next(new HttpError(404, 'Ruta de API no encontrada.')));

app.use('/api', api);

app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

// ---------- frontend ----------

async function start() {
  if (isProd) {
    const dist = path.resolve(process.cwd(), 'dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TailsUlima escuchando en http://localhost:${PORT}  (API en /api, modo ${isProd ? 'producción' : 'desarrollo'})`);
    if (!fs.existsSync(path.resolve(process.cwd(), 'server', 'data', 'db.json'))) {
      console.log('Base de datos creada con los datos semilla en server/data/db.json');
    }
  });
}

start();
