import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Edit3,
  Star,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AchievementsView } from './components/AchievementsView';
import { MascotSvg, WorldIllustration } from './components/MascotSvg';
import { ProfileModal } from './components/ProfileModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { SettingsModal } from './components/SettingsModal';
import { WorkbooksView } from './components/WorkbooksView';
import { WORLDS_CATALOG } from './data/worlds';
import { AgeFilter, AppView, KidProfile, MascotId, WorldId } from './types/aprendo';
import {
  playClickSound,
  playSfx,
  setBackgroundMusic,
  setPreferredVoiceName,
  speakSpanish,
  stopSpeaking,
} from './utils/audio';
import {
  awardProfileProgress,
  BADGE_DEFINITIONS,
  createProfile,
  getActiveProfileId,
  getLevelForProgress,
  getProfilePoints,
  loadProfiles,
  saveArtworkToProfile,
  saveProfiles,
  setActiveProfileId,
  TOTAL_MODULES_COUNT,
} from './utils/storage';
import { FraccionesWorld } from './worlds/FraccionesWorld';
import { LectoescrituraWorld } from './worlds/LectoescrituraWorld';
import { MatematicasWorld } from './worlds/MatematicasWorld';
import { MedidasWorld } from './worlds/MedidasWorld';
import { TablasWorld } from './worlds/TablasWorld';
import { UnoWorld } from './worlds/UnoWorld';

const WORLD_PREFIX: Record<WorldId, string> = {
  lectoescritura: 'lecto_',
  matematicas: 'math_',
  tablas: 'tablas_',
  uno: 'uno_',
  fracciones: 'frac_',
  medidas: 'med_',
};

const NAV_ITEMS: Array<{ id: 'hub' | 'uno' | 'achievements' | 'workbooks'; label: string }> = [
  { id: 'hub', label: 'Mundos' },
  { id: 'uno', label: 'UNO' },
  { id: 'achievements', label: 'Logros' },
  { id: 'workbooks', label: 'Cuadernos' },
];

