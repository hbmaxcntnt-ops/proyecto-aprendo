import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Bot,
  Eye,
  Layers,
  Play,
  RotateCcw,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';
import { MascotSvg } from '../components/MascotSvg';
import {
  createOfficialUnoDeck,
  UnoCard,
  UnoColor,
} from '../data/mathAndBonusesData';
import { KidProfile, MascotId } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';

type UnoMode = 'bots' | 'pass';
type UnoPhase = 'MENU' | 'PLAYING' | 'SOLVE_CARD' | 'CHOOSE_COLOR' | 'PASS_CURTAIN' | 'GAME_OVER';

interface UnoPlayer {
  id: string;
  name: string;
  mascot: MascotId;
  isBot: boolean;
  hand: UnoCard[];
  saidUno: boolean;
}

const COLOR_META: Record<
  Exclude<UnoColor, 'wild'>,
  { label: string; opName: string; bg: string; border: string; text: string }
> = {
  red: {
    label: 'Rojo',
    opName: 'Suma (+)',
    bg: 'bg-red-600',
    border: 'border-red-800',
    text: 'text-red-700',
  },
  blue: {
    label: 'Azul',
    opName: 'Resta (−)',
    bg: 'bg-blue-600',
    border: 'border-blue-800',
    text: 'text-blue-700',
  },
  green: {
    label: 'Verde',
    opName: 'Multiplicación (×)',
    bg: 'bg-emerald-600',
    border: 'border-emerald-800',
    text: 'text-emerald-700',
  },
  yellow: {
    label: 'Amarillo',
    opName: 'División (÷)',
    bg: 'bg-amber-500',
    border: 'border-amber-700',
    text: 'text-amber-700',
  },
};

function shuffleDeck(cards: UnoCard[]): UnoCard[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isCardPlayable(
  card: UnoCard,
  topCard: UnoCard,
  activeColor: Exclude<UnoColor, 'wild'>
): boolean {
  if (card.color === 'wild') return true;
  if (card.color === activeColor) return true;
  if (
    card.kind === 'operation' &&
    topCard.kind === 'operation' &&
    card.result !== null &&
    card.result === topCard.result
  ) {
    return true;
  }
  if (card.kind !== 'operation' && card.kind === topCard.kind) return true;
  return false;
}

const UnoCardView: React.FC<{
  card: UnoCard;
  playable?: boolean;
  onClick?: () => void;
  compact?: boolean;
}> = ({ card, playable = true, onClick, compact = false }) => {
  const bgClass =
    card.color === 'wild'
      ? 'bg-slate-900 border-slate-950'
      : `${COLOR_META[card.color].bg} ${COLOR_META[card.color].border}`;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick || !playable}
      className={`relative select-none rounded-2xl bg-white p-1.5 shadow-md transition-transform ${
        compact ? 'w-24 h-36' : 'w-28 h-40'
      } ${
        onClick && playable
          ? 'hover:-translate-y-2 ring-2 ring-yellow-300 cursor-pointer'
          : onClick
          ? 'opacity-45 cursor-not-allowed'
          : ''
      }`}
    >
      <div
        className={`w-full h-full rounded-xl border-2 text-white flex flex-col justify-between p-2 ${bgClass}`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span>{card.operationSymbol}</span>
          <span>{card.kind === 'operation' ? '=' : card.kind === 'draw2' ? '+2' : card.operationSymbol}</span>
        </div>

        <div className="bg-white/95 text-slate-900 rounded-lg py-2 px-1 text-center font-mono font-bold text-lg leading-tight shadow-inner">
          {card.expression}
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold opacity-95">
          <span className="truncate">
            {card.color === 'wild' ? 'Comodín' : COLOR_META[card.color].label}
          </span>
          <span>{card.operationSymbol}</span>
        </div>
      </div>
    </button>
  );
};

interface UnoWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number, isUnoWin?: boolean) => void;
}

