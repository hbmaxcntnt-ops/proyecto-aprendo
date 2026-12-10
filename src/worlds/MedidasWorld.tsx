import React, { useMemo, useState } from 'react';
import { Clock, Coins, RefreshCw, Ruler, Scale, Shuffle, Volume2 } from 'lucide-react';
import { CurriculumPicture, MascotSpeechBubble, PictureKey } from '../components/MascotSvg';
import {
  COLOMBIAN_CURRENCY,
  DON_PEDRO_STORE_ITEMS,
  formatCop,
} from '../data/mathAndBonusesData';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';
import { buildIndexDeck, shuffleArray } from '../utils/questionPool';

type MedidasTab = 'regla' | 'balanza' | 'reloj' | 'tienda';

interface RulerChallenge {
  cm: number;
  kind: 'lapiz' | 'crayon' | 'pincel' | 'llave';
  label: string;
  colorHex: string;
}

const RULER_CHALLENGES: RulerChallenge[] = [
  { cm: 7, kind: 'lapiz', label: 'el lápiz amarillo', colorHex: '#FACC15' },
  { cm: 11, kind: 'crayon', label: 'el crayón azul', colorHex: '#38BDF8' },
  { cm: 5, kind: 'llave', label: 'la llave dorada', colorHex: '#F59E0B' },
  { cm: 9, kind: 'pincel', label: 'el pincel rojo', colorHex: '#EF4444' },
  { cm: 13, kind: 'lapiz', label: 'el lápiz verde', colorHex: '#22C55E' },
  { cm: 6, kind: 'crayon', label: 'el crayón morado', colorHex: '#A855F7' },
  { cm: 8, kind: 'pincel', label: 'el pincel azul', colorHex: '#2563EB' },
  { cm: 10, kind: 'lapiz', label: 'el lápiz naranja', colorHex: '#FB923C' },
  { cm: 4, kind: 'llave', label: 'la llave plateada', colorHex: '#94A3B8' },
  { cm: 12, kind: 'crayon', label: 'el crayón rosa', colorHex: '#F472B6' },
];

interface BalanceScenario {
  left: string;
  leftKg: number;
  leftPic: PictureKey;
  right: string;
  rightKg: number;
  rightPic: PictureKey;
  heavier: 'left' | 'right';
}

const BALANCE_SCENARIOS: BalanceScenario[] = [
  { left: 'Sandía', leftKg: 4, leftPic: 'sandia', right: 'Manzana', rightKg: 0.2, rightPic: 'manzana', heavier: 'left' },
  { left: 'Cuaderno', leftKg: 0.4, leftPic: 'cuaderno', right: 'Morral con libros', rightKg: 3, rightPic: 'morral', heavier: 'right' },
  { left: 'Perro', leftKg: 12, leftPic: 'perro', right: 'Gato', rightKg: 4, rightPic: 'gato', heavier: 'left' },
  { left: 'Abeja', leftKg: 0.01, leftPic: 'abeja', right: 'Oso', rightKg: 85, rightPic: 'oso', heavier: 'right' },
  { left: 'Ballena', leftKg: 900, leftPic: 'ballena', right: 'Pez', rightKg: 1, rightPic: 'pez', heavier: 'left' },
  { left: 'Pelota', leftKg: 0.5, leftPic: 'pelota', right: 'Carro', rightKg: 800, rightPic: 'carro', heavier: 'right' },
  { left: 'León', leftKg: 150, leftPic: 'leon', right: 'Pato', rightKg: 2, rightPic: 'pato', heavier: 'left' },
  { left: 'Fresa', leftKg: 0.05, leftPic: 'fresa', right: 'Queso', rightKg: 1.5, rightPic: 'queso', heavier: 'right' },
  { left: 'Tortuga', leftKg: 8, leftPic: 'tortuga', right: 'Galleta', rightKg: 0.1, rightPic: 'galleta', heavier: 'left' },
  { left: 'Dulce', leftKg: 0.02, leftPic: 'dulce', right: 'Libro', rightKg: 0.8, rightPic: 'libro', heavier: 'right' },
];

