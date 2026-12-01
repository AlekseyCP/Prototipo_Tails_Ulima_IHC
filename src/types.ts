export type AppScreen =
  | 'onboarding'
  | 'explore'
  | 'scan'
  | 'reading'
  | 'qr-codes'
  | 'detail'
  | 'route'
  | 'anchor'
  | 'write'
  | 'published'
  | 'my-stories'
  | 'collaborative'
  | 'profile';

export type Category = 'Anécdotas' | 'Historia' | 'Leyendas' | 'Recuerdos';

export type Visibility = 'Público' | 'Solo mi grupo';

export type StoryStatus = 'publicada' | 'borrador';

export interface CampusLandmark {
  id: string;
  name: string;
  shortLabel: string;
  icon: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  detailSubtext: string;
  distanceMeters: number;
  tone: 'primary' | 'accent' | 'success' | 'outline';
}

/** Lugar del campus con un código QR físico. */
export interface CampusPlace {
  id: string;
  qrCode: string;
  name: string;
  shortLabel: string;
  icon: string;
  x: number;
  y: number;
  /** Dónde está pegado el QR físicamente. */
  hint: string;
}

export interface StoryFragment {
  id: string;
  placeName: string;
  shortPlace: string;
  icon: string;
  x: number;
  y: number;
  title: string;
  paragraphs: string[];
  author?: string;
  authorInitials?: string;
  avatarTone?: 'primary' | 'accent' | 'secondary';
}

export interface Story {
  id: string;
  title: string;
  category: Category;
  author: string;
  dateLabel: string;
  status: StoryStatus;
  visibility: Visibility;
  placeName: string;
  shortPlace: string;
  detailSubtext: string;
  distanceMeters: number;
  x: number;
  y: number;
  icon: string;
  fragments: StoryFragment[];
  routeSteps?: StoryFragment[];
  isCollaborative?: boolean;
  authorsCount?: number;
  isMine?: boolean;
}

export interface DraftStop {
  id: string;
  placeName: string;
  shortPlace: string;
  icon: string;
  x: number;
  y: number;
  title: string;
  body: string;
}
