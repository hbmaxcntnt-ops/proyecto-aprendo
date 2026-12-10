export type AgeFilter = 'all' | '4-6' | '7-8' | '9-11';

export type WorldId =
  | 'lectoescritura'
  | 'matematicas'
  | 'tablas'
  | 'uno'
  | 'fracciones'
  | 'medidas';

export type AppView =
  | 'hub'
  | 'world'
  | 'achievements'
  | 'workbooks';

export type MascotId = 'buho' | 'abeja' | 'tortuga' | 'leon' | 'ballena' | 'oso';

export interface SavedDrawing {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: string;
}

export interface KidProfile {
  id: string;
  name: string;
  mascot: MascotId;
  ageGroup: Exclude<AgeFilter, 'all'>;
  stars: number;
  points?: number;
  streak: number;
  completedIds: string[];
  unlockedBadges: string[];
  unoWins: number;
  savedDrawings: SavedDrawing[];
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  musicEnabled?: boolean;
  reducedMotion?: boolean;
  preferredVoiceName?: string;
  createdAt: string;
}

export interface LevelInfo {
  level: number;
  title: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  badgeBg: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  world: WorldId | 'general';
  requirementText: string;
}

export interface WorkbookPdf {
  id: WorldId;
  title: string;
  subtitle: string;
  ageLabel: string;
  pagesLabel: string;
  fileUrl: string;
}
