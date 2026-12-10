import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AchievementsView } from './components/AchievementsView';
import { MascotSvg } from './components/MascotSvg';
import { ProfileModal } from './components/ProfileModal';
import { WorkbooksView } from './components/WorkbooksView';
import { WORLDS_CATALOG } from './data/worlds';
import { AgeFilter, AppView, KidProfile, MascotId, WorldId } from './types/aprendo';
import { playSfx, setPreferredVoiceName, speakSpanish, stopSpeaking } from './utils/audio';
import {
  awardProfileProgress,
  createProfile,
  getActiveProfileId,
  loadProfiles,
  saveArtworkToProfile,
  saveProfiles,
  setActiveProfileId,
} from './utils/storage';
import { FraccionesWorld } from './worlds/FraccionesWorld';
import { LectoescrituraWorld } from './worlds/LectoescrituraWorld';
import { MatematicasWorld } from './worlds/MatematicasWorld';
import { MedidasWorld } from './worlds/MedidasWorld';
import { TablasWorld } from './worlds/TablasWorld';
import { UnoWorld } from './worlds/UnoWorld';

export default function App() {
  const [profiles, setProfiles] = useState<KidProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => getActiveProfileId(loadProfiles()));
  const [view, setView] = useState<AppView>('hub');
  const [activeWorldId, setActiveWorldId] = useState<WorldId>('lectoescritura');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeId) || profiles[0],
    [profiles, activeId]
  );

  useEffect(() => {
    setPreferredVoiceName(activeProfile?.preferredVoiceName);
  }, [activeProfile?.preferredVoiceName]);

  const updateActiveProfile = (updater: (p: KidProfile) => KidProfile) => {
    setProfiles((prev) => {
      const next = prev.map((p) => (p.id === activeProfile.id ? updater(p) : p));
      saveProfiles(next);
      return next;
    });
  };

  const handleAward = (activityId: string, stars: number, isUnoWin = false) => {
    updateActiveProfile((p) => awardProfileProgress(p, activityId, stars, isUnoWin));
  };

  const handleSaveDrawing = (title: string, dataUrl: string) => {
    updateActiveProfile((p) => saveArtworkToProfile(p, { title, dataUrl }));
  };

  const openWorld = (worldId: WorldId) => {
    stopSpeaking();
    setActiveWorldId(worldId);
    setView('world');
    playSfx('pop', activeProfile.sfxEnabled);
  };

  const visibleWorlds = useMemo(() => {
    if (ageFilter === 'all') return WORLDS_CATALOG;
    return WORLDS_CATALOG.filter((w) => w.ageGroups.includes(ageFilter));
  }, [ageFilter]);

  const activeWorldMeta = WORLDS_CATALOG.find((w) => w.id === activeWorldId)!;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones, 1 row, single-line controls */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setView('hub');
            }}
            aria-label="Aprendo Kids — Inicio"
            className="flex items-center shrink-0 cursor-pointer"
          >
            <img
              src="/assets/aistudio/image_d8dff3aa.png"
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain shrink-0"
            />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setView('hub');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'hub' ? 'text-slate-900 font-semibold underline underline-offset-4' : ''
              }`}
            >
              Mundos
            </button>
            <button
              type="button"
              onClick={() => openWorld('uno')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'world' && activeWorldId === 'uno'
                  ? 'text-slate-900 font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              UNO
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setView('achievements');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'achievements'
                  ? 'text-slate-900 font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              Logros
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setView('workbooks');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'workbooks'
                  ? 'text-slate-900 font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              Cuadernos
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Perfil: {activeProfile.name}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom/secondary nav when < md */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-around text-xs font-semibold text-slate-600 no-print">
        <button type="button" onClick={() => setView('hub')} className="whitespace-nowrap">
          Mundos
        </button>
        <button type="button" onClick={() => openWorld('uno')} className="whitespace-nowrap">
          UNO
        </button>
        <button type="button" onClick={() => setView('achievements')} className="whitespace-nowrap">
          Logros
        </button>
        <button type="button" onClick={() => setView('workbooks')} className="whitespace-nowrap">
          Cuadernos
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {view === 'hub' && (
          <div className="space-y-10">
            {/* Hero Section */}
            <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-5">
                <MascotSvg mascot={activeProfile.mascot} className="w-20 h-20 shrink-0" />
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{activeProfile.ageGroup} años</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeProfile.stars} estrellas</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeProfile.unlockedBadges.length} insignias</span>
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
                    ¡Hola, {activeProfile.name}! Aprende jugando hoy
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                    Explora seis mundos interactivos con trazos, cuentos colombianos, tablas, fracciones,
                    la tienda de don Pedro y partidas completas de UNO de las 4 Operaciones.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const nextVoice = !activeProfile.voiceEnabled;
                    updateActiveProfile((p) => ({ ...p, voiceEnabled: nextVoice }));
                    if (nextVoice) {
                      speakSpanish(`Voz activada para ${activeProfile.name}`, true);
                    } else {
                      stopSpeaking();
                    }
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeProfile.voiceEnabled
                      ? 'bg-sky-50 border-sky-200 text-sky-900'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {activeProfile.voiceEnabled ? (
                    <Volume2 className="w-4 h-4 text-sky-600" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  {activeProfile.voiceEnabled ? 'Voz en español: Sí' : 'Voz en español: No'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateActiveProfile((p) => ({ ...p, sfxEnabled: !p.sfxEnabled }))
                  }
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeProfile.sfxEnabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {activeProfile.sfxEnabled ? 'Sonidos: Sí' : 'Sonidos: No'}
                </button>
              </div>
            </section>

            {/* Filter Toolbar + 6 Worlds Grid */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-display font-bold text-slate-900">
                    Mundos por área y edad
                  </h2>
                  <p className="text-sm text-slate-600">
                    Elige cualquier mundo para jugar o filtra por tu etapa escolar.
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
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        ageFilter === item.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleWorlds.map((world) => (
                  <div
                    key={world.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-slate-300 transition-colors"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs text-slate-500">
                            {world.ageLabel} · {world.activitiesCount} módulos
                          </div>
                          <h3 className="text-xl font-display font-bold text-slate-900">
                            {world.title}
                          </h3>
                        </div>
                        <MascotSvg mascot={world.mascot} className="w-12 h-12 shrink-0" />
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">{world.subtitle}</p>

                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {world.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openWorld(world.id)}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-95 cursor-pointer"
                      style={{ backgroundColor: world.accentHex }}
                    >
                      <span>Entrar a jugar</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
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
                  onClick={() => {
                    stopSpeaking();
                    setView('hub');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Mundos
                </button>
                <div>
                  <div className="text-xs text-slate-500">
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
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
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
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6 text-center text-xs text-slate-500 no-print">
        Aprendo Kids · Aprende Jugando
      </footer>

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
        onSelectVoiceName={(voiceName) => {
          updateActiveProfile((p) => ({ ...p, preferredVoiceName: voiceName }));
        }}
      />
    </div>
  );
}
