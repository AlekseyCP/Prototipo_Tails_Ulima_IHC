import fs from 'fs';
import path from 'path';
import { INITIAL_COLLABORATIVE_STORY, INITIAL_STORIES } from '../src/data/initialData';
import type { Story } from '../src/types';

/**
 * Base de datos mínima en un archivo JSON (server/data/db.json).
 * Suficiente para el prototipo y las pruebas de usabilidad: no requiere instalar
 * ningún motor de base de datos. Se crea con los datos semilla la primera vez.
 */
export interface StoredStory extends Story {
  /** Id anónimo del dispositivo que creó la historia (no es un dato personal). */
  ownerId?: string;
  createdAt: string;
  updatedAt: string;
}

/** Lectura en curso de un dispositivo: qué historia y hasta qué fragmento desbloqueó con QR. */
export interface ReadingProgress {
  storyId: string;
  /** Índice del último fragmento desbloqueado (0 = el primero). */
  unlockedIndex: number;
  startedAt: string;
  updatedAt: string;
}

interface DbShape {
  stories: StoredStory[];
  collaborative: StoredStory;
  /** Lectura en curso por dispositivo (clientId → progreso). */
  progress: Record<string, ReadingProgress>;
  /** Historias que cada dispositivo terminó de leer. */
  completed: Record<string, string[]>;
}

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_OWNER = 'seed';

function seed(): DbShape {
  const now = new Date().toISOString();
  return {
    stories: INITIAL_STORIES.map((s) => ({
      ...s,
      ownerId: s.isMine ? SEED_OWNER : undefined,
      createdAt: now,
      updatedAt: now,
    })),
    collaborative: { ...INITIAL_COLLABORATIVE_STORY, ownerId: SEED_OWNER, createdAt: now, updatedAt: now },
    progress: {},
    completed: {},
  };
}

let cache: DbShape | null = null;

function load(): DbShape {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DbShape;
    cache.progress ??= {};
    cache.completed ??= {};
  } catch {
    cache = seed();
    persist();
  }
  return cache;
}

function persist(): void {
  if (!cache) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

export const db = {
  listStories(): StoredStory[] {
    return load().stories;
  },
  getStory(id: string): StoredStory | undefined {
    return load().stories.find((s) => s.id === id);
  },
  upsertStory(story: StoredStory): StoredStory {
    const data = load();
    const idx = data.stories.findIndex((s) => s.id === story.id);
    if (idx >= 0) data.stories[idx] = story;
    else data.stories.unshift(story);
    persist();
    return story;
  },
  deleteStory(id: string): boolean {
    const data = load();
    const before = data.stories.length;
    data.stories = data.stories.filter((s) => s.id !== id);
    persist();
    return data.stories.length < before;
  },
  getCollaborative(): StoredStory {
    return load().collaborative;
  },
  saveCollaborative(story: StoredStory): StoredStory {
    load().collaborative = story;
    persist();
    return story;
  },
  getProgress(clientId: string): ReadingProgress | undefined {
    return load().progress[clientId];
  },
  setProgress(clientId: string, progress: ReadingProgress | null): void {
    const data = load();
    if (progress) data.progress[clientId] = progress;
    else delete data.progress[clientId];
    persist();
  },
  getCompleted(clientId: string): string[] {
    return load().completed[clientId] ?? [];
  },
  markCompleted(clientId: string, storyId: string): void {
    const data = load();
    const list = data.completed[clientId] ?? [];
    if (!list.includes(storyId)) data.completed[clientId] = [...list, storyId];
    persist();
  },
  /** Restaura los datos semilla (útil entre una sesión de prueba y otra). */
  reset(): void {
    cache = seed();
    persist();
  },
};
