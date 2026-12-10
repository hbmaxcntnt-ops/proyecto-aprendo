import React from 'react';
import { CheckCircle2, Lock, Printer, Star, Trash2 } from 'lucide-react';
import { KidProfile } from '../types/aprendo';
import { BADGE_DEFINITIONS } from '../utils/storage';
import { MascotSvg } from './MascotSvg';

interface AchievementsViewProps {
  profile: KidProfile;
  onDeleteDrawing: (drawingId: string) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  profile,
  onDeleteDrawing,
}) => {
  const formattedDate = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-10">
      {/* Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-6 no-print">
        <div className="flex items-center gap-4">
          <MascotSvg mascot={profile.mascot} className="w-16 h-16 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Logros de {profile.name}</h1>
            <div className="text-sm text-slate-600 flex items-center gap-2 mt-0.5">
              <span>{profile.stars} estrellas</span>
              <span aria-hidden="true">·</span>
              <span>
                {profile.unlockedBadges.length} de {BADGE_DEFINITIONS.length} insignias
              </span>
              <span aria-hidden="true">·</span>
              <span>{profile.completedIds.length} actividades completadas</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Imprimir Certificado
        </button>
      </div>

      {/* Certificado Oficial Aprendo Kids */}
      <section className="space-y-4">
        <div className="no-print">
          <h2 className="text-xl font-bold text-slate-900">Certificado Aprendo Kids</h2>
          <p className="text-sm text-slate-600">
            Tu diploma se actualiza automáticamente con tus estrellas y logros alcanzados.
          </p>
        </div>

        <div className="print-certificate bg-white border-2 border-slate-900 rounded-3xl p-8 sm:p-12 text-center space-y-6">
          <div className="flex items-center justify-center">
            <img
              src="/assets/aistudio/image_d8dff3aa.png"
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-24 w-auto object-contain"
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-500">Certificado de Reconocimiento</div>
            <h3 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
              Otorgado a {profile.name}
            </h3>
            <p className="text-base text-slate-600 max-w-xl mx-auto">
              Por su entusiasmo, curiosidad y dedicación al aprender jugando lectoescritura, matemáticas,
              tablas de multiplicar, fracciones y medidas.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 py-4 border-y border-slate-200">
            <MascotSvg mascot={profile.mascot} className="w-20 h-20" />
            <div className="text-left space-y-1 font-mono tabular-nums">
              <div className="text-sm text-slate-600">
                Estrellas acumuladas:{' '}
                <strong className="text-slate-900">{profile.stars}</strong>
              </div>
              <div className="text-sm text-slate-600">
                Insignias logradas:{' '}
                <strong className="text-slate-900">
                  {profile.unlockedBadges.length}/{BADGE_DEFINITIONS.length}
                </strong>
              </div>
              <div className="text-sm text-slate-600">
                Partidas de UNO ganadas:{' '}
                <strong className="text-slate-900">{profile.unoWins}</strong>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs text-slate-500">
            <span>Fecha de expedición: {formattedDate}</span>
            <span>Aprendo Kids · Aprende Jugando</span>
          </div>
        </div>
      </section>

      {/* Vitrina de Insignias */}
      <section className="space-y-4 no-print">
        <h2 className="text-xl font-bold text-slate-900">Vitrina de insignias</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = profile.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-5 rounded-2xl border transition-colors space-y-3 ${
                  unlocked
                    ? 'bg-white border-amber-300'
                    : 'bg-slate-100/70 border-slate-200 opacity-80'
                }`}
              >
                <div className="flex items-center justify-between">
                  {unlocked ? (
                    <Star className="w-7 h-7 text-amber-500 fill-amber-400" />
                  ) : (
                    <Lock className="w-6 h-6 text-slate-400" />
                  )}
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      unlocked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {unlocked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {unlocked ? 'Desbloqueada' : 'Pendiente'}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{badge.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{badge.description}</p>
                </div>

                <div className="text-xs text-slate-500 pt-2 border-t border-slate-200/70">
                  Meta: {badge.requirementText}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Galería de Dibujos Guardados */}
      <section className="space-y-4 no-print">
        <h2 className="text-xl font-bold text-slate-900">Galería de dibujos y láminas</h2>
        {profile.savedDrawings.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
            Aún no has guardado dibujos. Visita <strong>Lectoescritura → Lecturas</strong> o{' '}
            <strong>Colorear</strong> y guarda tu primera obra.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.savedDrawings.map((art) => (
              <div
                key={art.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
              >
                <img
                  src={art.dataUrl}
                  alt={art.title}
                  className="w-full h-44 object-contain bg-slate-50 border-b border-slate-100"
                />
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{art.title}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(art.createdAt).toLocaleDateString('es-CO')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteDrawing(art.id)}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label={`Eliminar ${art.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