const BEAKER_TARGETS = [250, 500, 750, 1000, 150, 400, 650, 850, 300, 600];

interface ClockPreset {
  h: number;
  m: number;
  text: string;
}

const CLOCK_PRESETS: ClockPreset[] = [
  { h: 4, m: 30, text: 'cuatro y media' },
  { h: 7, m: 15, text: 'siete y cuarto' },
  { h: 9, m: 45, text: 'nueve y cuarenta y cinco' },
  { h: 2, m: 0, text: 'dos en punto' },
  { h: 11, m: 20, text: 'once y veinte' },
  { h: 6, m: 0, text: 'seis en punto' },
  { h: 1, m: 30, text: 'una y media' },
  { h: 3, m: 15, text: 'tres y cuarto' },
  { h: 8, m: 40, text: 'ocho y cuarenta' },
  { h: 10, m: 10, text: 'diez y diez' },
  { h: 12, m: 30, text: 'doce y media' },
  { h: 5, m: 25, text: 'cinco y veinticinco' },
  { h: 7, m: 50, text: 'siete y cincuenta' },
  { h: 9, m: 0, text: 'nueve en punto' },
  { h: 3, m: 35, text: 'tres y treinta y cinco' },
  { h: 11, m: 45, text: 'once y cuarenta y cinco' },
];

function formatClockText(h: number, m: number): string {
  return `${h}:${m.toString().padStart(2, '0')}`;
}

interface MedidasWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number) => void;
}