export const UnoWorld: React.FC<UnoWorldProps> = ({ profile, onAward }) => {
  const [phase, setPhase] = useState<UnoPhase>('MENU');
  const [mode, setMode] = useState<UnoMode>('bots');
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(3);
  const [passNames, setPassNames] = useState<string[]>([
    profile.name,
    'Jugador 2',
    'Jugador 3',
    'Jugador 4',
  ]);

  const [players, setPlayers] = useState<UnoPlayer[]>([]);
  const [drawPile, setDrawPile] = useState<UnoCard[]>([]);
  const [discardPile, setDiscardPile] = useState<UnoCard[]>([]);
  const [activeColor, setActiveColor] = useState<Exclude<UnoColor, 'wild'>>('red');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [statusLog, setStatusLog] = useState('¡Elige una carta compatible para comenzar!');

  const [pendingCard, setPendingCard] = useState<UnoCard | null>(null);
  const [solveError, setSolveError] = useState<string | null>(null);
  const [winner, setWinner] = useState<UnoPlayer | null>(null);

  const startNewGame = () => {
    const fullDeck = shuffleDeck(createOfficialUnoDeck());
    const botNames = ['Bot Búho', 'Bot Abeja', 'Bot Tortuga'];
    const botMascots: MascotId[] = ['buho', 'abeja', 'tortuga'];
    const passMascots: MascotId[] = [profile.mascot, 'leon', 'ballena', 'oso'];
    const initialPlayers: UnoPlayer[] = [];

    for (let i = 0; i < playerCount; i++) {
      const hand = fullDeck.splice(0, 7);
      initialPlayers.push({
        id: `p_${i}`,
        name:
          mode === 'bots'
            ? i === 0
              ? profile.name
              : botNames[i - 1]
            : passNames[i] || `Jugador ${i + 1}`,
        mascot:
          mode === 'bots'
            ? i === 0
              ? profile.mascot
              : botMascots[i - 1]
            : passMascots[i],
        isBot: mode === 'bots' && i > 0,
        hand,
        saidUno: false,
      });
    }

    // Start discard pile with an operation card
    let firstIdx = fullDeck.findIndex((c) => c.kind === 'operation');
    if (firstIdx === -1) firstIdx = 0;
    const [firstCard] = fullDeck.splice(firstIdx, 1);
    const startColor: Exclude<UnoColor, 'wild'> =
      firstCard.color === 'wild' ? 'red' : firstCard.color;

    setPlayers(initialPlayers);
    setDrawPile(fullDeck);
    setDiscardPile([firstCard]);
    setActiveColor(startColor);
    setCurrentIdx(0);
    setDirection(1);
    setPendingCard(null);
    setSolveError(null);
    setWinner(null);
    setStatusLog(`Comienza ${initialPlayers[0].name}. Carta inicial: ${firstCard.expression}.`);
    setPhase('PLAYING');
    playSfx('card', profile.sfxEnabled);
  };

  const drawCardsFromPile = (
    count: number,
    currentDraw: UnoCard[],
    currentDiscard: UnoCard[]
  ): { drawn: UnoCard[]; nextDraw: UnoCard[]; nextDiscard: UnoCard[] } => {
    let pool = [...currentDraw];
    let discard = [...currentDiscard];
    const drawn: UnoCard[] = [];

    for (let i = 0; i < count; i++) {
      if (pool.length === 0 && discard.length > 1) {
        const top = discard[discard.length - 1];
        const recycled = shuffleDeck(discard.slice(0, -1));
        pool = recycled;
        discard = [top];
      }
      const next = pool.shift();
      if (next) drawn.push(next);
    }

    return { drawn, nextDraw: pool, nextDiscard: discard };
  };

  const advanceTurn = (
    updatedPlayers: UnoPlayer[],
    nextDraw: UnoCard[],
    nextDiscard: UnoCard[],
    nextColor: Exclude<UnoColor, 'wild'>,
    nextDirection: 1 | -1,
    stepCount: number,
    message: string
  ) => {
    const activePlayer = updatedPlayers[currentIdx];
    if (activePlayer.hand.length === 0) {
      setPlayers(updatedPlayers);
      setDrawPile(nextDraw);
      setDiscardPile(nextDiscard);
      setActiveColor(nextColor);
      setWinner(activePlayer);
      setStatusLog(`¡${activePlayer.name} ganó la partida!`);
      setPhase('GAME_OVER');
      playSfx('fanfare', profile.sfxEnabled);
      speakSpanish(`¡${activePlayer.name} ganó el UNO!`, profile.voiceEnabled);
      if (!activePlayer.isBot) {
        onAward(`uno_win_${Date.now()}`, 5, true);
      }
      return;
    }

    const total = updatedPlayers.length;
    const nextIdx = (currentIdx + nextDirection * stepCount + total * 4) % total;

    setPlayers(updatedPlayers);
    setDrawPile(nextDraw);
    setDiscardPile(nextDiscard);
    setActiveColor(nextColor);
    setDirection(nextDirection);
    setCurrentIdx(nextIdx);
    setStatusLog(message);

    if (mode === 'pass' && !updatedPlayers[nextIdx].isBot) {
      setPhase('PASS_CURTAIN');
    } else {
      setPhase('PLAYING');
    }
  };

  const executeCardPlay = (
    card: UnoCard,
    chosenWildColor?: Exclude<UnoColor, 'wild'>
  ) => {
    const actor = players[currentIdx];
    const remainingHand = actor.hand.filter((c) => c.id !== card.id);
    const nextColor: Exclude<UnoColor, 'wild'> =
      card.color === 'wild' ? chosenWildColor || 'red' : card.color;

    let nextDir = direction;
    let step = 1;
    let nextDraw = [...drawPile];
    let nextDiscard = [...discardPile, card];
    let updatedPlayers = players.map((p, idx) =>
      idx === currentIdx
        ? { ...p, hand: remainingHand, saidUno: remainingHand.length === 1 ? p.saidUno : false }
        : p
    );

    let msg = `${actor.name} jugó ${card.expression}${
      card.result !== null ? ` (= ${card.result})` : ''
    }.`;

    if (card.kind === 'reverse') {
      if (updatedPlayers.length === 2) {
        step = 2; // In 2-player UNO, Reverse acts as Skip
      } else {
        nextDir = (direction * -1) as 1 | -1;
      }
      msg = `${actor.name} jugó Reversa · Cambia el sentido.`;
    } else if (card.kind === 'skip') {
      step = 2;
      msg = `${actor.name} jugó Salta · Siguiente jugador pierde turno.`;
    } else if (card.kind === 'draw2') {
      const victimIdx = (currentIdx + nextDir + updatedPlayers.length) % updatedPlayers.length;
      const res = drawCardsFromPile(2, nextDraw, nextDiscard);
      nextDraw = res.nextDraw;
      nextDiscard = res.nextDiscard;
      updatedPlayers = updatedPlayers.map((p, idx) =>
        idx === victimIdx ? { ...p, hand: [...p.hand, ...res.drawn], saidUno: false } : p
      );
      step = 2;
      msg = `${actor.name} jugó Toma 2 · ${updatedPlayers[victimIdx].name} toma 2 cartas.`;
    } else if (card.kind === 'wild') {
      msg = `${actor.name} usó Comodín · Color activo: ${COLOR_META[nextColor].label}.`;
    }

    // Check UNO penalty if player dropped to 1 card without pressing ¡UNO!
    if (remainingHand.length === 1 && !actor.saidUno && !actor.isBot) {
      const pen = drawCardsFromPile(1, nextDraw, nextDiscard);
      nextDraw = pen.nextDraw;
      nextDiscard = pen.nextDiscard;
      updatedPlayers = updatedPlayers.map((p, idx) =>
        idx === currentIdx ? { ...p, hand: [...p.hand, ...pen.drawn] } : p
      );
      msg += ' ¡Olvidaste pulsar ¡UNO! (+1 carta).';
    }

    playSfx('card', profile.sfxEnabled);
    advanceTurn(updatedPlayers, nextDraw, nextDiscard, nextColor, nextDir, step, msg);
  };

  const handleHumanDraw = () => {
    if (phase !== 'PLAYING') return;
    const actor = players[currentIdx];
    if (actor.isBot) return;

    const res = drawCardsFromPile(1, drawPile, discardPile);
    const updatedPlayers = players.map((p, idx) =>
      idx === currentIdx ? { ...p, hand: [...p.hand, ...res.drawn], saidUno: false } : p
    );
    playSfx('card', profile.sfxEnabled);
    advanceTurn(
      updatedPlayers,
      res.nextDraw,
      res.nextDiscard,
      activeColor,
      direction,
      1,
      `${actor.name} robó 1 carta del mazo.`
    );
  };

  const handleCardSelect = (card: UnoCard) => {
    if (phase !== 'PLAYING') return;
    const topCard = discardPile[discardPile.length - 1];
    if (!isCardPlayable(card, topCard, activeColor)) return;

    if (card.kind === 'operation') {
      setPendingCard(card);
      setSolveError(null);
      setPhase('SOLVE_CARD');
      playSfx('pop', profile.sfxEnabled);
      speakSpanish(`Resuelve: ${card.expression}`, profile.voiceEnabled);
      return;
    }

    if (card.color === 'wild') {
      setPendingCard(card);
      setPhase('CHOOSE_COLOR');
      playSfx('pop', profile.sfxEnabled);
      return;
    }

    executeCardPlay(card);
  };

  // Bot turn automation
  useEffect(() => {
    if (phase !== 'PLAYING' || players.length === 0) return;
    const current = players[currentIdx];
    if (!current || !current.isBot) return;

    const timer = setTimeout(() => {
      const topCard = discardPile[discardPile.length - 1];
      const validCard = current.hand.find((c) => isCardPlayable(c, topCard, activeColor));

      if (validCard) {
        // Choose most frequent color in bot hand for wild card
        const colorCounts: Record<Exclude<UnoColor, 'wild'>, number> = {
          red: 0,
          blue: 0,
          green: 0,
          yellow: 0,
        };
        current.hand.forEach((c) => {
          if (c.color !== 'wild') colorCounts[c.color]++;
        });
        const bestColor = (Object.entries(colorCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
          'red') as Exclude<UnoColor, 'wild'>;

        // Bot automatically shouts UNO when down to 2 -> 1
        if (current.hand.length === 2) {
          speakSpanish(`${current.name} dice ¡UNO!`, profile.voiceEnabled);
          playSfx('uno', profile.sfxEnabled);
        }

        executeCardPlay(validCard, bestColor);
      } else {
        const res = drawCardsFromPile(1, drawPile, discardPile);
        const updatedPlayers = players.map((p, idx) =>
          idx === currentIdx ? { ...p, hand: [...p.hand, ...res.drawn], saidUno: false } : p
        );
        playSfx('card', profile.sfxEnabled);
        advanceTurn(
          updatedPlayers,
          res.nextDraw,
          res.nextDiscard,
          activeColor,
          direction,
          1,
          `${current.name} no tenía jugada y robó 1 carta.`
        );
      }
    }, 800);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentIdx, players]);

  // MENU SCREEN
  if (phase === 'MENU') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">UNO de las 4 Operaciones</h2>
            <p className="text-sm text-slate-600 mt-1">
              Baraja oficial de 108 cartas: Rojo suma (+), Azul resta (−), Verde multiplica (×), Amarillo
              divide (÷) y Comodines negros.
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-slate-800">1. Elige el modo de juego</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('bots')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  mode === 'bots'
                    ? 'border-red-600 bg-red-50 text-slate-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-base">
                  <Bot className="w-5 h-5 text-red-600" />
                  Solo contra Bots
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Juega contra las mascotas de Aprendo Kids con turnos automáticos.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('pass')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  mode === 'pass'
                    ? 'border-red-600 bg-red-50 text-slate-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-base">
                  <Users className="w-5 h-5 text-red-600" />
                  Pasar el dispositivo
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  En familia o amigos: pantalla privada entre cada turno local.
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-slate-800">2. Número de jugadores</div>
            <div className="flex gap-2">
              {([2, 3, 4] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPlayerCount(cnt)}
                  className={`flex-1 py-2.5 rounded-xl border font-bold text-sm cursor-pointer ${
                    playerCount === cnt
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cnt} jugadores
                </button>
              ))}
            </div>
          </div>

          {mode === 'pass' && (
            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-800">Nombres locales</div>
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: playerCount }).map((_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={passNames[idx]}
                    onChange={(e) =>
                      setPassNames((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                    }
                    placeholder={`Jugador ${idx + 1}`}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={startNewGame}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-red-600 text-white font-bold text-base hover:bg-red-700 transition-colors cursor-pointer"
          >
            <Play className="w-5 h-5" />
            Repartir cartas y jugar
          </button>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Reglas rápidas del UNO Matemático</h3>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li>
              <strong>Empareja:</strong> Lanza una carta del <strong>mismo color/operación</strong> o cuyo{' '}
              <strong>resultado numérico</strong> sea igual al de la mesa (ej. 14 ÷ 2 amarillo sobre 3 + 4
              rojo porque ambos valen 7).
            </li>
            <li>
              <strong>Calcula al lanzar:</strong> Al jugar una operación debes marcar su resultado correcto
              (0–9). Si fallas, robas 1 carta de penalidad.
            </li>
            <li>
              <strong>Botón ¡UNO!:</strong> Cuando te queden 2 cartas y vayas a bajar a 1, pulsa{' '}
              <strong>¡UNO!</strong> antes de lanzar tu carta.
            </li>
          </ul>
        </div>
      </div>
    );
  }

  const topCard = discardPile[discardPile.length - 1];
  const activePlayer = players[currentIdx];
  const colorMeta = COLOR_META[activeColor];

  return (
    <div className="space-y-5">
      {/* Felt Table */}
      <div className="rounded-3xl bg-[#0F5132] border-4 border-[#093822] p-5 sm:p-7 text-white space-y-6 shadow-sm">
        {/* Top HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="font-bold">Turno: {activePlayer?.name}</span>
            <span className="opacity-70">·</span>
            <span className="inline-flex items-center gap-1.5">
              <ArrowLeftRight className="w-4 h-4" />
              {direction === 1 ? 'Horario' : 'Antihorario'}
            </span>
            <span className="opacity-70">·</span>
            <span>Mazo: {drawPile.length} cartas</span>
          </div>

          <button
            type="button"
            onClick={() => setPhase('MENU')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Nueva partida
          </button>
        </div>

        {/* Opponents row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {players.map((p, idx) => (
            <div
              key={p.id}
              className={`px-3.5 py-2.5 rounded-xl border transition-colors ${
                idx === currentIdx
                  ? 'bg-white text-slate-900 border-yellow-300'
                  : 'bg-black/25 text-white border-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MascotSvg mascot={p.mascot} className="w-7 h-7 shrink-0" />
                  <span className="text-sm font-bold truncate">{p.name}</span>
                </div>
                <span className="font-mono text-xs font-bold tabular-nums shrink-0">
                  {p.hand.length} {p.hand.length === 1 ? 'carta' : 'cartas'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Center Play Zone */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-4">
          {/* Draw Pile */}
          <button
            type="button"
            disabled={phase !== 'PLAYING' || activePlayer?.isBot}
            onClick={handleHumanDraw}
            className="w-28 h-40 rounded-2xl bg-slate-900 border-4 border-white shadow-lg flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform disabled:opacity-60 cursor-pointer"
          >
            <Layers className="w-8 h-8 text-amber-400" />
            <span className="text-xs font-bold tracking-wide">ROBAR +1</span>
          </button>

          {/* Discard Card */}
          <div className="flex flex-col items-center gap-3">
            {topCard && <UnoCardView card={topCard} playable={false} />}
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-black/30 text-sm font-semibold">
              <span>Color activo:</span>
              <span className={`px-2 py-0.5 rounded text-white text-xs ${colorMeta.bg}`}>
                {colorMeta.label} · {colorMeta.opName}
              </span>
            </div>
          </div>

          {/* UNO Button */}
          {!activePlayer?.isBot && (
            <button
              type="button"
              onClick={() => {
                setPlayers((prev) =>
                  prev.map((p, idx) => (idx === currentIdx ? { ...p, saidUno: true } : p))
                );
                playSfx('uno', profile.sfxEnabled);
                speakSpanish('¡UNO!', profile.voiceEnabled);
                setStatusLog(`${activePlayer.name} gritó ¡UNO!`);
              }}
              className={`px-6 py-4 rounded-2xl font-display font-bold text-xl border-4 transition-transform cursor-pointer ${
                activePlayer?.saidUno
                  ? 'bg-emerald-500 border-white text-white scale-105'
                  : activePlayer && activePlayer.hand.length <= 2
                  ? 'bg-amber-400 border-white text-slate-950 hover:scale-105'
                  : 'bg-white/15 border-white/30 text-white hover:bg-white/25'
              }`}
            >
              ¡UNO!
            </button>
          )}
        </div>

        {/* Status announcement */}
        <div className="text-center text-sm font-medium bg-black/25 rounded-xl py-2.5 px-4">
          {statusLog}
        </div>

        {/* Active Human Hand */}
        {phase === 'PLAYING' && activePlayer && !activePlayer.isBot && (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-white/80">
              Cartas de {activePlayer.name} (las cartas con borde dorado se pueden jugar ahora)
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {activePlayer.hand.map((card) => {
                const playable = isCardPlayable(card, topCard, activeColor);
                return (
                  <UnoCardView
                    key={card.id}
                    card={card}
                    playable={playable}
                    onClick={() => handleCardSelect(card)}
                  />
                );
              })}
            </div>
          </div>
        )}

        {phase === 'PLAYING' && activePlayer?.isBot && (
          <div className="text-center py-8 text-base font-semibold text-white/90">
            {activePlayer.name} está pensando su jugada...
          </div>
        )}

        {/* PASS & PLAY CURTAIN */}
        {phase === 'PASS_CURTAIN' && activePlayer && (
          <div className="bg-slate-950/90 rounded-2xl p-8 text-center space-y-4">
            <Eye className="w-10 h-10 text-amber-400 mx-auto" />
            <h3 className="text-2xl font-bold">Turno de {activePlayer.name}</h3>
            <p className="text-sm text-slate-300">
              Entrega el dispositivo a {activePlayer.name} antes de mostrar sus cartas.
            </p>
            <button
              type="button"
              onClick={() => setPhase('PLAYING')}
              className="px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 cursor-pointer"
            >
              Mostrar mis cartas
            </button>
          </div>
        )}
      </div>

      {/* SOLVE CARD KEYPAD MODAL */}
      {phase === 'SOLVE_CARD' && pendingCard && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Resuelve para lanzar la carta</div>
                <h3 className="text-2xl font-mono font-bold text-slate-900 mt-1">
                  ¿Cuánto es {pendingCard.expression}?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => speakSpanish(`Cuánto es ${pendingCard.expression}`, profile.voiceEnabled)}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                aria-label="Escuchar operación"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }, (_, n) => n).map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => {
                    if (digit === pendingCard.result) {
                      const cardToPlay = pendingCard;
                      setPendingCard(null);
                      setSolveError(null);
                      executeCardPlay(cardToPlay);
                    } else {
                      // Penalidad +1 carta por cálculo incorrecto
                      const actor = players[currentIdx];
                      const res = drawCardsFromPile(1, drawPile, discardPile);
                      const updatedPlayers = players.map((p, idx) =>
                        idx === currentIdx
                          ? { ...p, hand: [...p.hand, ...res.drawn], saidUno: false }
                          : p
                      );
                      setPendingCard(null);
                      setSolveError(null);
                      playSfx('tryAgain', profile.sfxEnabled);
                      advanceTurn(
                        updatedPlayers,
                        res.nextDraw,
                        res.nextDiscard,
                        activeColor,
                        direction,
                        1,
                        `${actor.name} falló ${pendingCard.expression} y robó 1 carta.`
                      );
                    }
                  }}
                  className="h-12 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-600 hover:text-white font-mono font-bold text-xl text-slate-900 transition-colors cursor-pointer"
                >
                  {digit}
                </button>
              ))}
            </div>

            {solveError && <div className="text-sm text-rose-600">{solveError}</div>}

            <button
              type="button"
              onClick={() => {
                setPendingCard(null);
                setPhase('PLAYING');
              }}
              className="w-full py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancelar y elegir otra carta
            </button>
          </div>
        </div>
      )}

      {/* CHOOSE WILD COLOR MODAL */}
      {phase === 'CHOOSE_COLOR' && pendingCard && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-xl font-bold text-slate-900">Elige el nuevo color y operación</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['red', 'blue', 'green', 'yellow'] as const).map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    const cardToPlay = pendingCard;
                    setPendingCard(null);
                    executeCardPlay(cardToPlay, col);
                  }}
                  className={`py-4 px-3 rounded-xl text-white font-bold text-sm cursor-pointer ${COLOR_META[col].bg}`}
                >
                  {COLOR_META[col].label} · {COLOR_META[col].opName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL */}
      {phase === 'GAME_OVER' && winner && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-3xl font-bold text-slate-900">¡{winner.name} ganó la partida!</h3>
          <p className="text-sm text-slate-600">
            {!winner.isBot
              ? '¡Increíble cálculo mental! Ganaste +5 estrellas y desbloqueaste la insignia As del UNO.'
              : 'Buena partida. ¡Juega otra ronda para conquistar la victoria!'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startNewGame}
              className="px-6 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 cursor-pointer"
            >
              Jugar otra vez
            </button>
            <button
              type="button"
              onClick={() => setPhase('MENU')}
              className="px-6 py-3 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cambiar modo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
