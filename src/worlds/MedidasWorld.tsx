import React, { useMemo, useState } from 'react';
import { Clock, Coins, RefreshCw, Ruler, Scale, Volume2 } from 'lucide-react';
import {
  COLOMBIAN_CURRENCY,
  DON_PEDRO_STORE_ITEMS,
  formatCop,
} from '../data/mathAndBonusesData';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';

type MedidasTab = 'regla' | 'balanza' | 'reloj' | 'tienda';

interface MedidasWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number) => void;
}

export const MedidasWorld: React.FC<MedidasWorldProps> = ({ profile, onAward }) => {
  const [tab, setTab] = useState<MedidasTab>('regla');

  // 1. Regla (Longitud cm)
  const [rulerRound, setRulerRound] = useState(0);
  const [pencilOffset, setPencilOffset] = useState(0); // 0..4 cm offset so kids align or read!
  const [rulerGuess, setRulerGuess] = useState('');
  const [rulerMsg, setRulerMsg] = useState<string | null>(null);
  const targetPencilCm = [7, 11, 5, 9, 13, 6][rulerRound % 6];

  // 2. Balanza & Capacidad
  const [balRound, setBalRound] = useState(0);
  const [balMsg, setBalMsg] = useState<string | null>(null);
  const balanceItems = useMemo(() => {
    const sets = [
      { left: 'Sandía', leftKg: 4, right: 'Manzana', rightKg: 0.2, heavier: 'left' as const },
      { left: 'Cuaderno', leftKg: 0.4, right: 'Morral con libros', rightKg: 3, heavier: 'right' as const },
      { left: 'Perro', leftKg: 12, right: 'Gato', rightKg: 4, heavier: 'left' as const },
    ];
    return sets[balRound % sets.length];
  }, [balRound]);

  const [beakerMl, setBeakerMl] = useState(250);

  // 3. Reloj interactivo (manecilla roja hora, azul minutos)
  const [clockHour, setClockHour] = useState(3);
  const [clockMinute, setClockMinute] = useState(0);
  const [clockRound, setClockRound] = useState(0);
  const [clockMsg, setClockMsg] = useState<string | null>(null);

  const targetTime = useMemo(() => {
    const presets = [
      { h: 4, m: 30, text: 'cuatro y media' },
      { h: 7, m: 15, text: 'siete y cuarto' },
      { h: 9, m: 45, text: 'nueve y cuarenta y cinco' },
      { h: 2, m: 0, text: 'dos en punto' },
      { h: 11, m: 20, text: 'once y veinte' },
    ];
    return presets[clockRound % presets.length];
  }, [clockRound]);

  // 4. La Tienda de Don Pedro
  const [storeIdx, setStoreIdx] = useState(0);
  const [paidCop, setPaidCop] = useState(0);
  const [storeMode, setStoreMode] = useState<'pagar' | 'vueltas'>('pagar');
  const [changeGuess, setChangeGuess] = useState('');
  const [storeMsg, setStoreMsg] = useState<string | null>(null);

  const activeItem = DON_PEDRO_STORE_ITEMS[storeIdx % DON_PEDRO_STORE_ITEMS.length];
  const customerBill = activeItem.priceCop <= 5000 ? 5000 : activeItem.priceCop <= 10000 ? 10000 : 20000;
  const expectedChange = customerBill - activeItem.priceCop;

  const hourAngle = ((clockHour % 12) + clockMinute / 60) * 30;
  const minuteAngle = clockMinute * 6;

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
                <h2 className="text-xl font-bold text-slate-900">Mide el lápiz con la regla</h2>
                <p className="text-sm text-slate-600">
                  Desliza el lápiz hasta alinearlo con el <strong>0 cm</strong> o calcula su longitud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRulerRound((r) => r + 1);
                  setPencilOffset((o) => (o === 0 ? 2 : 0));
                  setRulerGuess('');
                  setRulerMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Nuevo lápiz"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Regla visual SVG 0..16 cm */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <svg viewBox="0 0 680 150" className="w-full h-auto">
                {/* Lápiz */}
                <g transform={`translate(${20 + pencilOffset * 40}, 16)`}>
                  <rect
                    x="0"
                    y="10"
                    width={Math.max(20, targetPencilCm * 40 - 24)}
                    height="24"
                    rx="4"
                    fill="#FACC15"
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points={`${targetPencilCm * 40 - 24},10 ${targetPencilCm * 40},22 ${
                      targetPencilCm * 40 - 24
                    },34`}
                    fill="#FDE68A"
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points={`${targetPencilCm * 40 - 8},18 ${targetPencilCm * 40},22 ${
                      targetPencilCm * 40 - 8
                    },26`}
                    fill="#0F172A"
                  />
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
                  Mover posición inicial del lápiz ({pencilOffset} cm)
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
                if (Number(rulerGuess) === targetPencilCm) {
                  setRulerMsg(`¡Exacto! El lápiz mide ${targetPencilCm} cm (+2 estrellas).`);
                  playSfx('success', profile.sfxEnabled);
                  onAward(`med_regla_${rulerRound}`, 2);
                } else {
                  setRulerMsg('Alinea la base del lápiz en el 0 de la regla para medir mejor.');
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer"
            >
              Comprobar medida
            </button>
            {rulerMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {rulerMsg}
              </div>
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
                  setBalRound((r) => r + 1);
                  setBalMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Nueva balanza"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center gap-4">
              <div
                className={`w-full max-w-sm flex items-center justify-between px-4 py-3 border-b-4 border-slate-800 transition-transform ${
                  balanceItems.heavier === 'left' ? '-rotate-6' : 'rotate-6'
                }`}
              >
                <div className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-center">
                  <div className="font-bold text-slate-900">{balanceItems.left}</div>
                  <div className="text-xs font-mono text-slate-500">{balanceItems.leftKg} kg</div>
                </div>
                <div className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-center">
                  <div className="font-bold text-slate-900">{balanceItems.right}</div>
                  <div className="text-xs font-mono text-slate-500">{balanceItems.rightKg} kg</div>
                </div>
              </div>
              <div className="w-4 h-8 bg-slate-800 rounded-b-lg" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(['left', 'right'] as const).map((side) => {
                const label = side === 'left' ? balanceItems.left : balanceItems.right;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      if (side === balanceItems.heavier) {
                        setBalMsg(`¡Correcto! ${label} tiene mayor masa.`);
                        playSfx('success', profile.sfxEnabled);
                        onAward(`med_bal_${balRound}`, 2);
                      } else {
                        setBalMsg('Observa qué lado de la balanza se inclina hacia abajo.');
                        playSfx('tryAgain', profile.sfxEnabled);
                      }
                    }}
                    className="py-3 px-4 rounded-xl border border-slate-200 bg-white hover:border-amber-600 hover:bg-amber-50 font-semibold text-slate-900 cursor-pointer"
                  >
                    Pesa más: {label}
                  </button>
                );
              })}
            </div>
            {balMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {balMsg}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Vaso medidor: Litros y Mililitros</h2>
              <p className="text-sm text-slate-600">
                Recuerda: <strong>1 Litro (L) = 1.000 mililitros (ml)</strong>.
              </p>
            </div>

            <div className="flex items-center justify-around p-6 rounded-2xl bg-slate-50 border border-slate-200">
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

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600" htmlFor="beaker-slider">
                Nivel de agua: {beakerMl} ml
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
          </div>
        </div>
      )}

      {/* 3. RELOJ INTERACTIVO */}
      {tab === 'reloj' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Pon las manecillas del reloj</h2>
                <p className="text-sm text-slate-600">
                  La aguja <strong className="text-rose-600">roja corta</strong> marca la hora y la{' '}
                  <strong className="text-blue-600">azul larga</strong> los minutos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setClockRound((r) => r + 1);
                  setClockMsg(null);
                }}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Nueva hora"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4 rounded-2xl bg-slate-50 border border-slate-200">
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
                {/* Manecilla Hora (Roja corta) */}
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
                {/* Manecilla Minutos (Azul larga) */}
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

              <div className="space-y-4 w-full max-w-[220px]">
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-center font-mono font-bold text-3xl text-slate-900 tabular-nums">
                  {clockHour}:{clockMinute.toString().padStart(2, '0')}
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
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Reto del reloj</div>
                <div className="text-2xl font-bold text-slate-900">
                  Pon las {targetTime.h}:{targetTime.m.toString().padStart(2, '0')}
                </div>
                <div className="text-sm text-slate-600 capitalize">({targetTime.text})</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakSpanish(`Pon el reloj en las ${targetTime.text}`, profile.voiceEnabled)
                }
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Escuchar hora"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (clockHour === targetTime.h && clockMinute === targetTime.m) {
                  setClockMsg('¡Hora exacta! Dominas el reloj análogo (+2 estrellas).');
                  playSfx('success', profile.sfxEnabled);
                  onAward(`med_clock_${clockRound}`, 2);
                } else {
                  setClockMsg(`Tu reloj marca las ${clockHour}:${clockMinute.toString().padStart(2, '0')}.`);
                  playSfx('tryAgain', profile.sfxEnabled);
                }
              }}
              className="w-full py-3 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 cursor-pointer"
            >
              Comprobar hora
            </button>
            {clockMsg && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {clockMsg}
              </div>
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
                  Usa monedas y billetes colombianos reales para pagar o entregar vueltas exactas.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setStoreMode('pagar');
                    setPaidCop(0);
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

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {DON_PEDRO_STORE_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStoreIdx(idx);
                    setPaidCop(0);
                    setChangeGuess('');
                    setStoreMsg(null);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    idx === storeIdx
                      ? 'border-amber-600 bg-amber-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs text-slate-500">{item.category}</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{item.name}</div>
                  <div className="text-base font-mono font-bold text-emerald-700 mt-1 tabular-nums">
                    {formatCop(item.priceCop)}
                  </div>
                </button>
              ))}
            </div>

            {storeMode === 'pagar' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500">
                  Toca monedas y billetes para sumar al mostrador
                </div>
                <div className="flex flex-wrap gap-2">
                  {COLOMBIAN_CURRENCY.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => {
                        setPaidCop((v) => v + c.value);
                        playSfx('pop', profile.sfxEnabled);
                      }}
                      className={`px-3.5 py-2 border-2 font-mono font-bold text-sm transition-transform hover:scale-105 cursor-pointer ${
                        c.kind === 'coin' ? 'rounded-full' : 'rounded-lg'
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
            <div>
              <div className="text-xs text-slate-500">Producto seleccionado</div>
              <div className="text-xl font-bold text-slate-900">{activeItem.name}</div>
              <div className="text-3xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
                {formatCop(activeItem.priceCop)}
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
                        setStoreMsg(`¡Pago exacto de ${formatCop(paidCop)}! +3 estrellas.`);
                        playSfx('success', profile.sfxEnabled);
                        onAward(`med_store_pay_${activeItem.id}`, 3);
                      } else {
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
                    if (Number(changeGuess) === expectedChange) {
                      setStoreMsg(`¡Exacto! Las vueltas son ${formatCop(expectedChange)} (+3 estrellas).`);
                      playSfx('success', profile.sfxEnabled);
                      onAward(`med_store_change_${activeItem.id}`, 3);
                    } else {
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
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800">
                {storeMsg}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
