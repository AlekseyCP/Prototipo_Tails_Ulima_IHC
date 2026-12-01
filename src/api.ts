import { CampusPlace, Story, StoryFragment } from './types';

/**
 * Cliente de la API del backend (server/index.ts).
 * Cada dispositivo tiene un id anónimo (no es un dato personal) para saber
 * qué historias y borradores le pertenecen.
 */

const CLIENT_ID_KEY = 'tailsulima_client_id_v1';

function getClientId(): string {
  try {
    let id = window.localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = `dev-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      window.localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return 'dev-anonimo';
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Id': getClientId(),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor.');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body?.error ?? `Error ${res.status}`);
  return body as T;
}

export interface QrLookupResult {
  place: CampusPlace;
  stories: Story[];
}

/** Lectura en curso (se desbloquea un fragmento por cada QR escaneado). */
export interface ActiveReading {
  story: Story;
  unlockedIndex: number;
  totalFragments: number;
  nextPlace: CampusPlace | null;
  startedAt: string;
}

export interface ReadingState {
  reading: ActiveReading | null;
  completed: string[];
}

export type ScanResult =
  | { kind: 'start-options'; place: CampusPlace; stories: Story[] }
  | ({ kind: 'advanced'; place: CampusPlace } & ReadingState)
  | { kind: 'finished'; place: CampusPlace; story: Story; unlockedIndex: number }
  | ({ kind: 'same-place'; place: CampusPlace } & ReadingState)
  | ({ kind: 'wrong-place'; place: CampusPlace; stories: Story[] } & ReadingState);

export type StartResult =
  | ({ kind: 'started' } & ReadingState)
  | { kind: 'finished'; story: Story; unlockedIndex: number };

export type PlaceWithCount = CampusPlace & { storyCount: number };

export const api = {
  listStories: () => request<Story[]>('/stories'),
  saveStory: (story: Story) =>
    request<Story>(`/stories/${encodeURIComponent(story.id)}`, {
      method: 'PUT',
      body: JSON.stringify(story),
    }),
  deleteStory: (id: string) =>
    request<void>(`/stories/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getCollaborative: () => request<Story>('/collaborative'),
  addCollaborativeFragment: (fragment: StoryFragment) =>
    request<Story>('/collaborative/fragments', {
      method: 'POST',
      body: JSON.stringify(fragment),
    }),
  listPlaces: () => request<PlaceWithCount[]>('/places'),
  lookupQr: (payload: string) =>
    request<QrLookupResult>(`/qr/${encodeURIComponent(payload)}`),
  getReading: () => request<ReadingState>('/reading'),
  scan: (payload: string) =>
    request<ScanResult>('/reading/scan', { method: 'POST', body: JSON.stringify({ payload }) }),
  startReading: (storyId: string, payload?: string) =>
    request<StartResult>('/reading/start', {
      method: 'POST',
      body: JSON.stringify({ storyId, payload }),
    }),
  stopReading: () => request<{ reading: null }>('/reading', { method: 'DELETE' }),
  resetDemoData: () => request<{ ok: boolean }>('/admin/reset', { method: 'POST' }),
};

/** URL que va dentro de cada QR impreso: abre la app directo en ese lugar. */
export function qrUrlFor(place: CampusPlace): string {
  return `${window.location.origin}/?qr=${encodeURIComponent(place.qrCode)}`;
}
