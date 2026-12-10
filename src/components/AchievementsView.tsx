import React from 'react';
import { jsPDF } from 'jspdf';
import {
  Award,
  CheckCircle2,
  Download,
  Lock,
  Printer,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react';
import { KidProfile } from '../types/aprendo';
import {
  BADGE_DEFINITIONS,
  getLevelForProgress,
  getProfilePoints,
  LEVELS,
} from '../utils/storage';
import { MascotSvg } from './MascotSvg';

interface AchievementsViewProps {
  profile: KidProfile;
  onDeleteDrawing: (drawingId: string) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  profile,
  onDeleteDrawing,
}) => {
  const points = getProfilePoints(profile);
  const currentLevel = getLevelForProgress(points, profile.completedIds.length);
  const nextLevel = LEVELS.find((l) => l.level === currentLevel.level + 1);
  const levelPct = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((points - currentLevel.minPoints) /
            (nextLevel.minPoints - currentLevel.minPoints)) *
            100
        )
      )
    : 100;

  const formattedDate = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadPDF = async () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const w = 297;
    const h = 210;

    // Warm cream background
    doc.setFillColor(255, 252, 244);
    doc.rect(0, 0, w, h, 'F');

    // Outer Royal Blue Frame
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(4);
    doc.rect(10, 10, w - 20, h - 20);

    // Inner Golden Accent Frame
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(1.5);
    doc.rect(16, 16, w - 32, h - 32);

    // Embed official Aprendo Kids logo
    let logoAdded = false;
    try {
      const resp = await fetch('/assets/aistudio/image_d8dff3aa.png');
      const blob = await resp.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      doc.addImage(dataUrl, 'PNG', w / 2 - 15, 19, 30, 30);
      logoAdded = true;
    } catch {
      logoAdded = false;
    }

    if (!logoAdded) {
      doc.setFillColor(37, 99, 235);
      doc.roundedRect(w / 2 - 42, 22, 84, 13, 4, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('APRENDO KIDS', w / 2, 30.5, { align: 'center' });
    }

    doc.setTextColor(180, 83, 9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('CERTIFICADO DE RECONOCIMIENTO', w / 2, logoAdded ? 55 : 49, {
      align: 'center',
    });

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(28);
    doc.text('Explorador Aprendo Kids', w / 2, logoAdded ? 68 : 65, {
      align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    doc.setTextColor(71, 85, 105);
    doc.text('Se otorga con orgullo este reconocimiento oficial a:', w / 2, 80, {
      align: 'center',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(34);
    doc.setTextColor(37, 99, 235);
    doc.text(profile.name, w / 2, 100, { align: 'center' });

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.7);
    doc.line(70, 106, w - 70, 106);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12.5);
    doc.setTextColor(51, 65, 85);
    const congrats =
      'Por su entusiasmo, curiosidad y dedicación al aprender jugando lectoescritura, matemáticas, tablas de multiplicar, fracciones, medidas y UNO matemático en «Aprendo Kids — Aprende Jugando».';
    const wrapped = doc.splitTextToSize(congrats, 215);
    doc.text(wrapped, w / 2, 118, { align: 'center' });

    // Golden Seal Circle
    doc.setFillColor(251, 191, 36);
    doc.setDrawColor(180, 83, 9);
    doc.setLineWidth(1.5);
    doc.circle(w / 2, 156, 17, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(120, 53, 15);
    doc.text(`NIVEL ${currentLevel.level}`, w / 2, 152, { align: 'center' });
    doc.text(`${profile.stars} ESTRELLAS`, w / 2, 158, { align: 'center' });
    doc.text(`${profile.unlockedBadges.length}/${BADGE_DEFINITIONS.length} LOGROS`, w / 2, 164, {
      align: 'center',
    });

    // Footer signatures & date
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Fecha de expedición: ${formattedDate}`, 42, 185);
    doc.text('Aprendo Kids · Aprende Jugando', w - 42, 185, { align: 'right' });

    doc.save(
      `diploma-aprendo-kids-${profile.name.toLowerCase().replace(/\s+/g, '-')}.pdf`
    );
  };

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Mis logros y diploma
          </h1>
          <p className="mt-1 text-slate-600">
            Revisa tu nivel, tus insignias desbloqueadas, tu galería y descarga tu certificado oficial.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors"
          >
            <Download className="w-4 h-4" />
            Descargar PDF
          </button>
        </div>
      </div>

      {/* Level Ladder & Current Rank (Aligned with Aprendo-Kids) */}
      <section className="no-print rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <MascotSvg mascot={profile.mascot} className="w-16 h-16 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-700">
                Nivel {currentLevel.level} de {LEVELS.length}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {currentLevel.title}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                {points} puntos · {profile.stars} estrellas · {profile.completedIds.length} módulos completados
              </p>
            </div>
          </div>

          {nextLevel && (
            <div className="sm:w-72 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Próximo nivel: {nextLevel.title}</span>
                <span className="tabular-nums">{levelPct}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${Math.max(5, levelPct)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                Faltan {Math.max(0, nextLevel.minPoints - points)} puntos
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-4 border-t border-slate-100">
          {LEVELS.map((lvl) => {
            const reached = currentLevel.level >= lvl.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-2xl border p-3 text-center transition-colors ${
                  reached
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-white border-dashed border-slate-200 opacity-55'
                }`}
              >
                <p className="text-xs font-bold tabular-nums" style={{ color: lvl.color }}>
                  Nivel {lvl.level}
                </p>
                <p className="font-display text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                  {lvl.title}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">{lvl.minPoints}+ pts</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Printable / Visual Official Diploma (Aligned with Aprendo-Kids DiplomaView) */}
      <section
        aria-label="Certificado oficial Aprendo Kids"
        className="print-only-card mx-auto max-w-4xl rounded-3xl bg-[#FFFCF4] border-8 border-blue-600 p-4 sm:p-6 shadow-md"
      >
        <div className="rounded-2xl border-2 border-amber-400 p-6 sm:p-10 text-center space-y-6 relative overflow-hidden">
          <div className="flex flex-col items-center gap-2">
            <img
              src="/assets/aistudio/image_d8dff3aa.png"
              alt="Logotipo oficial de Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-24 sm:h-28 w-auto object-contain"
            />
            <p className="text-xs font-bold tracking-widest uppercase text-amber-700 mt-1">
              Certificado de Reconocimiento
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 text-balance">
              {currentLevel.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Se otorga con orgullo este reconocimiento oficial a:
            </p>
          </div>

          <div className="py-1">
            <p className="font-display text-4xl sm:text-5xl font-bold text-blue-700">
              {profile.name}
            </p>
            <div className="mx-auto mt-3 h-0.5 w-64 bg-amber-300" />
          </div>

          <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-700 leading-relaxed">
            Por su entusiasmo, curiosidad y dedicación al aprender jugando lectoescritura,
            matemáticas, tablas de multiplicar, fracciones, medidas y UNO en{' '}
            <strong>Aprendo Kids — Aprende Jugando</strong>.
          </p>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 items-center gap-6">
            <div className="space-y-1">
              <p className="font-display text-base font-bold text-slate-900">{formattedDate}</p>
              <div className="mx-auto h-px w-40 bg-slate-300" />
              <p className="text-xs text-slate-500">Fecha de expedición</p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-24 h-24 rounded-full border-4 border-amber-300 bg-white shadow-sm flex items-center justify-center">
                <MascotSvg mascot={profile.mascot} className="w-16 h-16" />
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-600">
                <strong className="text-slate-900">{profile.stars}</strong> estrellas ·{' '}
                <strong className="text-slate-900">
                  {profile.unlockedBadges.length}/{BADGE_DEFINITIONS.length}
                </strong>{' '}
                insignias
              </div>
            </div>

            <div className="space-y-1">
              <p className="font-display text-base font-bold text-slate-900">
                Aprendo Kids · Aprende Jugando
              </p>
              <div className="mx-auto h-px w-40 bg-slate-300" />
              <p className="text-xs text-slate-500">Sello de reconocimiento</p>
            </div>
          </div>
        </div>
      </section>

      {/* Vitrina de Insignias */}
      <section className="no-print rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Vitrina de insignias ({profile.unlockedBadges.length} / {BADGE_DEFINITIONS.length})
            </h2>
            <p className="text-sm text-slate-600">
              Completa retos en cada mundo para coleccionar todas las insignias de Aprendo Kids.
            </p>
          </div>
          <Trophy className="w-7 h-7 text-amber-500 shrink-0 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = profile.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                  unlocked
                    ? 'bg-white border-amber-200 shadow-xs'
                    : 'bg-slate-50 border-slate-200 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      unlocked ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {unlocked ? (
                      <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      unlocked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {unlocked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {unlocked ? 'Desbloqueada' : 'Pendiente'}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-slate-500 pt-2 border-t border-slate-100">
                  Meta: {badge.requirementText}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Galería de Dibujos Guardados */}
      <section className="no-print rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Galería de dibujos y láminas
            </h2>
            <p className="text-sm text-slate-600">
              Tus creaciones de Lectoescritura y Colorear quedan guardadas en este dispositivo.
            </p>
          </div>
          <Award className="w-7 h-7 text-blue-600 shrink-0 hidden sm:block" />
        </div>

        {profile.savedDrawings.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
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
                    <div className="font-display text-sm font-bold text-slate-900">{art.title}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(art.createdAt).toLocaleDateString('es-CO')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteDrawing(art.id)}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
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
