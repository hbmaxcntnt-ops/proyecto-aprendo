import React, { useMemo, useState } from 'react';
import { CheckCircle2, Layers, PieChart, RefreshCw, Scale, Volume2 } from 'lucide-react';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';

type FracTab = 'colorea' | 'cantidad' | 'opera';

const FRAC_PROMPTS = [
  { num: 1, den: 2, words: 'Un medio' },
  { num: 3, den: 4, words: 'Tres cuartos' },
  { num: 2, den: 5, words: 'Dos quintos' },
  { num: 5, den: 6, words: 'Cinco sextos' },
  { num: 3, den: 8, words: 'Tres octavos' },
  { num: 2, den: 3, words: 'Dos tercios' },
];

const GROUP_PROMPTS = [
  { num: 1, den: 2, total: 8, itemLabel: 'estrellas' },
  { num: 2, den: 3, total: 9, itemLabel: 'fresas' },
  { num: 1, den: 4, total: 12, itemLabel: 'manzanas' },
  { num: 3, den: 5, total: 10, itemLabel: 'monedas' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

interface FraccionesWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number) => void;
}

export const FraccionesWorld: React.FC<FraccionesWorldProps> = ({ profile, onAward }) => {
  const [tab, setTab] = useState<FracTab>('colorea');

  // 1. Colorea la fracción
  const [promptIdx, setPromptIdx] = useState(0);
  const [shapeMode, setShapeMode] = useState<'circle' | 'bar'>('circle');
  const [shadedSlices, setShadedSlices] = useState<boolean[]>([false, false, false, false]);
  const [coloreaMsg, setColoreaMsg] = useState<string | null>(null);

  const activePrompt = FRAC_PROMPTS[promptIdx % FRAC_PROMPTS.length];

  const selectPrompt = (nextIdx: number) => {
    const p = FRAC_PROMPTS[nextIdx % FRAC_PROMPTS.length];
    setPromptIdx(nextIdx);
    setShadedSlices(Array(p.den).fill(false));
    setColoreaMsg(null);
    playSfx('pop', profile.sfxEnabled);
  };

  // Sync array length if needed
  const currentSlices =
    shadedSlices.length === activePrompt.den
      ? shadedSlices
      : Array(activePrompt.den).fill(false);

  const shadedCount = currentSlices.filter(Boolean).length;

  // 2. Fracción de una cantidad
  const [groupIdx, setGroupIdx] = useState(0);
  const activeGroup = GROUP_PROMPTS[groupIdx % GROUP_PROMPTS.length];
  const [selectedItems, setSelectedItems] = useState<boolean[]>(() =>
    Array(activeGroup.total).fill(false)
  );
  const [groupMsg, setGroupMsg] = useState<string | null>(null);

  const activeGroupItems =
    selectedItems.length === activeGroup.total
      ? selectedItems
      : Array(activeGroup.total).fill(false);
  const selectedGroupCount = activeGroupItems.filter(Boolean).length;

  // 3. Compara y Suma
  const [cmpRound, setCmpRound] = useState(0);
  const [cmpMsg, setCmpMsg] = useState<string | null>(null);
  const cmpChallenge = useMemo(() => {
    const pairs = [
      { n1: 3, d1: 4, n2: 1, d2: 4 },
      { n1: 2, d1: 6, n2: 4, d2: 6 },
      { n1: 1, d1: 2, n2: 2, d2: 4 },
      { n1: 5, d1: 8, n2: 3, d2: 8 },
    ];
    return pairs[cmpRound % pairs.length];
  }, [cmpRound]);

  const [sumRound, setSumRound] = useState(0);
  const [sumInput, setSumInput] = useState('');
  const [sumMsg, setSumMsg] = useState<string | null>(null);
  const sumChallenge = useMemo(() => {
    const items = [
      { a: 2, b: 3, den: 6, op: '+' as const },
      { a: 1, b: 2, den: 4, op: '+' as const },
      { a: 5, b: 2, den: 8, op: '−' as const },
      { a: 6, b: 4, den: 7, op: '−' as const },
    ];
    return items[sumRound % items.length];
  }, [sumRound]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { id: 'colorea' as const, label: 'Colorea la fracción', icon: <PieChart className="w-4 h-4" /> },
          { id: 'cantidad' as const, label: 'Fracción de un grupo', icon: <Layers className="w-4 h-4" /> },
          { id: 'opera' as const, label: 'Compara y suma', icon: <Scale className="w-4 h-4" /> },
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

      {/* 1. COLOREA LA FRACCIÓN */}
      {tab === 'colorea' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Toca las partes para colorear</h2>
                <p className="text-sm text-slate-600">
                  El denominador ({activePrompt.den}) indica las partes iguales; el numerador (
                  {activePrompt.num}) cuántas pintar.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['circle', 'bar'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setShapeMode(mode)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      shapeMode === mode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    {mode === 'circle' ? 'Círculo' : 'Barra'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center py-6 rounded-2xl bg-slate-50 border border-slate-200 min-h-[260px]">
              {shapeMode === 'circle' ? (
                <svg viewBox="0 0 220 220" className="w-56 h-56">
                  {Array.from({ length: activePrompt.den }).map((_, idx) => {
                    const angleStep = 360 / activePrompt.den;
                    const startAngle = idx * angleStep;
                    const endAngle = (idx + 1) * angleStep;
                    const active = currentSlices[idx];
                    return (
                      <path
                        key={idx}
                        d={slicePath(110, 110, 95, startAngle, endAngle)}
                        fill={active ? '#0D9488' : '#FFFFFF'}
                        stroke="#0F172A"
                        strokeWidth="2.5"
                        className="cursor-pointer transition-colors hover:opacity-90"
                        onClick={() => {
                          setShadedSlices(currentSlices.map((v, i) => (i === idx ? !v : v)));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                      />
                    );
                  })}
                </svg>
              ) : (
                <div className="flex w-full max-w-md h-24 rounded-xl overflow-hidden border-2 border-slate-900 bg-white mx-4">
                  {Array.from({ length: activePrompt.den }).map((_, idx) => {
                    const active = currentSlices[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setShadedSlices(currentSlices.map((v, i) => (i === idx ? !v : v)));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                        aria-label={`Parte ${idx + 1}`}
                        className={`flex-1 border-r last:border-r-0 border-slate-900 transition-colors cursor-pointer ${
                          active ? 'bg-teal-600' : 'bg-white hover:bg-teal-50'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Fracción objetivo</div>
                <div className="text-lg font-bold text-slate-900">{activePrompt.words}</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakSpanish(`Colorea ${activePrompt.words}`, profile.voiceEnabled)
                }
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Escuchar fracción"
              >
                <Volume2 className="w-4 h-4 text-teal-600" />
              </button>
            </div>

            <div className="flex items-center justify-around p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Debes pintar</div>
                <div className="font-mono font-bold text-3xl text-slate-900 leading-none">
                  <div>{activePrompt.num}</div>
                  <div className="border-t-2 border-slate-900 my-1" />
                  <div>{activePrompt.den}</div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Tu figura</div>
                <div className="font-mono font-bold text-3xl text-teal-700 leading-none">
                  <div>{shadedCount}</div>
                  <div className="border-t-2 border-teal-700 my-1" />
                  <div>{activePrompt.den}</div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (shadedCount === activePrompt.num) {
                    setColoreaMsg('¡Perfecto! Pintaste la fracción exacta (+2 estrellas).');
                    playSfx('success', profile.sfxEnabled);
                    onAward(`frac_colorea_${activePrompt.num}_${activePrompt.den}`, 2);
                  } else {
                    setColoreaMsg(`Llevas ${shadedCount} partes pintadas y necesitas ${activePrompt.num}.`);
                    playSfx('tryAgain', profile.sfxEnabled);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 cursor-pointer"
              >
                Comprobar
              </button>
              <button
                type="button"
                onClick={() => selectPrompt(promptIdx + 1)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Siguiente
              </button>
            </div>

            {coloreaMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {coloreaMsg}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. FRACCIÓN DE UNA CANTIDAD */}
      {tab === 'cantidad' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Selecciona {activeGroup.num}/{activeGroup.den} de las {activeGroup.total}{' '}
                  {activeGroup.itemLabel}
                </h2>
                <p className="text-sm text-slate-600">
                  Divide el grupo total entre {activeGroup.den} y toma {activeGroup.num} parte(s).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = groupIdx + 1;
                  const nextG = GROUP_PROMPTS[next % GROUP_PROMPTS.length];
                  setGroupIdx(next);
                  setSelectedItems(Array(nextG.total).fill(false));
                  setGroupMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Siguiente grupo"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              {activeGroupItems.map((selected, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedItems(activeGroupItems.map((v, i) => (i === idx ? !v : v)));
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`h-16 rounded-xl border-2 font-semibold text-sm transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-600 text-white border-teal-800'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                  }`}
                >
                  #{idx + 1} {selected ? '✓' : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="text-sm text-slate-600">
              Seleccionaste:{' '}
              <strong className="font-mono text-lg text-slate-900 tabular-nums">
                {selectedGroupCount} de {activeGroup.total}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => {
                const expected = (activeGroup.total / activeGroup.den) * activeGroup.num;
                if (selectedGroupCount === expected) {
                  setGroupMsg(`¡Excelente! ${activeGroup.num}/${activeGroup.den} de ${activeGroup.total} es ${expected}.`);
                  playSfx('success', profile.sfxEnabled);
                  onAward(`frac_group_${groupIdx}`, 2);
                } else {
                  setGroupMsg(`Pista: ${activeGroup.total} ÷ ${activeGroup.den} = ${activeGroup.total / activeGroup.den}.`);
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 cursor-pointer"
            >
              Comprobar cantidad
            </button>
            {groupMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {groupMsg}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. COMPARA Y SUMA FRACCIONES */}
      {tab === 'opera' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Comparar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">¿Mayor, menor o igual?</h2>
              <button
                type="button"
                onClick={() => {
                  setCmpRound((r) => r + 1);
                  setCmpMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Nueva comparación"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {[
                { n: cmpChallenge.n1, d: cmpChallenge.d1, color: 'bg-sky-500' },
                { n: cmpChallenge.n2, d: cmpChallenge.d2, color: 'bg-amber-500' },
              ].map((f, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="font-mono font-bold text-base text-slate-900 tabular-nums">
                    {f.n}/{f.d}
                  </div>
                  <div className="flex h-8 rounded-lg overflow-hidden border border-slate-800 bg-white">
                    {Array.from({ length: f.d }).map((_, s) => (
                      <div
                        key={s}
                        className={`flex-1 border-r last:border-r-0 border-slate-800 ${
                          s < f.n ? f.color : 'bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {(['>', '<', '='] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    const v1 = cmpChallenge.n1 / cmpChallenge.d1;
                    const v2 = cmpChallenge.n2 / cmpChallenge.d2;
                    const expected = v1 > v2 ? '>' : v1 < v2 ? '<' : '=';
                    if (sym === expected) {
                      setCmpMsg(`¡Correcto! ${cmpChallenge.n1}/${cmpChallenge.d1} ${sym} ${cmpChallenge.n2}/${cmpChallenge.d2}.`);
                      playSfx('success', profile.sfxEnabled);
                      onAward(`frac_cmp_${cmpRound}`, 2);
                    } else {
                      setCmpMsg('Observa el tamaño pintado en cada barra e inténtalo de nuevo.');
                      playSfx('tryAgain', profile.sfxEnabled);
                    }
                  }}
                  className="h-12 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-600 font-mono font-bold text-2xl text-slate-900 cursor-pointer"
                >
                  {sym}
                </button>
              ))}
            </div>
            {cmpMsg && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{cmpMsg}</span>
              </div>
            )}
          </div>

          {/* Suma y Resta igual denominador */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Suma y resta homogénea</h2>
              <button
                type="button"
                onClick={() => {
                  setSumRound((r) => r + 1);
                  setSumInput('');
                  setSumMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Siguiente operación"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-4 font-mono font-bold text-3xl text-slate-900 tabular-nums">
              <span>
                {sumChallenge.a}/{sumChallenge.den}
              </span>
              <span>{sumChallenge.op}</span>
              <span>
                {sumChallenge.b}/{sumChallenge.den}
              </span>
              <span>=</span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={sumInput}
                  onChange={(e) => setSumInput(e.target.value)}
                  placeholder="?"
                  aria-label="Numerador resultado"
                  className="w-16 text-center py-1 rounded-lg border border-slate-300 bg-white text-2xl"
                />
                <span>/{sumChallenge.den}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const expected =
                  sumChallenge.op === '+'
                    ? sumChallenge.a + sumChallenge.b
                    : sumChallenge.a - sumChallenge.b;
                if (Number(sumInput) === expected) {
                  setSumMsg(`¡Muy bien! El resultado es ${expected}/${sumChallenge.den}.`);
                  playSfx('success', profile.sfxEnabled);
                  onAward(`frac_sum_${sumRound}`, 2);
                } else {
                  setSumMsg(
                    `Cuando los denominadores son iguales (${sumChallenge.den}), solo operas los numeradores.`
                  );
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 cursor-pointer"
            >
              Verificar fracción
            </button>

            {sumMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {sumMsg}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
