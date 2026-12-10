import React, { useMemo, useState } from 'react';
import { Eye, Grid, RefreshCw, Sparkles, Star, Trophy, Volume2 } from 'lucide-react';
import { MascotSpeechBubble } from '../components/MascotSvg';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';
import { shuffleArray } from '../utils/questionPool';

type TablasTab = 'mural' | 'pitagorica' | 'reto';

interface TablePair {
  a: number;
  b: number;
}

const TABLE_COLORS = [
  'border-rose-300 bg-rose-50 text-rose-900',
  'border-orange-300 bg-orange-50 text-orange-900',
  'border-amber-300 bg-amber-50 text-amber-900',
  'border-emerald-300 bg-emerald-50 text-emerald-900',
  'border-teal-300 bg-teal-50 text-teal-900',
  'border-sky-300 bg-sky-50 text-sky-900',
  'border-blue-300 bg-blue-50 text-blue-900',
  'border-indigo-300 bg-indigo-50 text-indigo-900',
  'border-violet-300 bg-violet-50 text-violet-900',
  'border-pink-300 bg-pink-50 text-pink-900',
];

function buildTableQuizDeck(table: number | 'all', avoid?: TablePair): TablePair[] {
  const pairs: TablePair[] = [];
  if (table === 'all') {
    for (let a = 2; a <= 10; a++) {
      for (let b = 1; b <= 10; b++) {
        pairs.push({ a, b });
      }
    }
  } else {
    for (let b = 1; b <= 10; b++) {
      pairs.push({ a: table, b });
    }
  }
  const shuffled = shuffleArray(pairs);
  if (avoid && shuffled.length > 1 && shuffled[0].a === avoid.a && shuffled[0].b === avoid.b) {
    const swapIdx = Math.floor(Math.random() * (shuffled.length - 1)) + 1;
    [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }
  return shuffled;
}

interface TablasWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number) => void;
}