export const MedidasWorld: React.FC<MedidasWorldProps> = ({ profile, onAward }) => {
  const [tab, setTab] = useState<MedidasTab>('regla');

  // 1. Regla (shuffled non-repeating objects & lengths)
  const [rulerDeck, setRulerDeck] = useState<number[]>(() => buildIndexDeck(RULER_CHALLENGES.length));
  const [pencilOffset, setPencilOffset] = useState(1);
  const [rulerGuess, setRulerGuess] = useState('');
  const [rulerStatus, setRulerStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [rulerMsg, setRulerMsg] = useState<string | null>(null);
  const activeRuler = RULER_CHALLENGES[rulerDeck[0] ?? 0];

  // 2. Balanza & Capacidad (shuffled non-repeating illustrated pairs + Beaker target challenge)
  const [balDeck, setBalDeck] = useState<number[]>(() => buildIndexDeck(BALANCE_SCENARIOS.length));
  const [balStatus, setBalStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [balMsg, setBalMsg] = useState<string | null>(null);
  const balanceItems = BALANCE_SCENARIOS[balDeck[0] ?? 0];

  const [beakerMl, setBeakerMl] = useState(250);
  const [beakerDeck, setBeakerDeck] = useState<number[]>(() => buildIndexDeck(BEAKER_TARGETS.length));
  const [beakerStatus, setBeakerStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [beakerMsg, setBeakerMsg] = useState<string | null>(null);
  const targetBeakerMl = BEAKER_TARGETS[beakerDeck[0] ?? 0];

  // 3. Reloj interactivo (shuffled 16+ times + 2 modes: poner manecillas / leer reloj)
  const [clockMode, setClockMode] = useState<'poner' | 'leer'>('poner');
  const [clockHour, setClockHour] = useState(3);
  const [clockMinute, setClockMinute] = useState(0);
  const [clockDeck, setClockDeck] = useState<number[]>(() => buildIndexDeck(CLOCK_PRESETS.length));
  const [clockStatus, setClockStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [clockMsg, setClockMsg] = useState<string | null>(null);
  const targetTime = CLOCK_PRESETS[clockDeck[0] ?? 0];

  const readOptions = useMemo(() => {
    const correctStr = formatClockText(targetTime.h, targetTime.m);
    const distractors = shuffleArray(
      CLOCK_PRESETS.filter((p) => formatClockText(p.h, p.m) !== correctStr)
    )
      .slice(0, 3)
      .map((p) => formatClockText(p.h, p.m));
    return shuffleArray([correctStr, ...distractors]);
  }, [targetTime]);

  const advanceClockRound = () => {
    setClockDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      return rest.length > 0 ? rest : buildIndexDeck(CLOCK_PRESETS.length, last);
    });
    setClockStatus('idle');
    setClockMsg(null);
    playSfx('pop', profile.sfxEnabled);
  };

  // 4. La Tienda de Don Pedro (10 illustrated products + SVG coins/bills)
  const [storeIdx, setStoreIdx] = useState(0);
  const [paidCop, setPaidCop] = useState(0);
  const [storeMode, setStoreMode] = useState<'pagar' | 'vueltas'>('pagar');
  const [changeGuess, setChangeGuess] = useState('');
  const [storeStatus, setStoreStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [storeMsg, setStoreMsg] = useState<string | null>(null);

  const activeItem = DON_PEDRO_STORE_ITEMS[storeIdx % DON_PEDRO_STORE_ITEMS.length];
  const customerBill = activeItem.priceCop <= 5000 ? 5000 : activeItem.priceCop <= 10000 ? 10000 : 20000;
  const expectedChange = customerBill - activeItem.priceCop;

  const displayHour = clockMode === 'poner' ? clockHour : targetTime.h;
  const displayMinute = clockMode === 'poner' ? clockMinute : targetTime.m;
  const hourAngle = ((displayHour % 12) + displayMinute / 60) * 30;
  const minuteAngle = displayMinute * 6;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { id: 'regla' as const, label: 'Regla y Longitud', icon: <Ruler className="w-4 h-4" /> },
          { id: 'balanza' as const, label: 'Balanza y Litros', icon: <Scale className="w-4 h-4" /> },
          { id: 'reloj' as const, label: 'Reloj Interactivo', icon: <Clock className="w-4 h-4" /> },
          { id: 'tienda' as const, label: 'Tienda Don Pedro', icon: <Coins className="w-4 h-4" /> },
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

      {/* 1. REGLA EN CM */}
      {tab === 'regla' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Mide {activeRuler.label} con la regla</h2>
                <p className="text-sm text-slate-600">
                  Desliza el objeto hasta alinearlo con el <strong>0 cm</strong> o calcula su longitud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRulerDeck((prev) => {
                    const last = prev[0];
                    const rest = prev.slice(1);
                    return rest.length > 0 ? rest : buildIndexDeck(RULER_CHALLENGES.length, last);
                  });
                  setPencilOffset((o) => (o === 0 ? 2 : 0));
                  setRulerGuess('');
                  setRulerStatus('idle');
                  setRulerMsg(null);
                  playSfx('pop', profile.sfxEnabled);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Otro objeto
              </button>
            </div>

            {/* Regla visual SVG 0..16 cm */}
            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200/70 space-y-4">
              <svg viewBox="0 0 680 150" className="w-full h-auto">
                <g transform={`translate(${20 + pencilOffset * 40}, 16)`}>
                  {activeRuler.kind === 'lapiz' && (
                    <>
                      <rect
                        x="0"
                        y="10"
                        width={Math.max(20, activeRuler.cm * 40 - 24)}
                        height="24"
                        rx="4"
                        fill={activeRuler.colorHex}
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`${activeRuler.cm * 40 - 24},10 ${activeRuler.cm * 40},22 ${
                          activeRuler.cm * 40 - 24
                        },34`}
                        fill="#FDE68A"
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`${activeRuler.cm * 40 - 8},18 ${activeRuler.cm * 40},22 ${
                          activeRuler.cm * 40 - 8
                        },26`}
                        fill="#0F172A"
                      />
                    </>
                  )}
                  {activeRuler.kind === 'crayon' && (
                    <>
                      <rect
                        x="0"
                        y="8"
                        width={Math.max(20, activeRuler.cm * 40 - 20)}
                        height="28"
                        rx="5"
                        fill={activeRuler.colorHex}
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                      <rect x="24" y="8" width="12" height="28" fill="#0F172A" opacity="0.2" />
                      <polygon
                        points={`${activeRuler.cm * 40 - 20},10 ${activeRuler.cm * 40},22 ${
                          activeRuler.cm * 40 - 20
                        },34`}
                        fill={activeRuler.colorHex}
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                    </>
                  )}
                  {activeRuler.kind === 'pincel' && (
                    <>
                      <rect
                        x="0"
                        y="14"
                        width={Math.max(20, activeRuler.cm * 40 - 34)}
                        height="16"
                        rx="6"
                        fill={activeRuler.colorHex}
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                      <rect
                        x={activeRuler.cm * 40 - 34}
                        y="13"
                        width="12"
                        height="18"
                        fill="#CBD5E1"
                        stroke="#0F172A"
                        strokeWidth="2"
                      />
                      <path
                        d={`M ${activeRuler.cm * 40 - 22} 12 Q ${activeRuler.cm * 40} 14 ${
                          activeRuler.cm * 40
                        } 22 Q ${activeRuler.cm * 40} 30 ${activeRuler.cm * 40 - 22} 32 Z`}
                        fill="#92400E"
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                    </>
                  )}
                  {activeRuler.kind === 'llave' && (
                    <>
                      <circle cx="16" cy="22" r="14" fill={activeRuler.colorHex} stroke="#0F172A" strokeWidth="2.5" />
                      <circle cx="16" cy="22" r="5" fill="#FFFBEB" stroke="#0F172A" strokeWidth="2" />
                      <rect
                        x="28"
                        y="16"
                        width={Math.max(20, activeRuler.cm * 40 - 28)}
                        height="12"
                        rx="3"
                        fill={activeRuler.colorHex}
                        stroke="#0F172A"
                        strokeWidth="2.5"
                      />
                      <rect
                        x={activeRuler.cm * 40 - 16}
                        y="28"
                        width="12"
                        height="10"
                        fill={activeRuler.colorHex}
                        stroke="#0F172A"
                        strokeWidth="2"
                      />
                    </>
                  )}
                </g>

                {/* Regla */}
                <rect
                  x="20"
                  y="74"
                  width="640"
                  height="56"
                  rx="6"
                  fill="#FEF3C7"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
                {Array.from({ length: 17 }).map((_, cm) => {
                  const x = 20 + cm * 40;
                  return (
                    <g key={cm}>
                      <line x1={x} y1="74" x2={x} y2="100" stroke="#0F172A" strokeWidth="2" />
                      <text
                        x={x}
                        y="118"
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        fill="#0F172A"
                      >
                        {cm}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600" htmlFor="pencil-pos">
                  Mover posición inicial ({pencilOffset} cm)
                </label>
                <input
                  id="pencil-pos"
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={pencilOffset}
                  onChange={(e) => setPencilOffset(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">¿Cuántos centímetros mide?</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={rulerGuess}
                onChange={(e) => setRulerGuess(e.target.value)}
                placeholder="?"
                aria-label="Medida en centímetros"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-2xl"
              />
              <span className="font-mono font-bold text-slate-700">cm</span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (rulerGuess !== '' && Number(rulerGuess) === activeRuler.cm) {
                  setRulerStatus('ok');
                  setRulerMsg(`¡Exacto, ${profile.name}! Mide ${activeRuler.cm} cm (+2 estrellas).`);
                  playSfx('success', profile.sfxEnabled);
                  speakSpanish(`¡Exacto! Mide ${activeRuler.cm} centímetros.`, profile.voiceEnabled);
                  onAward(`med_regla_${activeRuler.cm}_${activeRuler.kind}`, 2);
                } else {
                  setRulerStatus('try');
                  setRulerMsg('Alinea el comienzo del objeto con el número 0 de la regla para medir mejor.');
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer"
            >
              Comprobar medida
            </button>
            {rulerMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={rulerStatus === 'ok' ? 'success' : 'try'}
                message={rulerMsg}
              />
            )}
          </div>
        </div>
      )}

      {/* 2. BALANZA Y CAPACIDAD */}
      {tab === 'balanza' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Balanza: ¿Cuál pesa más?</h2>
                <p className="text-sm text-slate-600">El plato más pesado siempre baja más.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBalDeck((prev) => {
                    const last = prev[0];
                    const rest = prev.slice(1);
                    return rest.length > 0 ? rest : buildIndexDeck(BALANCE_SCENARIOS.length, last);
                  });
                  setBalStatus('idle');
                  setBalMsg(null);
                  playSfx('pop', profile.sfxEnabled);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Nueva balanza"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-amber-50/40 border border-amber-200/70 flex flex-col items-center gap-4">
              <div
                className={`w-full max-w-sm flex items-center justify-between gap-3 px-4 py-3 border-b-4 border-slate-800 transition-transform ${
                  balanceItems.heavier === 'left' ? '-rotate-6' : 'rotate-6'
                }`}
              >
                <div className="px-4 py-2.5 rounded-2xl bg-white border border-slate-300 text-center flex flex-col items-center gap-1 min-w-[110px]">
                  <CurriculumPicture picture={balanceItems.leftPic} className="w-12 h-12" />
                  <div className="font-bold text-sm text-slate-900">{balanceItems.left}</div>
                  <div className="text-xs font-mono text-slate-500">{balanceItems.leftKg} kg</div>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white border border-slate-300 text-center flex flex-col items-center gap-1 min-w-[110px]">
                  <CurriculumPicture picture={balanceItems.rightPic} className="w-12 h-12" />
                  <div className="font-bold text-sm text-slate-900">{balanceItems.right}</div>
                  <div className="text-xs font-mono text-slate-500">{balanceItems.rightKg} kg</div>
                </div>
              </div>
              <div className="w-4 h-8 bg-slate-800 rounded-b-lg" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(['left', 'right'] as const).map((side) => {
                const label = side === 'left' ? balanceItems.left : balanceItems.right;
                const pic = side === 'left' ? balanceItems.leftPic : balanceItems.rightPic;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      if (side === balanceItems.heavier) {
                        setBalStatus('ok');
                        setBalMsg(`¡Correcto, ${profile.name}! ${label} tiene mayor masa.`);
                        playSfx('success', profile.sfxEnabled);
                        speakSpanish(`¡Correcto! Pesa más ${label}.`, profile.voiceEnabled);
                        onAward(`med_bal_${balanceItems.left}_${balanceItems.right}`, 2);
                      } else {
                        setBalStatus('try');
                        setBalMsg('Observa qué lado de la balanza se inclina hacia abajo.');
                        playSfx('tryAgain', profile.sfxEnabled);
                      }
                    }}
                    className="py-3 px-3 rounded-xl border border-slate-200 bg-white hover:border-amber-600 hover:bg-amber-50 font-semibold text-sm text-slate-900 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CurriculumPicture picture={pic} className="w-7 h-7 shrink-0" />
                    <span>Pesa más: {label}</span>
                  </button>
                );
              })}
            </div>
            {balMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={balStatus === 'ok' ? 'success' : 'try'}
                message={balMsg}
              />
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Vaso medidor: Litros y ml</h2>
                <p className="text-sm text-slate-600">
                  Reto: llena el vaso hasta <strong>{targetBeakerMl} ml</strong> (1 L = 1.000 ml).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBeakerDeck((prev) => {
                    const last = prev[0];
                    const rest = prev.slice(1);
                    return rest.length > 0 ? rest : buildIndexDeck(BEAKER_TARGETS.length, last);
                  });
                  setBeakerStatus('idle');
                  setBeakerMsg(null);
                  playSfx('pop', profile.sfxEnabled);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Otro nivel de agua"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-around p-6 rounded-2xl bg-sky-50/40 border border-sky-200/70">
              <div className="relative w-28 h-48 rounded-b-2xl border-4 border-slate-800 bg-white overflow-hidden flex items-end">
                <div
                  className="w-full bg-sky-400 transition-all"
                  style={{ height: `${(beakerMl / 1000) * 100}%` }}
                />
                <div className="absolute inset-0 flex flex-col justify-between p-2 pointer-events-none text-[10px] font-mono font-bold text-slate-700">
                  <span>1.000 ml (1 L)</span>
                  <span>500 ml (½ L)</span>
                  <span>250 ml</span>
                </div>
              </div>

              <div className="space-y-2 text-center">
                <div className="font-mono font-bold text-3xl text-slate-900 tabular-nums">
                  {beakerMl} ml
                </div>
                <div className="text-sm text-sky-700 font-semibold tabular-nums">
                  {(beakerMl / 1000).toFixed(2)} Litros
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600" htmlFor="beaker-slider">
                Nivel de agua: {beakerMl} ml (Meta: {targetBeakerMl} ml)
              </label>
              <input
                id="beaker-slider"
                type="range"
                min={0}
                max={1000}
                step={50}
                value={beakerMl}
                onChange={(e) => setBeakerMl(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                if (beakerMl === targetBeakerMl) {
                  setBeakerStatus('ok');
                  setBeakerMsg(`¡Exacto! Llenaste el vaso con ${targetBeakerMl} ml (+2 estrellas).`);
                  playSfx('success', profile.sfxEnabled);
                  onAward(`med_beaker_${targetBeakerMl}`, 2);
                } else {
                  setBeakerStatus('try');
                  setBeakerMsg(`Mueve el agua hasta ${targetBeakerMl} ml (ahora tienes ${beakerMl} ml).`);
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 cursor-pointer"
            >
              Comprobar nivel
            </button>

            {beakerMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={beakerStatus === 'ok' ? 'success' : 'try'}
                message={beakerMsg}
              />
            )}
          </div>
        </div>
      )}

      {/* 3. RELOJ INTERACTIVO */}
      {tab === 'reloj' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {clockMode === 'poner' ? 'Pon las manecillas del reloj' : '¿Qué hora marca el reloj?'}
                </h2>
                <p className="text-sm text-slate-600">
                  La aguja <strong className="text-rose-600">roja corta</strong> marca la hora y la{' '}
                  <strong className="text-blue-600">azul larga</strong> los minutos.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setClockMode('poner');
                      setClockStatus('idle');
                      setClockMsg(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      clockMode === 'poner' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Mover agujas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClockMode('leer');
                      setClockStatus('idle');
                      setClockMsg(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      clockMode === 'leer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Leer reloj
                  </button>
                </div>
                <button
                  type="button"
                  onClick={advanceClockRound}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  aria-label="Nueva hora"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4 rounded-2xl bg-amber-50/40 border border-amber-200/70">
              <svg viewBox="0 0 240 240" className="w-56 h-56 shrink-0">
                <circle cx="120" cy="120" r="106" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                {Array.from({ length: 12 }, (_, idx) => {
                  const num = idx + 1;
                  const rad = ((num * 30 - 90) * Math.PI) / 180;
                  const x = 120 + 84 * Math.cos(rad);
                  const y = 120 + 84 * Math.sin(rad);
                  return (
                    <text
                      key={num}
                      x={x}
                      y={y + 6}
                      textAnchor="middle"
                      fontSize="18"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#0F172A"
                    >
                      {num}
                    </text>
                  );
                })}
                <line
                  x1="120"
                  y1="120"
                  x2="120"
                  y2="64"
                  stroke="#DC2626"
                  strokeWidth="7"
                  strokeLinecap="round"
                  transform={`rotate(${hourAngle} 120 120)`}
                />
                <line
                  x1="120"
                  y1="120"
                  x2="120"
                  y2="40"
                  stroke="#2563EB"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  transform={`rotate(${minuteAngle} 120 120)`}
                />
                <circle cx="120" cy="120" r="6" fill="#0F172A" />
              </svg>

              {clockMode === 'poner' ? (
                <div className="space-y-4 w-full max-w-[220px]">
                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-center font-mono font-bold text-3xl text-slate-900 tabular-nums">
                    {formatClockText(clockHour, clockMinute)}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-rose-700">
                      <span>Hora (roja)</span>
                      <span>{clockHour}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setClockHour((h) => (h === 1 ? 12 : h - 1));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                        className="flex-1 py-2 rounded-lg border border-slate-200 bg-white font-bold cursor-pointer"
                      >
                        −1 h
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setClockHour((h) => (h === 12 ? 1 : h + 1));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                        className="flex-1 py-2 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                      >
                        +1 h
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-blue-700">
                      <span>Minutos (azul)</span>
                      <span>{clockMinute.toString().padStart(2, '0')}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setClockMinute((m) => (m === 0 ? 55 : m - 5));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                        className="flex-1 py-2 rounded-lg border border-slate-200 bg-white font-bold cursor-pointer"
                      >
                        −5 m
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setClockMinute((m) => (m === 55 ? 0 : m + 5));
                          playSfx('pop', profile.sfxEnabled);
                        }}
                        className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-bold cursor-pointer"
                      >
                        +5 m
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 w-full max-w-[240px]">
                  {readOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        const expected = formatClockText(targetTime.h, targetTime.m);
                        if (opt === expected) {
                          setClockStatus('ok');
                          setClockMsg(`¡Muy bien! Son las ${targetTime.text} (+2 estrellas).`);
                          playSfx('success', profile.sfxEnabled);
                          speakSpanish(`¡Correcto! Son las ${targetTime.text}.`, profile.voiceEnabled);
                          onAward(`med_clock_read_${targetTime.h}_${targetTime.m}`, 2);
                        } else {
                          setClockStatus('try');
                          setClockMsg('Mira primero la aguja roja corta y luego cuenta de 5 en 5 en la azul.');
                          playSfx('tryAgain', profile.sfxEnabled);
                        }
                      }}
                      className="py-3 px-4 rounded-xl border border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50 font-mono font-bold text-xl text-slate-900 tabular-nums cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Reto del reloj</div>
                <div className="text-2xl font-bold text-slate-900">
                  {clockMode === 'poner'
                    ? `Pon las ${formatClockText(targetTime.h, targetTime.m)}`
                    : 'Elige la hora correcta'}
                </div>
                {clockMode === 'poner' && (
                  <div className="text-sm text-slate-600 capitalize">({targetTime.text})</div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  speakSpanish(
                    clockMode === 'poner'
                      ? `Pon el reloj en las ${targetTime.text}`
                      : 'Observa las agujas y elige la hora correcta',
                    profile.voiceEnabled
                  )
                }
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Escuchar hora"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
              </button>
            </div>

            {clockMode === 'poner' && (
              <button
                type="button"
                onClick={() => {
                  if (clockHour === targetTime.h && clockMinute === targetTime.m) {
                    setClockStatus('ok');
                    setClockMsg('¡Hora exacta! Dominas el reloj análogo (+2 estrellas).');
                    playSfx('success', profile.sfxEnabled);
                    speakSpanish(`¡Hora exacta! Las ${targetTime.text}.`, profile.voiceEnabled);
                    onAward(`med_clock_${targetTime.h}_${targetTime.m}`, 2);
                  } else {
                    setClockStatus('try');
                    setClockMsg(`Tu reloj marca las ${formatClockText(clockHour, clockMinute)}.`);
                    playSfx('tryAgain', profile.sfxEnabled);
                  }
                }}
                className="w-full py-3 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 cursor-pointer"
              >
                Comprobar hora
              </button>
            )}
            {clockMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={clockStatus === 'ok' ? 'success' : 'try'}
                message={clockMsg}
              />
            )}
          </div>
        </div>
      )}

      {/* 4. LA TIENDA DE DON PEDRO (DINERO COLOMBIANO) */}
      {tab === 'tienda' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">La Tienda de Don Pedro</h2>
                <p className="text-sm text-slate-600">
                  Elige un producto y usa monedas y billetes colombianos reales para pagar o dar vueltas.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    let next = Math.floor(Math.random() * DON_PEDRO_STORE_ITEMS.length);
                    while (next === storeIdx) {
                      next = Math.floor(Math.random() * DON_PEDRO_STORE_ITEMS.length);
                    }
                    setStoreIdx(next);
                    setPaidCop(0);
                    setChangeGuess('');
                    setStoreStatus('idle');
                    setStoreMsg(null);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Pedido sorpresa
                </button>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setStoreMode('pagar');
                      setPaidCop(0);
                      setStoreStatus('idle');
                      setStoreMsg(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      storeMode === 'pagar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Pagar exacto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStoreMode('vueltas');
                      setChangeGuess('');
                      setStoreStatus('idle');
                      setStoreMsg(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      storeMode === 'vueltas' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Dar vueltas
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {DON_PEDRO_STORE_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStoreIdx(idx);
                    setPaidCop(0);
                    setChangeGuess('');
                    setStoreStatus('idle');
                    setStoreMsg(null);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                    idx === storeIdx
                      ? 'border-amber-600 bg-amber-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <CurriculumPicture picture={item.picture} className="w-11 h-11" />
                  <div className="text-xs font-bold text-slate-900 leading-tight">{item.name}</div>
                  <div className="text-xs font-mono font-bold text-emerald-700 tabular-nums">
                    {formatCop(item.priceCop)}
                  </div>
                </button>
              ))}
            </div>

            {storeMode === 'pagar' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500">
                  Toca monedas y billetes colombianos para sumar al mostrador
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {COLOMBIAN_CURRENCY.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => {
                        setPaidCop((v) => v + c.value);
                        playSfx('pop', profile.sfxEnabled);
                      }}
                      className={`border-2 font-mono font-bold transition-transform hover:scale-105 cursor-pointer flex items-center justify-center ${
                        c.kind === 'coin'
                          ? 'w-14 h-14 rounded-full text-xs shadow-xs'
                          : 'px-3.5 py-2.5 rounded-lg text-sm min-w-[92px] shadow-xs'
                      } ${c.accentClass}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 shrink-0">
                <CurriculumPicture picture={activeItem.picture} className="w-16 h-16" />
              </div>
              <div>
                <div className="text-xs text-slate-500">{activeItem.category}</div>
                <div className="text-xl font-bold text-slate-900">{activeItem.name}</div>
                <div className="text-3xl font-mono font-bold text-emerald-700 tabular-nums mt-0.5">
                  {formatCop(activeItem.priceCop)}
                </div>
              </div>
            </div>

            {storeMode === 'pagar' ? (
              <>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-sm text-slate-600">Dinero en mostrador:</span>
                  <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                    {formatCop(paidCop)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPaidCop(0)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Vaciar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (paidCop === activeItem.priceCop) {
                        setStoreStatus('ok');
                        setStoreMsg(`¡Pago exacto de ${formatCop(paidCop)}, ${profile.name}! +3 estrellas.`);
                        playSfx('success', profile.sfxEnabled);
                        speakSpanish(`¡Pago exacto! Muchas gracias.`, profile.voiceEnabled);
                        onAward(`med_store_pay_${activeItem.id}`, 3);
                      } else {
                        setStoreStatus('try');
                        setStoreMsg(
                          paidCop < activeItem.priceCop
                            ? `Te faltan ${formatCop(activeItem.priceCop - paidCop)}.`
                            : `Te pasaste por ${formatCop(paidCop - activeItem.priceCop)}.`
                        );
                        playSfx('tryAgain', profile.sfxEnabled);
                      }
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer"
                  >
                    Pagar compra
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-sm text-slate-700">
                  <div>
                    El cliente paga con un billete de{' '}
                    <strong className="font-mono">{formatCop(customerBill)}</strong>.
                  </div>
                  <div>¿Cuánto dinero debe devolver Don Pedro de vueltas?</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xl text-slate-700">$</span>
                  <input
                    type="number"
                    value={changeGuess}
                    onChange={(e) => setChangeGuess(e.target.value)}
                    placeholder="Ej: 2500"
                    aria-label="Vueltas en pesos"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-xl"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (changeGuess !== '' && Number(changeGuess) === expectedChange) {
                      setStoreStatus('ok');
                      setStoreMsg(`¡Exacto! Las vueltas son ${formatCop(expectedChange)} (+3 estrellas).`);
                      playSfx('success', profile.sfxEnabled);
                      speakSpanish(`¡Muy bien! Las vueltas son exactas.`, profile.voiceEnabled);
                      onAward(`med_store_change_${activeItem.id}`, 3);
                    } else {
                      setStoreStatus('try');
                      setStoreMsg(`Resta ${formatCop(customerBill)} − ${formatCop(activeItem.priceCop)}.`);
                      playSfx('tryAgain', profile.sfxEnabled);
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer"
                >
                  Entregar vueltas
                </button>
              </>
            )}

            {storeMsg && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone={storeStatus === 'ok' ? 'success' : 'try'}
                message={storeMsg}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
