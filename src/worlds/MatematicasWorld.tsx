import React, { useMemo, useState } from 'react';
import {
  Blocks,
  Calculator,
  CheckCircle2,
  CircleDot,
  Divide,
  Layers,
  Minus,
  Plus,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import { MATH_WORD_PROBLEMS } from '../data/mathAndBonusesData';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';

type MathTab = 'posicional' | 'vertical' | 'rueda' | 'division' | 'piramide';

interface MatematicasWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number) => void;
}

export const MatematicasWorld: React.FC<MatematicasWorldProps> = ({ profile, onAward }) => {
  const [tab, setTab] = useState<MathTab>('posicional');

  // 1. Valor Posicional C | D | U
  const [targetNum, setTargetNum] = useState(143);
  const [cCount, setCCount] = useState(1);
  const [dCount, setDCount] = useState(2);
  const [uCount, setUCount] = useState(0);
  const [posMsg, setPosMsg] = useState<string | null>(null);
  const currentTotal = cCount * 100 + dCount * 10 + uCount;

  const generateNewTarget = () => {
    const next = Math.floor(Math.random() * 280) + 21;
    setTargetNum(next);
    setCCount(0);
    setDCount(0);
    setUCount(0);
    setPosMsg(null);
    playSfx('pop', profile.sfxEnabled);
  };

  // 2. Sumas y Restas Verticales
  const [vertMode, setVertMode] = useState<'+' | '−'>('+');
  const [vertRound, setVertRound] = useState(0);
  const [vertInput, setVertInput] = useState('');
  const [vertFeedback, setVertFeedback] = useState<'ok' | 'retry' | null>(null);

  const vertProblem = useMemo(() => {
    const seed = vertRound + 1;
    if (vertMode === '+') {
      const a = 24 + ((seed * 19) % 165);
      const b = 15 + ((seed * 13) % 120);
      return { a, b, answer: a + b };
    }
    const b = 14 + ((seed * 11) % 65);
    const a = b + 18 + ((seed * 17) % 140);
    return { a, b, answer: a - b };
  }, [vertMode, vertRound]);

  // 3. Rueda de Multiplicar (1-10)
  const [wheelFactor, setWheelFactor] = useState(3);
  const [wheelValues, setWheelValues] = useState<Record<number, string>>({});
  const [wheelFeedback, setWheelFeedback] = useState<string | null>(null);

  // 4. División en platos
  const [divRound, setDivRound] = useState(0);
  const divChallenge = useMemo(() => {
    const presets = [
      { total: 12, plates: 3 },
      { total: 15, plates: 5 },
      { total: 16, plates: 4 },
      { total: 14, plates: 4 }, // con residuo = 2!
      { total: 18, plates: 6 },
      { total: 17, plates: 5 }, // con residuo = 2!
    ];
    return presets[divRound % presets.length];
  }, [divRound]);

  const [plateCounts, setPlateCounts] = useState<number[]>(() =>
    Array(divChallenge.plates).fill(0)
  );
  const [divFeedback, setDivFeedback] = useState<string | null>(null);

  const distributedSum = plateCounts.reduce((acc, v) => acc + v, 0);
  const remainingItems = Math.max(0, divChallenge.total - distributedSum);

  const resetDivisionRound = (nextRound: number) => {
    const nextPresets = [
      { total: 12, plates: 3 },
      { total: 15, plates: 5 },
      { total: 16, plates: 4 },
      { total: 14, plates: 4 },
      { total: 18, plates: 6 },
      { total: 17, plates: 5 },
    ];
    const next = nextPresets[nextRound % nextPresets.length];
    setDivRound(nextRound);
    setPlateCounts(Array(next.plates).fill(0));
    setDivFeedback(null);
  };

  // 5. Pirámides y Problemas
  const [pyrRound, setPyrRound] = useState(0);
  const pyramid = useMemo(() => {
    const baseSets = [
      [4, 7, 5],
      [6, 8, 9],
      [12, 5, 11],
      [15, 10, 8],
    ];
    const [b0, b1, b2] = baseSets[pyrRound % baseSets.length];
    return {
      b0,
      b1,
      b2,
      m0: b0 + b1,
      m1: b1 + b2,
      top: b0 + b1 + b1 + b2,
    };
  }, [pyrRound]);

  const [pyrM0, setPyrM0] = useState('');
  const [pyrM1, setPyrM1] = useState('');
  const [pyrTop, setPyrTop] = useState('');
  const [pyrMsg, setPyrMsg] = useState<string | null>(null);

  const [probIdx, setProbIdx] = useState(0);
  const [probInput, setProbInput] = useState('');
  const [probMsg, setProbMsg] = useState<string | null>(null);
  const activeProblem = MATH_WORD_PROBLEMS[probIdx % MATH_WORD_PROBLEMS.length];

  const tabs: { id: MathTab; label: string; icon: React.ReactNode }[] = [
    { id: 'posicional', label: 'Bloques C·D·U', icon: <Blocks className="w-4 h-4" /> },
    { id: 'vertical', label: 'Sumas y Restas', icon: <Calculator className="w-4 h-4" /> },
    { id: 'rueda', label: 'Ruedas ×', icon: <CircleDot className="w-4 h-4" /> },
    { id: 'division', label: 'Repartir ÷', icon: <Divide className="w-4 h-4" /> },
    { id: 'piramide', label: 'Pirámides y Retos', icon: <Layers className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {tabs.map((item) => (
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

      {/* 1. BLOQUES VALOR POSICIONAL */}
      {tab === 'posicional' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Construye el número con bloques</h2>
                <p className="text-sm text-slate-600">
                  Agrega Centenas (100), Decenas (10) y Unidades (1) hasta formar el número objetivo.
                </p>
              </div>
              <button
                type="button"
                onClick={generateNewTarget}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Nuevo número
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Centenas */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-800">Centenas (100)</span>
                  <span className="font-mono font-bold text-lg tabular-nums">{cCount}</span>
                </div>
                <div className="min-h-[84px] flex flex-wrap gap-1.5 content-start">
                  {Array.from({ length: cCount }).map((_, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-md bg-emerald-500 border border-emerald-700 grid grid-cols-3 gap-0.5 p-1"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCCount((v) => Math.max(0, v - 1))}
                    className="flex-1 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex justify-center cursor-pointer"
                    aria-label="Quitar centena"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCCount((v) => Math.min(9, v + 1))}
                    className="flex-1 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex justify-center cursor-pointer"
                    aria-label="Agregar centena"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Decenas */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-sky-800">Decenas (10)</span>
                  <span className="font-mono font-bold text-lg tabular-nums">{dCount}</span>
                </div>
                <div className="min-h-[84px] flex flex-wrap gap-1.5 content-start">
                  {Array.from({ length: dCount }).map((_, i) => (
                    <div
                      key={i}
                      className="w-3 h-10 rounded-sm bg-sky-500 border border-sky-700"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDCount((v) => Math.max(0, v - 1))}
                    className="flex-1 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex justify-center cursor-pointer"
                    aria-label="Quitar decena"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDCount((v) => Math.min(9, v + 1))}
                    className="flex-1 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 flex justify-center cursor-pointer"
                    aria-label="Agregar decena"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Unidades */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-800">Unidades (1)</span>
                  <span className="font-mono font-bold text-lg tabular-nums">{uCount}</span>
                </div>
                <div className="min-h-[84px] flex flex-wrap gap-1.5 content-start">
                  {Array.from({ length: uCount }).map((_, i) => (
                    <div
                      key={i}
                      className="w-4 h-4 rounded-sm bg-amber-400 border border-amber-700"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUCount((v) => Math.max(0, v - 1))}
                    className="flex-1 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex justify-center cursor-pointer"
                    aria-label="Quitar unidad"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setUCount((v) => Math.min(9, v + 1))}
                    className="flex-1 py-2 rounded-lg bg-amber-500 text-white hover:bg-amber-600 flex justify-center cursor-pointer"
                    aria-label="Agregar unidad"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-xs text-slate-500">Meta a construir</div>
              <div className="text-5xl font-mono font-bold text-slate-900 tabular-nums">{targetNum}</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-xs text-slate-500">Tu tablero marca</div>
              <div className="text-3xl font-mono font-bold text-sky-700 tabular-nums">{currentTotal}</div>
              <div className="text-xs text-slate-600 font-mono tabular-nums">
                {cCount * 100} + {dCount * 10} + {uCount}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (currentTotal === targetNum) {
                  setPosMsg('¡Exacto! Armaste el número correctamente (+2 estrellas).');
                  playSfx('success', profile.sfxEnabled);
                  speakSpanish(`¡Excelente! Formaste el número ${targetNum}.`, profile.voiceEnabled);
                  onAward(`math_pos_${targetNum}`, 2);
                } else {
                  setPosMsg(
                    currentTotal < targetNum
                      ? `Te falta poco: llevas ${currentTotal} y buscas ${targetNum}.`
                      : `Te pasaste un poco: llevas ${currentTotal} y buscas ${targetNum}.`
                  );
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
            >
              Comprobar número
            </button>

            {posMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {posMsg}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. SUMAS Y RESTAS VERTICALES */}
      {tab === 'vertical' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Tablero vertical C · D · U</h2>
                <p className="text-sm text-slate-600">
                  Resuelve empezando por las Unidades (derecha) hacia las Centenas.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['+', '−'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => {
                      setVertMode(op);
                      setVertInput('');
                      setVertFeedback(null);
                    }}
                    className={`px-3 py-1.5 text-sm font-semibold rounded-md cursor-pointer ${
                      vertMode === op ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    {op === '+' ? 'Sumas (+)' : 'Restas (−)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-center py-6 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-56 font-mono text-4xl font-bold tabular-nums text-slate-900">
                <div className="grid grid-cols-4 text-xs text-slate-500 text-center pb-2 border-b border-slate-200 mb-3">
                  <span></span>
                  <span>C</span>
                  <span>D</span>
                  <span>U</span>
                </div>
                <div className="grid grid-cols-4 text-center">
                  <span></span>
                  <span>{Math.floor(vertProblem.a / 100) || ''}</span>
                  <span>{Math.floor((vertProblem.a % 100) / 10)}</span>
                  <span>{vertProblem.a % 10}</span>
                </div>
                <div className="grid grid-cols-4 text-center border-b-4 border-slate-900 pb-2">
                  <span className={vertMode === '+' ? 'text-rose-600' : 'text-blue-600'}>{vertMode}</span>
                  <span>{Math.floor(vertProblem.b / 100) || ''}</span>
                  <span>{Math.floor((vertProblem.b % 100) / 10)}</span>
                  <span>{vertProblem.b % 10}</span>
                </div>
                <div className="pt-3">
                  <input
                    type="number"
                    value={vertInput}
                    onChange={(e) => setVertInput(e.target.value)}
                    placeholder="?"
                    aria-label="Respuesta de la operación"
                    className="w-full text-right px-3 py-2 text-3xl font-mono font-bold rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  speakSpanish(
                    `Cuánto es ${vertProblem.a} ${vertMode === '+' ? 'más' : 'menos'} ${vertProblem.b}`,
                    profile.voiceEnabled
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
                Escuchar cuenta
              </button>

              <button
                type="button"
                onClick={() => {
                  const val = Number(vertInput);
                  if (val === vertProblem.answer) {
                    setVertFeedback('ok');
                    playSfx('success', profile.sfxEnabled);
                    onAward(`math_vert_${vertMode}_${vertRound}`, 2);
                    setTimeout(() => {
                      setVertRound((r) => r + 1);
                      setVertInput('');
                      setVertFeedback(null);
                    }, 1000);
                  } else {
                    setVertFeedback('retry');
                    playSfx('tryAgain', profile.sfxEnabled);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 cursor-pointer"
              >
                Verificar respuesta
              </button>
            </div>

            {vertFeedback === 'ok' && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-medium">
                ¡Correcto! {vertProblem.a} {vertMode} {vertProblem.b} = {vertProblem.answer}.
              </div>
            )}
            {vertFeedback === 'retry' && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800 font-medium">
                Revisa columna por columna e inténtalo de nuevo.
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Consejo Aprendo Kids</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Siempre alinea las <strong>Unidades (U)</strong> debajo de las Unidades y las{' '}
              <strong>Decenas (D)</strong> debajo de las Decenas. Si en una suma pasas de 9 unidades, llevas 1
              decena a la columna de la izquierda.
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-800">Racha en tablero vertical</div>
              <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                {vertRound} ejercicios resueltos
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. RUEDAS DE MULTIPLICACIÓN */}
      {tab === 'rueda' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Completa la rueda de multiplicar</h2>
                <p className="text-sm text-slate-600">
                  Multiplica el centro (×{wheelFactor}) por cada número del 1 al 10 alrededor de la rueda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  let correctCount = 0;
                  for (let n = 1; n <= 10; n++) {
                    if (Number(wheelValues[n]) === wheelFactor * n) correctCount++;
                  }
                  if (correctCount === 10) {
                    setWheelFeedback(`¡Rueda del ${wheelFactor} completa al 100%! +3 estrellas.`);
                    playSfx('fanfare', profile.sfxEnabled);
                    speakSpanish(`¡Excelente! Completaste la rueda del ${wheelFactor}.`, profile.voiceEnabled);
                    onAward(`math_wheel_${wheelFactor}`, 3);
                  } else {
                    setWheelFeedback(`Llevas ${correctCount} de 10 aciertos en la rueda del ${wheelFactor}.`);
                    playSfx('tryAgain', profile.sfxEnabled);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                Comprobar rueda
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Array.from({ length: 10 }, (_, idx) => idx + 1).map((n) => {
                const expected = wheelFactor * n;
                const val = wheelValues[n] ?? '';
                const isRight = val !== '' && Number(val) === expected;
                return (
                  <div
                    key={n}
                    className={`p-3 rounded-xl border text-center space-y-2 ${
                      isRight ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="text-sm font-mono font-bold text-slate-700 tabular-nums">
                      {wheelFactor} × {n}
                    </div>
                    <input
                      type="number"
                      value={val}
                      onChange={(e) => setWheelValues((prev) => ({ ...prev, [n]: e.target.value }))}
                      placeholder="="
                      aria-label={`${wheelFactor} por ${n}`}
                      className="w-full text-center py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                );
              })}
            </div>

            {wheelFeedback && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800">
                {wheelFeedback}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Elige la tabla central</h3>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((factor) => (
                <button
                  key={factor}
                  type="button"
                  onClick={() => {
                    setWheelFactor(factor);
                    setWheelValues({});
                    setWheelFeedback(null);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`h-11 rounded-xl border font-mono font-bold text-base transition-colors cursor-pointer ${
                    wheelFactor === factor
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  ×{factor}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. DIVISIÓN: REPARTIR EN PARTES IGUALES */}
      {tab === 'division' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Repartir en partes iguales</h2>
                <p className="text-sm text-slate-600">
                  Reparte <strong>{divChallenge.total} manzanas</strong> entre{' '}
                  <strong>{divChallenge.plates} platos</strong> para que todos queden con la misma cantidad.
                </p>
              </div>
              <button
                type="button"
                onClick={() => resetDivisionRound(divRound + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Otro reparto
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">Manzanas sin repartir (residuo):</span>
              <span className="text-2xl font-mono font-bold text-amber-700 tabular-nums">{remainingItems}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {plateCounts.map((cnt, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 bg-white flex flex-col items-center gap-3"
                >
                  <span className="text-xs font-semibold text-slate-500">Plato {idx + 1}</span>
                  <div className="w-24 h-24 rounded-full border-4 border-slate-200 bg-slate-50 flex flex-wrap items-center justify-center gap-1 p-2">
                    {Array.from({ length: cnt }).map((_, itemIdx) => (
                      <span
                        key={itemIdx}
                        className="w-3.5 h-3.5 rounded-full bg-rose-500 border border-rose-700"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => {
                        if (cnt === 0) return;
                        setPlateCounts((prev) => prev.map((v, i) => (i === idx ? v - 1 : v)));
                        playSfx('pop', profile.sfxEnabled);
                      }}
                      className="flex-1 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 flex justify-center cursor-pointer"
                      aria-label={`Quitar del plato ${idx + 1}`}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono font-bold text-base w-6 text-center tabular-nums">{cnt}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (remainingItems === 0) return;
                        setPlateCounts((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)));
                        playSfx('pop', profile.sfxEnabled);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-sky-600 text-white hover:bg-sky-700 flex justify-center cursor-pointer"
                      aria-label={`Agregar al plato ${idx + 1}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Operación de división</h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-2xl font-bold text-slate-900 text-center tabular-nums">
              {divChallenge.total} ÷ {divChallenge.plates}
            </div>
            <button
              type="button"
              onClick={() => {
                const quotient = Math.floor(divChallenge.total / divChallenge.plates);
                const rem = divChallenge.total % divChallenge.plates;
                const allEqual = plateCounts.every((c) => c === quotient);
                if (allEqual && remainingItems === rem) {
                  setDivFeedback(
                    rem === 0
                      ? `¡Exacto! Tocan ${quotient} por plato y sobran 0.`
                      : `¡Muy bien! Tocan ${quotient} por plato y sobran ${rem} de residuo.`
                  );
                  playSfx('success', profile.sfxEnabled);
                  onAward(`math_div_${divRound}`, 2);
                } else {
                  setDivFeedback(
                    'Asegúrate de repartir la mayor cantidad igual posible en cada plato.'
                  );
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 cursor-pointer"
            >
              Comprobar reparto
            </button>

            {divFeedback && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {divFeedback}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. PIRÁMIDES Y PROBLEMAS COLOMBIANOS */}
      {tab === 'piramide' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Pirámide de Sumas */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Pirámide de sumas</h2>
                <p className="text-sm text-slate-600">
                  Cada bloque de arriba es la suma de los dos bloques que lo sostienen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPyrRound((r) => r + 1);
                  setPyrM0('');
                  setPyrM1('');
                  setPyrTop('');
                  setPyrMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Nueva pirámide"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-3 py-4">
              {/* Cima */}
              <input
                type="number"
                value={pyrTop}
                onChange={(e) => setPyrTop(e.target.value)}
                placeholder="Cima"
                aria-label="Cima de la pirámide"
                className="w-28 h-14 text-center font-mono font-bold text-xl rounded-xl border-2 border-amber-400 bg-amber-50 text-slate-900"
              />
              {/* Fila media */}
              <div className="flex gap-3">
                <input
                  type="number"
                  value={pyrM0}
                  onChange={(e) => setPyrM0(e.target.value)}
                  placeholder="?"
                  aria-label="Bloque medio izquierdo"
                  className="w-28 h-14 text-center font-mono font-bold text-xl rounded-xl border border-sky-400 bg-sky-50 text-slate-900"
                />
                <input
                  type="number"
                  value={pyrM1}
                  onChange={(e) => setPyrM1(e.target.value)}
                  placeholder="?"
                  aria-label="Bloque medio derecho"
                  className="w-28 h-14 text-center font-mono font-bold text-xl rounded-xl border border-sky-400 bg-sky-50 text-slate-900"
                />
              </div>
              {/* Base */}
              <div className="flex gap-3">
                {[pyramid.b0, pyramid.b1, pyramid.b2].map((val, idx) => (
                  <div
                    key={idx}
                    className="w-28 h-14 rounded-xl border border-slate-300 bg-slate-100 flex items-center justify-center font-mono font-bold text-xl text-slate-900 tabular-nums"
                  >
                    {val}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (
                  Number(pyrM0) === pyramid.m0 &&
                  Number(pyrM1) === pyramid.m1 &&
                  Number(pyrTop) === pyramid.top
                ) {
                  setPyrMsg('¡Pirámide perfecta! +3 estrellas.');
                  playSfx('success', profile.sfxEnabled);
                  onAward(`math_pyr_${pyrRound}`, 3);
                } else {
                  setPyrMsg('Revisa tus sumas desde la base hasta la cima.');
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 cursor-pointer"
            >
              Comprobar pirámide
            </button>
            {pyrMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {pyrMsg}
              </div>
            )}
          </div>

          {/* Situaciones Problema */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">{activeProblem.context}</div>
                <h2 className="text-xl font-bold text-slate-900">Situación problema</h2>
              </div>
              <button
                type="button"
                onClick={() => speakSpanish(activeProblem.question, profile.voiceEnabled)}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Escuchar problema"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
              </button>
            </div>

            <p className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-base text-slate-800 leading-relaxed">
              {activeProblem.question}
            </p>

            <div className="flex items-center gap-3">
              <input
                type="number"
                value={probInput}
                onChange={(e) => setProbInput(e.target.value)}
                placeholder="Tu respuesta"
                aria-label="Respuesta al problema"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-xl text-slate-900"
              />
              <span className="text-sm font-medium text-slate-600">{activeProblem.unit}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (Number(probInput) === activeProblem.answer) {
                    setProbMsg(`¡Correcto! Son ${activeProblem.answer} ${activeProblem.unit}.`);
                    playSfx('success', profile.sfxEnabled);
                    onAward(`math_${activeProblem.id}`, 3);
                  } else {
                    setProbMsg(`Pista: ${activeProblem.hint}`);
                    playSfx('tryAgain', profile.sfxEnabled);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                Responder
              </button>
              <button
                type="button"
                onClick={() => {
                  setProbIdx((i) => i + 1);
                  setProbInput('');
                  setProbMsg(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Siguiente
              </button>
            </div>

            {probMsg && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{probMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