export const TablasWorld: React.FC<TablasWorldProps> = ({ profile, onAward }) => {
  const [tab, setTab] = useState<TablasTab>('mural');
  const [selectedTable, setSelectedTable] = useState(2);
  const [previewMult, setPreviewMult] = useState(3);

  // Pitagórica active cell
  const [activeCell, setActiveCell] = useState<{ r: number; c: number }>({ r: 4, c: 6 });

  // Reto relámpago (non-repeating shuffled deck)
  const [quizTable, setQuizTable] = useState<number | 'all'>('all');
  const [quizDeck, setQuizDeck] = useState<TablePair[]>(() => buildTableQuizDeck('all'));
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'ok' | 'retry' | null>(null);
  const [showVisualDots, setShowVisualDots] = useState(false);

  const currentPair = quizDeck[0] ?? { a: 3, b: 4 };

  const advanceQuiz = (targetTable: number | 'all' = quizTable) => {
    setQuizDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      return rest.length > 0 ? rest : buildTableQuizDeck(targetTable, last);
    });
    setQuizFeedback(null);
  };

  const challenge = useMemo(() => {
    const { a, b } = currentPair;
    const answer = a * b;
    const distractors = new Set<number>([answer]);
    const offsets = shuffleArray([a, -a, b, -b, 2, -2, 10, 4, -4, 1]);
    let idx = 0;
    while (distractors.size < 4 && idx < offsets.length) {
      const candidate = answer + offsets[idx];
      if (candidate > 0) distractors.add(candidate);
      idx++;
    }
    const options = shuffleArray(Array.from(distractors));
    return { a, b, answer, options };
  }, [currentPair]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { id: 'mural' as const, label: 'Mural 1 al 10', icon: <Sparkles className="w-4 h-4" /> },
          { id: 'pitagorica' as const, label: 'Tabla Pitagórica', icon: <Grid className="w-4 h-4" /> },
          { id: 'reto' as const, label: 'Reto Relámpago', icon: <Trophy className="w-4 h-4" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              playSfx('pop', profile.sfxEnabled);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. MURAL DEL 1 AL 10 */}
      {tab === 'mural' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Elige una tabla</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 gap-2.5">
              {Array.from({ length: 10 }, (_, idx) => idx + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setSelectedTable(n);
                    playSfx('pop', profile.sfxEnabled);
                    speakSpanish(`Tabla del ${n}`, profile.voiceEnabled);
                    onAward(`tablas_mural_${n}`, 1);
                  }}
                  className={`py-3 px-4 rounded-xl border font-display font-bold text-base transition-colors cursor-pointer ${
                    selectedTable === n
                      ? `${TABLE_COLORS[n - 1]} ring-2 ring-slate-900`
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  Tabla del {n}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Tabla del {selectedTable}</h3>
                <p className="text-sm text-slate-600">Toca cualquier multiplicación para escucharla y ver sus estrellitas.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const full = Array.from(
                    { length: 10 },
                    (_, i) => `${selectedTable} por ${i + 1}, ${selectedTable * (i + 1)}`
                  ).join('. ');
                  speakSpanish(full, profile.voiceEnabled, 0.9);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Escuchar toda
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => {
                    setPreviewMult(mult);
                    playSfx('pop', profile.sfxEnabled);
                    speakSpanish(
                      `${selectedTable} por ${mult} es igual a ${selectedTable * mult}`,
                      profile.voiceEnabled
                    );
                  }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border font-mono text-lg font-bold tabular-nums transition-transform hover:scale-[1.01] cursor-pointer ${
                    TABLE_COLORS[selectedTable - 1]
                  } ${previewMult === mult ? 'ring-2 ring-slate-900' : ''}`}
                >
                  <span>
                    {selectedTable} × {mult}
                  </span>
                  <span>= {selectedTable * mult}</span>
                </button>
              ))}
            </div>

            {/* Visual star array */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-2.5">
              <div className="text-xs font-semibold text-slate-600">
                Así se ve {selectedTable} × {previewMult} = {selectedTable * previewMult} ({selectedTable} grupos de {previewMult}):
              </div>
              <div className="space-y-1.5">
                {Array.from({ length: selectedTable }).map((_, rIdx) => (
                  <div key={rIdx} className="flex flex-wrap gap-1.5">
                    {Array.from({ length: previewMult }).map((_, cIdx) => (
                      <Star
                        key={cIdx}
                        className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. TABLA PITAGÓRICA 10x10 */}
      {tab === 'pitagorica' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 overflow-x-auto">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Tabla Pitagórica interactiva</h2>
              <p className="text-sm text-slate-600">
                Toca cualquier casilla para iluminar la fila, la columna y escuchar el producto.
              </p>
            </div>

            <table className="w-full border-collapse font-mono text-sm tabular-nums select-none">
              <thead>
                <tr>
                  <th className="w-10 h-10 bg-slate-900 text-white rounded-tl-lg">×</th>
                  {Array.from({ length: 10 }, (_, c) => c + 1).map((col) => (
                    <th
                      key={col}
                      className={`w-10 h-10 border border-slate-200 font-bold ${
                        activeCell.c === col ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 10 }, (_, r) => r + 1).map((row) => (
                  <tr key={row}>
                    <th
                      className={`w-10 h-10 border border-slate-200 font-bold ${
                        activeCell.r === row ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {row}
                    </th>
                    {Array.from({ length: 10 }, (_, c) => c + 1).map((col) => {
                      const isTarget = activeCell.r === row && activeCell.c === col;
                      const inRect = row <= activeCell.r && col <= activeCell.c;
                      return (
                        <td key={col} className="p-0 border border-slate-200">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCell({ r: row, c: col });
                              playSfx('pop', profile.sfxEnabled);
                              speakSpanish(`${row} por ${col} son ${row * col}`, profile.voiceEnabled);
                            }}
                            className={`w-full h-10 font-bold transition-colors cursor-pointer ${
                              isTarget
                                ? 'bg-emerald-600 text-white'
                                : inRect
                                ? 'bg-sky-50 text-sky-900'
                                : 'bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {row * col}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="text-xs text-slate-500">Casilla seleccionada</div>
            <div className="text-4xl font-mono font-bold text-slate-900 tabular-nums">
              {activeCell.r} × {activeCell.c} = {activeCell.r * activeCell.c}
            </div>
            <p className="text-sm text-slate-600">
              El rectángulo azul muestra <strong>{activeCell.r} filas</strong> de{' '}
              <strong>{activeCell.c} cuadritos</strong> cada una. ¡Multiplicar también forma rectángulos!
            </p>
          </div>
        </div>
      )}

      {/* 3. RETO RELÁMPAGO */}
      {tab === 'reto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Desafío de multiplicación</h2>
                <p className="text-sm text-slate-600">Cada pregunta es diferente para que practiques jugando.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-bold text-emerald-700 tabular-nums">
                  Aciertos: {quizScore}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakSpanish(`Cuánto es ${challenge.a} por ${challenge.b}`, profile.voiceEnabled)
                  }
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  aria-label="Escuchar multiplicación"
                >
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    advanceQuiz();
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  aria-label="Cambiar pregunta"
                >
                  <RefreshCw className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>

            <div className="py-8 px-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/70 text-center space-y-4">
              <div className="text-sm text-slate-500">¿Cuánto es?</div>
              <div className="text-5xl font-mono font-bold text-slate-900 tabular-nums">
                {challenge.a} × {challenge.b}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowVisualDots((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-500" />
                  {showVisualDots ? 'Ocultar ayuda visual' : 'Ver dibujito de ayuda'}
                </button>
              </div>

              {showVisualDots && (
                <div className="inline-flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-slate-200">
                  {Array.from({ length: challenge.a }).map((_, rIdx) => (
                    <div key={rIdx} className="flex gap-1.5">
                      {Array.from({ length: challenge.b }).map((_, cIdx) => (
                        <Star key={cIdx} className="w-4 h-4 text-amber-500 fill-amber-400" />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {challenge.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (opt === challenge.answer) {
                      setQuizFeedback('ok');
                      const nextScore = quizScore + 1;
                      setQuizScore(nextScore);
                      playSfx('success', profile.sfxEnabled);
                      speakSpanish(`¡Muy bien! ${challenge.answer}.`, profile.voiceEnabled);
                      if (nextScore % 3 === 0) {
                        onAward(`tablas_reto_${nextScore}`, 2);
                      }
                      setTimeout(() => {
                        advanceQuiz();
                      }, 850);
                    } else {
                      setQuizFeedback('retry');
                      playSfx('tryAgain', profile.sfxEnabled);
                    }
                  }}
                  className="h-14 rounded-xl border border-slate-200 bg-white hover:border-emerald-600 hover:bg-emerald-50 font-mono font-bold text-2xl text-slate-900 tabular-nums transition-colors cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            {quizFeedback === 'ok' && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone="success"
                message={`¡Genial, ${profile.name}! ${challenge.a} × ${challenge.b} = ${challenge.answer}.`}
              />
            )}
            {quizFeedback === 'retry' && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone="try"
                message={`¡Casi! Prueba tocando "Ver dibujito de ayuda" para contar ${challenge.a} filas de ${challenge.b} estrellitas.`}
              />
            )}
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Practicar tabla específica</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuizTable('all');
                  setQuizDeck(buildTableQuizDeck('all'));
                  setQuizFeedback(null);
                  playSfx('pop', profile.sfxEnabled);
                }}
                className={`col-span-3 py-2 rounded-lg border text-sm font-semibold cursor-pointer ${
                  quizTable === 'all'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Todas mezcladas
              </button>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setQuizTable(t);
                    setQuizDeck(buildTableQuizDeck(t));
                    setQuizFeedback(null);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`py-2 rounded-lg border font-mono font-bold text-sm cursor-pointer ${
                    quizTable === t
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  ×{t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