export default function App() {
  const [profiles, setProfiles] = useState<KidProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => getActiveProfileId(loadProfiles()));
  const [view, setView] = useState<AppView>('hub');
  const [activeWorldId, setActiveWorldId] = useState<WorldId>('lectoescritura');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeId) || profiles[0],
    [profiles, activeId]
  );

  useEffect(() => {
    setPreferredVoiceName(activeProfile?.preferredVoiceName);
  }, [activeProfile?.preferredVoiceName]);

  useEffect(() => {
    setBackgroundMusic(
      Boolean(activeProfile?.musicEnabled && activeProfile?.sfxEnabled)
    );
    return () => setBackgroundMusic(false);
  }, [activeProfile?.musicEnabled, activeProfile?.sfxEnabled]);

  const updateActiveProfile = (updater: (p: KidProfile) => KidProfile) => {
    setProfiles((prev) => {
      const next = prev.map((p) => (p.id === activeProfile.id ? updater(p) : p));
      saveProfiles(next);
      return next;
    });
  };

  const handleAward = (activityId: string, stars: number, isUnoWin = false) => {
    updateActiveProfile((p) => awardProfileProgress(p, activityId, stars, isUnoWin));
    if (!activeProfile.reducedMotion && stars > 0) {
      confetti({
        particleCount: isUnoWin ? 90 : 38,
        spread: isUnoWin ? 85 : 60,
        origin: { y: 0.72 },
      });
    }
  };

  const handleSaveDrawing = (title: string, dataUrl: string) => {
    updateActiveProfile((p) => saveArtworkToProfile(p, { title, dataUrl }));
  };

  const navigateView = (nextView: AppView) => {
    stopSpeaking();
    playClickSound(activeProfile.sfxEnabled);
    setView(nextView);
    window.scrollTo({
      top: 0,
      behavior: activeProfile.reducedMotion ? 'auto' : 'smooth',
    });
  };

  const openWorld = (worldId: WorldId) => {
    stopSpeaking();
    setActiveWorldId(worldId);
    setView('world');
    playSfx('pop', activeProfile.sfxEnabled);
    window.scrollTo({
      top: 0,
      behavior: activeProfile.reducedMotion ? 'auto' : 'smooth',
    });
  };

  const visibleWorlds = useMemo(() => {
    if (ageFilter === 'all') return WORLDS_CATALOG;
    return WORLDS_CATALOG.filter((w) => w.ageGroups.includes(ageFilter));
  }, [ageFilter]);

  const activeWorldMeta = WORLDS_CATALOG.find((w) => w.id === activeWorldId)!;

  const profilePoints = getProfilePoints(activeProfile);
  const completedCount = activeProfile.completedIds.length;
  const levelInfo = getLevelForProgress(profilePoints, completedCount);
  const overallPercent = Math.min(
    100,
    Math.round((completedCount / TOTAL_MODULES_COUNT) * 100)
  );

  // Pick a dynamic suggested mission aligned with the child's age and remaining modules
  const suggestedWorld = useMemo(() => {
    const ageMatched = WORLDS_CATALOG.filter((w) =>
      w.ageGroups.includes(activeProfile.ageGroup)
    );
    const pool = ageMatched.length > 0 ? ageMatched : WORLDS_CATALOG;
    const unfinished = pool.find((w) => {
      const done = activeProfile.completedIds.filter((id) =>
        id.startsWith(WORLD_PREFIX[w.id])
      ).length;
      return done < w.activitiesCount;
    });
    return unfinished || WORLDS_CATALOG.find((w) => w.id === 'uno') || WORLDS_CATALOG[0];
  }, [activeProfile.ageGroup, activeProfile.completedIds]);

  const handleSaveInlineName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    updateActiveProfile((p) => ({ ...p, name: trimmed }));
    setEditingName(false);
  };

  const isNavItemActive = (id: 'hub' | 'uno' | 'achievements' | 'workbooks') => {
    if (id === 'uno') return view === 'world' && activeWorldId === 'uno';
    return view === id;
  };

  return (
    <div
      translate="no"
      className={`notranslate min-h-screen flex flex-col bg-[#F6F9FC] text-slate-900 ${
        activeProfile.reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      {/* Strict 3-Zone Top Navigation Bar (Aligned with Aprendo-Kids) */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => navigateView('hub')}
            aria-label="Aprendo Kids — Ir al inicio"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-xl py-1"
          >
            <img
              src="/assets/aistudio/image_d8dff3aa.png"
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-12 sm:h-13 w-auto object-contain shrink-0"
            />
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    item.id === 'uno' ? openWorld('uno') : navigateView(item.id)
                  }
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    active
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Abrir sonido y accesibilidad"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {activeProfile.sfxEnabled || activeProfile.voiceEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Sonido y ajustes</span>
            </button>
          </div>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-around gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  item.id === 'uno' ? openWorld('uno') : navigateView(item.id)
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={view === 'world' ? `world-${activeWorldId}` : view}
            initial={activeProfile.reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={activeProfile.reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === 'hub' && (
              <div className="space-y-8">
                {/* Split Greeting + KPI + Suggested Mission Hero (Aligned with Aprendo-Kids HomeView) */}
                <section className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-4">
                          <MascotSvg
                            mascot={activeProfile.mascot}
                            className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            {editingName ? (
                              <form
                                onSubmit={handleSaveInlineName}
                                className="flex flex-wrap items-center gap-2"
                              >
                                <input
                                  type="text"
                                  maxLength={28}
                                  required
                                  autoFocus
                                  value={nameInput}
                                  onChange={(e) => setNameInput(e.target.value)}
                                  aria-label="Editar nombre del estudiante"
                                  className="rounded-xl border-2 border-blue-500 bg-slate-50 px-3 py-1.5 text-lg font-display font-bold text-slate-900 focus:bg-white focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                                >
                                  Guardar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingName(false)}
                                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Cancelar
                                </button>
                              </form>
                            ) : (
                              <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 truncate">
                                  ¡Hola, {activeProfile.name}!
                                </h1>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setNameInput(activeProfile.name);
                                    setEditingName(true);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                                  title="Cambiar nombre"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Cambiar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setProfileModalOpen(true)}
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                                >
                                  <Users className="w-3.5 h-3.5" />
                                  Perfiles ({activeProfile.ageGroup} años)
                                </button>
                              </div>
                            )}

                            <p className="mt-1 text-sm sm:text-base text-slate-600">
                              ¡Explora seis mundos interactivos y aprende jugando a tu ritmo!
                            </p>
                          </div>
                        </div>

                        {/* Clean Unboxed KPI Metrics with tabular-nums */}
                        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
                          <div>
                            <p className="text-xs font-medium text-slate-500">Nivel actual</p>
                            <p className="mt-0.5 font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">
                              Nv. {levelInfo.level} · {levelInfo.title}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500">
                              Estrellas acumuladas
                            </p>
                            <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-amber-600 tabular-nums flex items-center gap-1.5">
                              <Star
                                className="w-5 h-5 fill-amber-400 text-amber-500 shrink-0"
                                aria-hidden="true"
                              />
                              {activeProfile.stars}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500">Puntos totales</p>
                            <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-blue-700 tabular-nums">
                              {profilePoints}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500">
                              Insignias y módulos
                            </p>
                            <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-emerald-700 tabular-nums flex items-center gap-1.5">
                              <Award
                                className="w-5 h-5 text-emerald-600 shrink-0"
                                aria-hidden="true"
                              />
                              {activeProfile.unlockedBadges.length} / {BADGE_DEFINITIONS.length}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* General Progress Bar */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                          <span>Progreso general hacia el diploma</span>
                          <span className="tabular-nums text-blue-700">{overallPercent}%</span>
                        </div>
                        <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 transition-all duration-500"
                            style={{ width: `${Math.max(4, overallPercent)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Suggested Next Mission Visual Card */}
                    <div className="lg:col-span-5 relative min-h-[220px] bg-sky-100">
                      <WorldIllustration
                        src={suggestedWorld.imageUrl}
                        alt={suggestedWorld.title}
                        mascot={suggestedWorld.mascot}
                        accentHex={suggestedWorld.accentHex}
                        className="w-full h-full"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-transparent p-6 flex flex-col justify-end text-white">
                        <p className="text-xs font-semibold text-amber-300">
                          Misión sugerida para ti
                        </p>
                        <p className="font-display text-lg font-bold mt-0.5">
                          {suggestedWorld.title}
                        </p>
                        <p className="text-xs text-slate-100 mt-1 line-clamp-2">
                          {suggestedWorld.subtitle}
                        </p>
                        <button
                          type="button"
                          onClick={() => openWorld(suggestedWorld.id)}
                          className="mt-3 self-start inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                        >
                          <span>Entrar a jugar</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Filter Toolbar + 6 Worlds Grid */}
                <section aria-labelledby="worlds-heading" className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2
                        id="worlds-heading"
                        className="font-display text-2xl font-bold text-slate-900"
                      >
                        ¿Qué quieres aprender hoy?
                      </h2>
                      <p className="text-sm text-slate-500">
                        Todos los mundos están abiertos desde el primer día · Filtra por etapa si lo deseas
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
                      {[
                        { id: 'all' as const, label: 'Todos' },
                        { id: '4-6' as const, label: '4–6 años' },
                        { id: '7-8' as const, label: '7–8 años' },
                        { id: '9-11' as const, label: '9–11 años' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setAgeFilter(item.id);
                            playSfx('pop', activeProfile.sfxEnabled);
                          }}
                          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                            ageFilter === item.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {visibleWorlds.map((world) => {
                      const doneInWorld = activeProfile.completedIds.filter((id) =>
                        id.startsWith(WORLD_PREFIX[world.id])
                      ).length;

                      return (
                        <button
                          key={world.id}
                          type="button"
                          onClick={() => openWorld(world.id)}
                          className="group text-left rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-150 flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          <div className="w-full">
                            <WorldIllustration
                              src={world.imageUrl}
                              alt={world.title}
                              mascot={world.mascot}
                              accentHex={world.accentHex}
                              className="w-full aspect-[16/9] border-b border-slate-100"
                            />

                            <div className="p-5 pb-4 space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-0.5">
                                  <div className="text-xs font-medium text-slate-500">
                                    {world.ageLabel} · {world.activitiesCount} módulos
                                  </div>
                                  <h3 className="font-display text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                                    {world.title}
                                  </h3>
                                </div>
                                <MascotSvg
                                  mascot={world.mascot}
                                  className="w-11 h-11 shrink-0 transition-transform duration-150 group-hover:scale-105"
                                />
                              </div>

                              <p className="text-sm text-slate-600 leading-relaxed">
                                {world.subtitle}
                              </p>

                              <ul className="space-y-1 text-xs text-slate-600">
                                {world.highlights.map((h) => (
                                  <li key={h} className="flex items-center gap-2">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="w-full px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                            <span className="text-slate-500 tabular-nums">
                              {world.id === 'uno'
                                ? `${activeProfile.unoWins} victorias en UNO`
                                : `${Math.min(doneInWorld, world.activitiesCount)} de ${world.activitiesCount} completados`}
                            </span>
                            <span
                              className="inline-flex items-center gap-1.5 font-bold"
                              style={{ color: world.accentHex }}
                            >
                              Entrar a jugar
                              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {view === 'world' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => navigateView('hub')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Mundos
                    </button>
                    <WorldIllustration
                      src={activeWorldMeta.imageUrl}
                      alt={activeWorldMeta.title}
                      mascot={activeWorldMeta.mascot}
                      accentHex={activeWorldMeta.accentHex}
                      className="w-24 h-14 rounded-xl border border-slate-200 shrink-0 hidden sm:block"
                    />
                    <div>
                      <div className="text-xs font-medium text-slate-500 tabular-nums">
                        {activeWorldMeta.ageLabel} · {activeProfile.stars} estrellas en tu perfil
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
                        {activeWorldMeta.title}
                      </h1>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(
                        `${activeWorldMeta.title}. ${activeWorldMeta.subtitle}`,
                        activeProfile.voiceEnabled
                      )
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4 text-blue-600" />
                    Escuchar bienvenida
                  </button>
                </div>

                {activeWorldId === 'lectoescritura' && (
                  <LectoescrituraWorld
                    profile={activeProfile}
                    onAward={handleAward}
                    onSaveDrawing={handleSaveDrawing}
                  />
                )}
                {activeWorldId === 'matematicas' && (
                  <MatematicasWorld profile={activeProfile} onAward={handleAward} />
                )}
                {activeWorldId === 'tablas' && (
                  <TablasWorld profile={activeProfile} onAward={handleAward} />
                )}
                {activeWorldId === 'uno' && (
                  <UnoWorld profile={activeProfile} onAward={handleAward} />
                )}
                {activeWorldId === 'fracciones' && (
                  <FraccionesWorld profile={activeProfile} onAward={handleAward} />
                )}
                {activeWorldId === 'medidas' && (
                  <MedidasWorld profile={activeProfile} onAward={handleAward} />
                )}
              </div>
            )}

            {view === 'achievements' && (
              <AchievementsView
                profile={activeProfile}
                onDeleteDrawing={(drawingId) =>
                  updateActiveProfile((p) => ({
                    ...p,
                    savedDrawings: p.savedDrawings.filter((d) => d.id !== drawingId),
                  }))
                }
              />
            )}

            {view === 'workbooks' && <WorkbooksView onOpenWorld={openWorld} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Aligned with Aprendo-Kids */}
      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/image_d8dff3aa.png"
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain"
            />
            <p className="text-center sm:text-left">
              <strong>Aprendo Kids</strong> · Aprende Jugando — Lectoescritura, matemáticas,
              tablas, fracciones, medidas y UNO.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateView('hub')}
              className="hover:text-slate-900 font-semibold"
            >
              Mundos
            </button>
            <button
              type="button"
              onClick={() => openWorld('uno')}
              className="hover:text-slate-900 font-semibold"
            >
              UNO
            </button>
            <button
              type="button"
              onClick={() => navigateView('achievements')}
              className="hover:text-slate-900 font-semibold"
            >
              Mis logros y diploma
            </button>
            <button
              type="button"
              onClick={() => navigateView('workbooks')}
              className="hover:text-slate-900 font-semibold"
            >
              Cuadernos PDF
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </footer>

      <SettingsModal
        isOpen={settingsOpen}
        profile={activeProfile}
        onClose={() => setSettingsOpen(false)}
        onUpdateProfile={updateActiveProfile}
        onOpenProfiles={() => setProfileModalOpen(true)}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        profiles={profiles}
        activeProfileId={activeProfile.id}
        onClose={() => setProfileModalOpen(false)}
        onSelectProfile={(id) => {
          setActiveId(id);
          setActiveProfileId(id);
        }}
        onCreateProfile={(name: string, mascot: MascotId, ageGroup: Exclude<AgeFilter, 'all'>) => {
          const created = createProfile(name, mascot, ageGroup);
          const next = [...profiles, created];
          setProfiles(next);
          saveProfiles(next);
          setActiveId(created.id);
          setActiveProfileId(created.id);
          setProfileModalOpen(false);
        }}
        onDeleteProfile={(id) => {
          const next = profiles.filter((p) => p.id !== id);
          if (next.length === 0) return;
          setProfiles(next);
          saveProfiles(next);
          if (activeId === id) {
            setActiveId(next[0].id);
            setActiveProfileId(next[0].id);
          }
        }}
      />

      <OfflineIndicator />
    </div>
  );
}
