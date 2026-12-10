import { AgeFilter, BadgeDef, KidProfile, MascotId, SavedDrawing } from '../types/aprendo';

const PROFILES_KEY = 'aprendo_kids_profiles_v1';
const ACTIVE_ID_KEY = 'aprendo_kids_active_profile_v1';

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'primer_trazo',
    title: 'Explorador de Letras',
    description: 'Completa tus primeras actividades en Lectoescritura.',
    world: 'lectoescritura',
    requirementText: '2 actividades de Lectoescritura',
  },
  {
    id: 'lector_curioso',
    title: 'Lector Curioso',
    description: 'Responde lecturas o resuelve sopas de letras.',
    world: 'lectoescritura',
    requirementText: '4 actividades de Lectoescritura',
  },
  {
    id: 'campeon_sumas',
    title: 'Mente Numérica',
    description: 'Domina números, sumas, restas y problemas.',
    world: 'matematicas',
    requirementText: '3 actividades de Matemáticas',
  },
  {
    id: 'maestro_pitagorico',
    title: 'Maestro Pitagórico',
    description: 'Practica las tablas de multiplicar en el Mural.',
    world: 'tablas',
    requirementText: '2 retos de Tablas',
  },
  {
    id: 'as_del_uno',
    title: 'As del UNO Matemático',
    description: 'Gana una partida completa de UNO de las 4 Operaciones.',
    world: 'uno',
    requirementText: '1 victoria en UNO',
  },
  {
    id: 'experto_fracciones',
    title: 'Maestro de Fracciones',
    description: 'Construye, compara y suma fracciones.',
    world: 'fracciones',
    requirementText: '2 actividades de Fracciones',
  },
  {
    id: 'cajero_don_pedro',
    title: 'Cajero de Don Pedro',
    description: 'Mide el tiempo, pesos, reglas y cobra en pesos colombianos.',
    world: 'medidas',
    requirementText: '2 actividades de Medidas y Tienda',
  },
  {
    id: 'estrella_aprendo',
    title: 'Graduado Aprendo Kids',
    description: 'Alcanza 25 estrellas para desbloquear tu diploma dorado.',
    world: 'general',
    requirementText: '25 estrellas acumuladas',
  },
];

export function createProfile(
  name: string,
  mascot: MascotId,
  ageGroup: Exclude<AgeFilter, 'all'>
): KidProfile {
  return {
    id: `kid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || 'Explorador',
    mascot,
    ageGroup,
    stars: 0,
    streak: 1,
    completedIds: [],
    unlockedBadges: [],
    unoWins: 0,
    savedDrawings: [],
    voiceEnabled: true,
    sfxEnabled: true,
    createdAt: new Date().toISOString(),
  };
}

export function loadProfiles(): KidProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as KidProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read issues
  }
  const starter = createProfile('Sofía', 'buho', '7-8');
  saveProfiles([starter]);
  setActiveProfileId(starter.id);
  return [starter];
}

export function saveProfiles(profiles: KidProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveProfileId(profiles: KidProfile[]): string {
  try {
    const saved = localStorage.getItem(ACTIVE_ID_KEY);
    if (saved && profiles.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore
  }
  return profiles[0]?.id ?? '';
}

export function setActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {
    // Ignore
  }
}

export function evaluateBadges(profile: KidProfile): string[] {
  const countPrefix = (prefix: string) =>
    profile.completedIds.filter((id) => id.startsWith(prefix)).length;

  const unlocked = new Set(profile.unlockedBadges);

  if (countPrefix('lecto_') >= 2) unlocked.add('primer_trazo');
  if (countPrefix('lecto_') >= 4) unlocked.add('lector_curioso');
  if (countPrefix('math_') >= 3) unlocked.add('campeon_sumas');
  if (countPrefix('tablas_') >= 2) unlocked.add('maestro_pitagorico');
  if (profile.unoWins >= 1 || countPrefix('uno_') >= 1) unlocked.add('as_del_uno');
  if (countPrefix('frac_') >= 2) unlocked.add('experto_fracciones');
  if (countPrefix('med_') >= 2) unlocked.add('cajero_don_pedro');
  if (profile.stars >= 25) unlocked.add('estrella_aprendo');

  return Array.from(unlocked);
}

export function awardProfileProgress(
  profile: KidProfile,
  activityId: string,
  starsEarned: number,
  isUnoWin = false
): KidProfile {
  const alreadyCompleted = profile.completedIds.includes(activityId);
  const completedIds = alreadyCompleted
    ? profile.completedIds
    : [...profile.completedIds, activityId];

  // Award full stars on first completion, +1 practice star on repeats
  const gained = alreadyCompleted ? Math.min(1, starsEarned) : starsEarned;

  const updated: KidProfile = {
    ...profile,
    stars: profile.stars + gained,
    streak: profile.streak + (alreadyCompleted ? 0 : 1),
    unoWins: profile.unoWins + (isUnoWin ? 1 : 0),
    completedIds,
  };
  updated.unlockedBadges = evaluateBadges(updated);
  return updated;
}

export function saveArtworkToProfile(
  profile: KidProfile,
  drawing: Omit<SavedDrawing, 'id' | 'createdAt'>
): KidProfile {
  const nextDrawing: SavedDrawing = {
    ...drawing,
    id: `art_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const savedDrawings = [nextDrawing, ...profile.savedDrawings].slice(0, 12);
  return {
    ...profile,
    savedDrawings,
  };
}
