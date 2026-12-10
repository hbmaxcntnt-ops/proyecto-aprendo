import React, { useState } from 'react';
import { Check, Layers, PieChart, RefreshCw, Scale, Volume2 } from 'lucide-react';
import { CurriculumPicture, MascotSpeechBubble, PictureKey } from '../components/MascotSvg';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';
import { buildIndexDeck } from '../utils/questionPool';

type FracTab = 'colorea' | 'cantidad' | 'opera';

interface FracPrompt {
  num: number;
  den: number;
  words: string;
}

const FRAC_PROMPTS: FracPrompt[] = [
  { num: 1, den: 2, words: 'Un medio' },
  { num: 1, den: 3, words: 'Un tercio' },
  { num: 2, den: 3, words: 'Dos tercios' },
  { num: 1, den: 4, words: 'Un cuarto' },
  { num: 3, den: 4, words: 'Tres cuartos' },
  { num: 1, den: 5, words: 'Un quinto' },
  { num: 2, den: 5, words: 'Dos quintos' },
  { num: 4, den: 5, words: 'Cuatro quintos' },
  { num: 1, den: 6, words: 'Un sexto' },
  { num: 5, den: 6, words: 'Cinco sextos' },
  { num: 3, den: 8, words: 'Tres octavos' },
  { num: 5, den: 8, words: 'Cinco octavos' },
  { num: 7, den: 8, words: 'Siete octavos' },
  { num: 3, den: 10, words: 'Tres décimos' },
  { num: 7, den: 10, words: 'Siete décimos' },
  { num: 2, den: 6, words: 'Dos sextos' },
];

interface GroupPrompt {
  num: number;
  den: number;
  total: number;
  itemLabel: string;
  picture: PictureKey;
}

const GROUP_PROMPTS: GroupPrompt[] = [
  { num: 1, den: 2, total: 8, itemLabel: 'estrellas', picture: 'estrella' },
  { num: 2, den: 3, total: 9, itemLabel: 'fresas', picture: 'fresa' },
  { num: 1, den: 4, total: 12, itemLabel: 'manzanas', picture: 'manzana' },
  { num: 3, den: 5, total: 10, itemLabel: 'monedas', picture: 'moneda' },
  { num: 1, den: 3, total: 6, itemLabel: 'galletas', picture: 'galleta' },
  { num: 3, den: 4, total: 8, itemLabel: 'dulces', picture: 'dulce' },
  { num: 1, den: 2, total: 10, itemLabel: 'bananos', picture: 'banano' },
  { num: 2, den: 5, total: 10, itemLabel: 'uvas', picture: 'uvas' },
  { num: 2, den: 3, total: 12, itemLabel: 'naranjas', picture: 'naranja' },
  { num: 1, den: 2, total: 6, itemLabel: 'arepas', picture: 'arepa' },
  { num: 3, den: 4, total: 12, itemLabel: 'mangos', picture: 'mango' },
  { num: 4, den: 5, total: 10, itemLabel: 'patos', picture: 'pato' },
];

const COMPARE_PAIRS = [
  { n1: 3, d1: 4, n2: 1, d2: 4 },
  { n1: 2, d1: 6, n2: 4, d2: 6 },
  { n1: 1, d1: 2, n2: 2, d2: 4 },
  { n1: 5, d1: 8, n2: 3, d2: 8 },
  { n1: 1, d1: 3, n2: 1, d2: 6 },
  { n1: 2, d1: 3, n2: 4, d2: 6 },
  { n1: 3, d1: 5, n2: 2, d2: 5 },
  { n1: 1, d1: 4, n2: 2, d2: 8 },
  { n1: 3, d1: 8, n2: 6, d2: 8 },
  { n1: 4, d1: 5, n2: 1, d2: 5 },
  { n1: 1, d1: 2, n2: 3, d2: 6 },
  { n1: 2, d1: 4, n2: 3, d2: 4 },
];

const SUM_PROBLEMS: { a: number; b: number; den: number; op: '+' | '−' }[] = [
  { a: 2, b: 3, den: 6, op: '+' },
  { a: 1, b: 2, den: 4, op: '+' },
  { a: 5, b: 2, den: 8, op: '−' },
  { a: 6, b: 4, den: 7, op: '−' },
  { a: 1, b: 1, den: 3, op: '+' },
  { a: 2, b: 2, den: 5, op: '+' },
  { a: 4, b: 1, den: 5, op: '−' },
  { a: 3, b: 4, den: 8, op: '+' },
  { a: 7, b: 3, den: 10, op: '−' },
  { a: 3, b: 5, den: 10, op: '+' },
  { a: 5, b: 1, den: 6, op: '−' },
  { a: 2, b: 1, den: 4, op: '+' },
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

  // 1. Colorea la fracción (non-repeating shuffled deck + Pizza/Círculo/Chocolate)
  const [promptDeck, setPromptDeck] = useState<number[]>(() => buildIndexDeck(FRAC_PROMPTS.length));
  const [shapeMode, setShapeMode] = useState<'pizza' | 'circle' | 'chocolate'>('pizza');
  const activePrompt = FRAC_PROMPTS[promptDeck[0] ?? 0];
  const [shadedSlices, setShadedSlices] = useState<boolean[]>(() =>
    Array(activePrompt.den).fill(false)
  );
  const [coloreaStatus, setColoreaStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [coloreaMsg, setColoreaMsg] = useState<string | null>(null);

  const nextPrompt = () => {
    setPromptDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      const nextDeck = rest.length > 0 ? rest : buildIndexDeck(FRAC_PROMPTS.length, last);
      const nextP = FRAC_PROMPTS[nextDeck[0]];
      setShadedSlices(Array(nextP.den).fill(false));
      return nextDeck;
    });
    setColoreaStatus('idle');
    setColoreaMsg(null);
    playSfx('pop', profile.sfxEnabled);
  };

  const currentSlices =
    shadedSlices.length === activePrompt.den
      ? shadedSlices
      : Array(activePrompt.den).fill(false);
  const shadedCount = currentSlices.filter(Boolean).length;

  // 2. Fracción de una cantidad (non-repeating shuffled deck + SVG illustrations)
  const [groupDeck, setGroupDeck] = useState<number[]>(() => buildIndexDeck(GROUP_PROMPTS.length));
  const activeGroup = GROUP_PROMPTS[groupDeck[0] ?? 0];
  const [selectedItems, setSelectedItems] = useState<boolean[]>(() =>
    Array(activeGroup.total).fill(false)
  );
  const [groupStatus, setGroupStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [groupMsg, setGroupMsg] = useState<string | null>(null);

  const activeGroupItems =
    selectedItems.length === activeGroup.total
      ? selectedItems
      : Array(activeGroup.total).fill(false);
  const selectedGroupCount = activeGroupItems.filter(Boolean).length;

  const nextGroupPrompt = () => {
    setGroupDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      const nextDeck = rest.length > 0 ? rest : buildIndexDeck(GROUP_PROMPTS.length, last);
      const nextG = GROUP_PROMPTS[nextDeck[0]];
      setSelectedItems(Array(nextG.total).fill(false));
      return nextDeck;
    });
    setGroupStatus('idle');
    setGroupMsg(null);
    playSfx('pop', profile.sfxEnabled);
  };

  // 3. Compara y Suma (non-repeating shuffled decks + visual bars)
  const [cmpDeck, setCmpDeck] = useState<number[]>(() => buildIndexDeck(COMPARE_PAIRS.length));
  const [cmpStatus, setCmpStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [cmpMsg, setCmpMsg] = useState<string | null>(null);
  const cmpChallenge = COMPARE_PAIRS[cmpDeck[0] ?? 0];

  const [sumDeck, setSumDeck] = useState<number[]>(() => buildIndexDeck(SUM_PROBLEMS.length));
  const [sumInput, setSumInput] = useState('');
  const [sumStatus, setSumStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [sumMsg, setSumMsg] = useState<string | null>(null);
  const sumChallenge = SUM_PROBLEMS[sumDeck[0] ?? 0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { id: 'colorea' as const, label: 'Colorea la fracción', icon: <PieChart className="w-4 h-4" /> },
          { id: 'cantidad' as const, label: 'Fracción con dibujos', icon: <Layers className="w-4 h-4" /> },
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
                <h2 className="text-xl font-bold text-slate-900">Toca las porciones para pintar</h2>
                <p className="text-sm text-slate-600">
                  Total de partes: <strong>{activePrompt.den}</strong> · Partes a pintar:{' '}
                  <strong>{activePrompt.num}</strong>.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'pizza' as const, label: 'Pizza' },
                  { id: 'circle' as const, label: 'Círculo' },
                  { id: 'chocolate' as const, label: 'Chocolate' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setShapeMode(mode.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      shapeMode === mode.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center py-6 rounded-2xl bg-amber-50/40 border border-amber-200/70 min-h-[260px]">
              {shapeMode === 'pizza' ? (
                <svg viewBox="0 0 240 240" className="w-60 h-60">
                  <circle cx="120" cy="120" r="106" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.5" />
                  {Array.from({ length: activePrompt.den }).map((_, idx) => {
                    const angleStep = 360 / activePrompt.den;
                    const startAngle = idx * angleStep;
                    const endAngle = (idx + 1) * angleStep;
                    const active = currentSlices[idx];
                    const mid = polarToCartesian(120, 120, 56, startAngle + angleStep / 2);
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onClick={() => {
                          setShadedSlices(currentSlices.map((v, i) => (i === idx ? !v : v)));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                      >
                        <path
                          d={slicePath(120, 120, 92, startAngle, endAngle)}
                          fill={active ? '#FDE047' : '#FFFBEB'}
                          stroke="#0F172A"
                          strokeWidth="2.5"
                          className="transition-colors hover:opacity-90"
                        />
                        {active && (
                          <circle cx={mid.x} cy={mid.y} r="7" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
                        )}
                      </g>
                    );
                  })}
                </svg>
              ) : shapeMode === 'circle' ? (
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
                <div className="flex w-full max-w-md h-24 rounded-xl overflow-hidden border-4 border-[#451A03] bg-[#FFFBEB] mx-4 shadow-sm">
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
                        aria-label={`Cuadrito de chocolate ${idx + 1}`}
                        className={`flex-1 border-r last:border-r-0 border-[#451A03] transition-colors cursor-pointer flex items-center justify-center ${
                          active ? 'bg-[#78350F]' : 'bg-white hover:bg-amber-50'
                        }`}
                      >
                        <span
                          className={`w-3/5 h-3/5 rounded border ${
                            active ? 'border-[#B45309] bg-[#92400E]' : 'border-slate-200'
                          }`}
                        />
                      </button>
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
                    setColoreaStatus('ok');
                    setColoreaMsg(`¡Perfecto, ${profile.name}! Pintaste ${activePrompt.words} (+2 estrellas).`);
                    playSfx('success', profile.sfxEnabled);
                    speakSpanish(`¡Perfecto! ${activePrompt.words}.`, profile.voiceEnabled);
                    onAward(`frac_colorea_${activePrompt.num}_${activePrompt.den}`, 2);
                  } else {
                    setColoreaStatus('try');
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
                onClick={nextPrompt}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Siguiente
              </button>
            </div>

            {coloreaMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={coloreaStatus === 'ok' ? 'success' : 'try'}
                message={coloreaMsg}
              />
            )}
          </div>
        </div>
      )}

      {/* 2. FRACCIÓN DE UNA CANTIDAD (CON DIBUJOS REALES) */}
      {tab === 'cantidad' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Toca {activeGroup.num}/{activeGroup.den} de las {activeGroup.total}{' '}
                  {activeGroup.itemLabel}
                </h2>
                <p className="text-sm text-slate-600">
                  Reparte el grupo entre {activeGroup.den} partes iguales y selecciona {activeGroup.num}.
                </p>
              </div>
              <button
                type="button"
                onClick={nextGroupPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Otro grupo
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-teal-50/40 border border-teal-200/70">
              {activeGroupItems.map((selected, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedItems(activeGroupItems.map((v, i) => (i === idx ? !v : v)));
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`relative h-24 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    selected
                      ? 'bg-teal-600 border-teal-800 scale-[1.02] shadow-sm'
                      : 'bg-white border-slate-200 hover:border-teal-400'
                  }`}
                  aria-label={`${activeGroup.itemLabel} ${idx + 1}`}
                >
                  <CurriculumPicture picture={activeGroup.picture} className="w-12 h-12" />
                  {selected && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white text-teal-700 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <CurriculumPicture picture={activeGroup.picture} className="w-12 h-12 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Seleccionaste</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {selectedGroupCount} de {activeGroup.total}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const expected = (activeGroup.total / activeGroup.den) * activeGroup.num;
                if (selectedGroupCount === expected) {
                  setGroupStatus('ok');
                  setGroupMsg(
                    `¡Excelente! ${activeGroup.num}/${activeGroup.den} de ${activeGroup.total} ${activeGroup.itemLabel} son ${expected}.`
                  );
                  playSfx('success', profile.sfxEnabled);
                  speakSpanish(`¡Muy bien! Son ${expected} ${activeGroup.itemLabel}.`, profile.voiceEnabled);
                  onAward(`frac_group_${activeGroup.num}_${activeGroup.den}_${activeGroup.total}`, 2);
                } else {
                  setGroupStatus('try');
                  setGroupMsg(
                    `Pista: primero divide ${activeGroup.total} ÷ ${activeGroup.den} = ${
                      activeGroup.total / activeGroup.den
                    } por grupo.`
                  );
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 cursor-pointer"
            >
              Comprobar cantidad
            </button>
            {groupMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={groupStatus === 'ok' ? 'success' : 'try'}
                message={groupMsg}
              />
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
                  setCmpDeck((prev) => {
                    const last = prev[0];
                    const rest = prev.slice(1);
                    return rest.length > 0 ? rest : buildIndexDeck(COMPARE_PAIRS.length, last);
                  });
                  setCmpStatus('idle');
                  setCmpMsg(null);
                  playSfx('pop', profile.sfxEnabled);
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
                  <div className="flex h-9 rounded-lg overflow-hidden border border-slate-800 bg-white">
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
                      setCmpStatus('ok');
                      setCmpMsg(`¡Correcto! ${cmpChallenge.n1}/${cmpChallenge.d1} ${sym} ${cmpChallenge.n2}/${cmpChallenge.d2}.`);
                      playSfx('success', profile.sfxEnabled);
                      onAward(`frac_cmp_${cmpChallenge.n1}_${cmpChallenge.d1}_${cmpChallenge.n2}_${cmpChallenge.d2}`, 2);
                    } else {
                      setCmpStatus('try');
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
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={cmpStatus === 'ok' ? 'success' : 'try'}
                message={cmpMsg}
              />
            )}
          </div>

          {/* Suma y Resta igual denominador */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Suma y resta homogénea</h2>
              <button
                type="button"
                onClick={() => {
                  setSumDeck((prev) => {
                    const last = prev[0];
                    const rest = prev.slice(1);
                    return rest.length > 0 ? rest : buildIndexDeck(SUM_PROBLEMS.length, last);
                  });
                  setSumInput('');
                  setSumStatus('idle');
                  setSumMsg(null);
                  playSfx('pop', profile.sfxEnabled);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Siguiente operación"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-center gap-4 font-mono font-bold text-3xl text-slate-900 tabular-nums">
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

              {/* Visual fraction bar */}
              <div className="flex h-6 rounded-lg overflow-hidden border border-slate-700 bg-white">
                {Array.from({ length: sumChallenge.den }).map((_, idx) => {
                  const first = idx < sumChallenge.a;
                  const secondAdd = sumChallenge.op === '+' && idx >= sumChallenge.a && idx < sumChallenge.a + sumChallenge.b;
                  const subRemoved = sumChallenge.op === '−' && idx >= sumChallenge.a - sumChallenge.b && idx < sumChallenge.a;
                  return (
                    <div
                      key={idx}
                      className={`flex-1 border-r last:border-r-0 border-slate-700 ${
                        subRemoved
                          ? 'bg-rose-200'
                          : first
                          ? 'bg-teal-500'
                          : secondAdd
                          ? 'bg-amber-400'
                          : 'bg-white'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const expected =
                  sumChallenge.op === '+'
                    ? sumChallenge.a + sumChallenge.b
                    : sumChallenge.a - sumChallenge.b;
                if (sumInput !== '' && Number(sumInput) === expected) {
                  setSumStatus('ok');
                  setSumMsg(`¡Muy bien! El resultado es ${expected}/${sumChallenge.den}.`);
                  playSfx('success', profile.sfxEnabled);
                  onAward(`frac_sum_${sumChallenge.a}_${sumChallenge.b}_${sumChallenge.den}`, 2);
                } else {
                  setSumStatus('try');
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
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={sumStatus === 'ok' ? 'success' : 'try'}
                message={sumMsg}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
