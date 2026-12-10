import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Grid3X3,
  HelpCircle,
  Palette,
  PenTool,
  RefreshCw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { CurriculumPicture, MascotSpeechBubble } from '../components/MascotSvg';
import {
  ALPHABET_CARDS,
  COLORING_TEMPLATES,
  SHORT_STORIES,
  SYLLABLE_COUNT_ITEMS,
  SYLLABLE_FAMILIES,
  TRACE_TEMPLATES,
  WORD_GAME_ITEMS,
  WORD_SEARCH_PUZZLES,
} from '../data/lectoescrituraData';
import { KidProfile } from '../types/aprendo';
import { playSfx, speakSpanish } from '../utils/audio';
import { buildIndexDeck, shuffleArray } from '../utils/questionPool';

type LectoTab = 'trazos' | 'abecedario' | 'silabas' | 'sopa' | 'lecturas' | 'colorear';
type SyllableGameMode = 'completa' | 'cuenta';

interface LectoescrituraWorldProps {
  profile: KidProfile;
  onAward: (activityId: string, stars: number) => void;
  onSaveDrawing: (title: string, dataUrl: string) => void;
}

export const LectoescrituraWorld: React.FC<LectoescrituraWorldProps> = ({
  profile,
  onAward,
  onSaveDrawing,
}) => {
  const [tab, setTab] = useState<LectoTab>('trazos');

  // Tab 1: Trazos
  const [selectedTraceIdx, setSelectedTraceIdx] = useState(0);
  const [traceStrokes, setTraceStrokes] = useState(0);
  const [traceFeedback, setTraceFeedback] = useState<string | null>(null);
  const activeTrace = TRACE_TEMPLATES[selectedTraceIdx];

  // Tab 2: Abecedario & Vocales (shuffled non-repeating deck)
  const [selectedLetter, setSelectedLetter] = useState(ALPHABET_CARDS[0]);
  const [letterDeck, setLetterDeck] = useState<number[]>(() =>
    buildIndexDeck(ALPHABET_CARDS.length)
  );
  const [quizFeedback, setQuizFeedback] = useState<'ok' | 'retry' | null>(null);

  const currentLetterIdx = letterDeck[0] ?? 0;

  const advanceLetterQuiz = () => {
    setLetterDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      return rest.length > 0 ? rest : buildIndexDeck(ALPHABET_CARDS.length, last);
    });
    setQuizFeedback(null);
  };

  const letterQuiz = useMemo(() => {
    const target = ALPHABET_CARDS[currentLetterIdx];
    const distractors = shuffleArray(
      ALPHABET_CARDS.filter((c) => c.letter !== target.letter)
    ).slice(0, 3);
    const options = shuffleArray([target, ...distractors]);
    return { target, options };
  }, [currentLetterIdx]);

  // Tab 3: Sílabas y Palabras (non-repeating shuffled decks + 2 kid-friendly games)
  const [familyIdx, setFamilyIdx] = useState(0);
  const [syllableGameMode, setSyllableGameMode] = useState<SyllableGameMode>('completa');
  const [wordDeck, setWordDeck] = useState<number[]>(() =>
    buildIndexDeck(WORD_GAME_ITEMS.length)
  );
  const [wordStatus, setWordStatus] = useState<'idle' | 'ok' | 'retry'>('idle');
  const [countDeck, setCountDeck] = useState<number[]>(() =>
    buildIndexDeck(SYLLABLE_COUNT_ITEMS.length)
  );
  const [countStatus, setCountStatus] = useState<'idle' | 'ok' | 'retry'>('idle');

  const activeFamily = SYLLABLE_FAMILIES[familyIdx];
  const currentWordIdx = wordDeck[0] ?? 0;
  const activeWordGame = WORD_GAME_ITEMS[currentWordIdx];
  const shuffledWordOptions = useMemo(
    () => shuffleArray(activeWordGame.distractorSyllables),
    [activeWordGame]
  );

  const currentCountIdx = countDeck[0] ?? 0;
  const activeCountItem = SYLLABLE_COUNT_ITEMS[currentCountIdx];

  const advanceWordGame = () => {
    setWordDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      return rest.length > 0 ? rest : buildIndexDeck(WORD_GAME_ITEMS.length, last);
    });
    setWordStatus('idle');
  };

  const advanceCountGame = () => {
    setCountDeck((prev) => {
      const last = prev[0];
      const rest = prev.slice(1);
      return rest.length > 0 ? rest : buildIndexDeck(SYLLABLE_COUNT_ITEMS.length, last);
    });
    setCountStatus('idle');
  };

  // Tab 4: Sopa de Letras
  const [wsIdx, setWsIdx] = useState(0);
  const [wsStartCell, setWsStartCell] = useState<{ r: number; c: number } | null>(null);
  const [wsFoundWords, setWsFoundWords] = useState<string[]>([]);
  const [wsHintWord, setWsHintWord] = useState<string | null>(null);
  const activeWs = WORD_SEARCH_PUZZLES[wsIdx];

  // Tab 5: Lecturas Cortas
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyAnswers, setStoryAnswers] = useState<Record<number, number>>({});
  const [storySavedMsg, setStorySavedMsg] = useState<string | null>(null);
  const activeStory = SHORT_STORIES[storyIdx];

  // Tab 6: Colorear
  const [colorIdx, setColorIdx] = useState(0);
  const [colorSavedMsg, setColorSavedMsg] = useState<string | null>(null);
  const activeColoring = COLORING_TEMPLATES[colorIdx];

  const foundCellKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const p of activeWs.placements) {
      if (wsFoundWords.includes(p.word)) {
        for (let i = 0; i < p.word.length; i++) {
          const r = p.dir === 'H' ? p.row : p.row + i;
          const c = p.dir === 'H' ? p.col + i : p.col;
          keys.add(`${r}-${c}`);
        }
      }
    }
    return keys;
  }, [activeWs, wsFoundWords]);

  const hintCellKey = useMemo(() => {
    if (!wsHintWord) return null;
    const p = activeWs.placements.find((item) => item.word === wsHintWord);
    return p ? `${p.row}-${p.col}` : null;
  }, [activeWs, wsHintWord]);

  const handleWsCellClick = (r: number, c: number) => {
    playSfx('pop', profile.sfxEnabled);
    if (!wsStartCell) {
      setWsStartCell({ r, c });
      return;
    }

    if (wsStartCell.r === r && wsStartCell.c === c) {
      setWsStartCell(null);
      return;
    }

    let matchedWord: string | null = null;
    for (const p of activeWs.placements) {
      if (wsFoundWords.includes(p.word)) continue;
      const endR = p.dir === 'H' ? p.row : p.row + p.word.length - 1;
      const endC = p.dir === 'H' ? p.col + p.word.length - 1 : p.col;

      const forwardMatch = wsStartCell.r === p.row && wsStartCell.c === p.col && r === endR && c === endC;
      const reverseMatch = wsStartCell.r === endR && wsStartCell.c === endC && r === p.row && c === p.col;
      if (forwardMatch || reverseMatch) {
        matchedWord = p.word;
        break;
      }
    }

    setWsStartCell(null);

    if (matchedWord) {
      const nextFound = [...wsFoundWords, matchedWord];
      setWsFoundWords(nextFound);
      setWsHintWord(null);
      playSfx('success', profile.sfxEnabled);
      speakSpanish(`¡Encontraste ${matchedWord.toLowerCase()}!`, profile.voiceEnabled);

      if (nextFound.length === activeWs.placements.length) {
        playSfx('fanfare', profile.sfxEnabled);
        onAward(`lecto_${activeWs.id}`, 3);
      }
    } else {
      playSfx('tryAgain', profile.sfxEnabled);
    }
  };

  const tabs: { id: LectoTab; label: string; icon: React.ReactNode }[] = [
    { id: 'trazos', label: 'Trazos', icon: <PenTool className="w-4 h-4" /> },
    { id: 'abecedario', label: 'Vocales y ABC', icon: <Volume2 className="w-4 h-4" /> },
    { id: 'silabas', label: 'Sílabas', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'sopa', label: 'Sopa de Letras', icon: <Grid3X3 className="w-4 h-4" /> },
    { id: 'lecturas', label: 'Lecturas', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'colorear', label: 'Colorear', icon: <Palette className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                playSfx('pop', profile.sfxEnabled);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. TRAZOS */}
      {tab === 'trazos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{activeTrace.label}</h2>
                <p className="text-sm text-slate-600">{activeTrace.hint}</p>
              </div>
              <button
                type="button"
                onClick={() => speakSpanish(`${activeTrace.label}. ${activeTrace.hint}`, profile.voiceEnabled)}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
                Escuchar guía
              </button>
            </div>

            <DrawingCanvas
              guideSvgPath={activeTrace.svgPath}
              guideText={activeTrace.guideText}
              startPoint={activeTrace.startPoint}
              sfxEnabled={profile.sfxEnabled}
              resetKey={activeTrace.id}
              onStrokeCompleted={() => setTraceStrokes((s) => s + 1)}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <span className="text-sm text-slate-600">
                {traceFeedback || 'Traza desde el punto verde y pulsa completar para ganar estrellas.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (traceStrokes === 0) {
                    setTraceFeedback('Primero realiza tu trazo sobre la línea punteada.');
                    playSfx('tryAgain', profile.sfxEnabled);
                    return;
                  }
                  onAward(`lecto_${activeTrace.id}`, 2);
                  playSfx('success', profile.sfxEnabled);
                  setTraceFeedback(`¡Excelente trazo, ${profile.name}! Sumaste +2 estrellas.`);
                  speakSpanish('¡Excelente trazo!', profile.voiceEnabled);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Completar trazo
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Elige una plantilla</h3>
            <div className="grid grid-cols-1 gap-2 max-h-[420px] overflow-y-auto pr-1">
              {TRACE_TEMPLATES.map((tpl, idx) => {
                const done = profile.completedIds.includes(`lecto_${tpl.id}`);
                const selected = idx === selectedTraceIdx;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedTraceIdx(idx);
                      setTraceStrokes(0);
                      setTraceFeedback(null);
                      playSfx('pop', profile.sfxEnabled);
                    }}
                    className={`flex items-center justify-between px-4 py-3 text-left rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-sky-600 bg-sky-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{tpl.label}</div>
                      <div className="text-xs text-slate-500 capitalize">{tpl.category}</div>
                    </div>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. VOCALES Y ABECEDARIO */}
      {tab === 'abecedario' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Abecedario ilustrado</h2>
              <p className="text-sm text-slate-600">Toca cualquier letra para escuchar su sonido y ver su dibujo.</p>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {ALPHABET_CARDS.map((card) => {
                const isSelected = selectedLetter.letter === card.letter;
                return (
                  <button
                    key={card.letter}
                    type="button"
                    onClick={() => {
                      setSelectedLetter(card);
                      playSfx('pop', profile.sfxEnabled);
                      speakSpanish(`${card.letter}, de ${card.word}`, profile.voiceEnabled);
                    }}
                    className={`h-14 rounded-xl border text-lg font-display font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-sky-600 text-white border-sky-600'
                        : card.vowelStart
                        ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                        : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {card.letter}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-6 p-5 rounded-2xl border border-slate-200 bg-sky-50/50">
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shrink-0">
                <CurriculumPicture picture={selectedLetter.picture} className="w-20 h-20" />
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-500">
                  {selectedLetter.vowelStart ? 'Vocal' : 'Consonante'} · Letra {selectedLetter.letter}
                </div>
                <div className="text-3xl font-display font-bold text-slate-900">{selectedLetter.word}</div>
                <button
                  type="button"
                  onClick={() =>
                    speakSpanish(`${selectedLetter.letter}, de ${selectedLetter.word}`, profile.voiceEnabled)
                  }
                  className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                  Repetir sonido
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">¿Con qué letra empieza?</h3>
                <p className="text-sm text-slate-600">Observa el dibujo y elige su letra inicial.</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    speakSpanish(`¿Con qué letra empieza ${letterQuiz.target.word}?`, profile.voiceEnabled)
                  }
                  className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  aria-label="Escuchar palabra"
                >
                  <Volume2 className="w-4 h-4 text-sky-600" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    advanceLetterQuiz();
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  aria-label="Otro dibujo"
                >
                  <RefreshCw className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-6 rounded-2xl border border-slate-200 bg-amber-50/40 gap-2">
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <CurriculumPicture picture={letterQuiz.target.picture} className="w-24 h-24" />
              </div>
              <span className="text-xl font-display font-bold text-slate-800 tracking-wide">
                _ {letterQuiz.target.word.slice(1)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {letterQuiz.options.map((opt) => (
                <button
                  key={opt.letter}
                  type="button"
                  onClick={() => {
                    if (opt.letter === letterQuiz.target.letter) {
                      setQuizFeedback('ok');
                      playSfx('success', profile.sfxEnabled);
                      speakSpanish(`¡Muy bien! ${opt.word} empieza con ${opt.letter}.`, profile.voiceEnabled);
                      onAward(`lecto_abc_${opt.letter}`, 2);
                      setTimeout(() => {
                        advanceLetterQuiz();
                      }, 1050);
                    } else {
                      setQuizFeedback('retry');
                      playSfx('tryAgain', profile.sfxEnabled);
                      speakSpanish('Intenta con otra letra.', profile.voiceEnabled);
                    }
                  }}
                  className="h-14 rounded-xl border border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50 text-xl font-display font-bold text-slate-900 transition-colors cursor-pointer"
                >
                  {opt.letter}
                </button>
              ))}
            </div>

            {quizFeedback === 'ok' && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone="success"
                message={`¡Súper, ${profile.name}! ${letterQuiz.target.word} empieza con ${letterQuiz.target.letter}. Vamos con otro dibujo.`}
              />
            )}
            {quizFeedback === 'retry' && (
              <MascotSpeechBubble
                mascot={profile.mascot}
                tone="try"
                message="¡Casi! Escucha el nombre del dibujo e inténtalo otra vez."
              />
            )}
          </div>
        </div>
      )}

      {/* 3. SÍLABAS Y PALABRAS */}
      {tab === 'silabas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Familias de sílabas</h2>
              <p className="text-sm text-slate-600">Elige una consonante y toca cada sílaba para escucharla.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SYLLABLE_FAMILIES.map((fam, idx) => (
                <button
                  key={fam.consonant}
                  type="button"
                  onClick={() => {
                    setFamilyIdx(idx);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`w-11 h-11 rounded-lg border font-display font-bold text-base transition-colors cursor-pointer ${
                    idx === familyIdx
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {fam.consonant}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-5 gap-2">
              {activeFamily.syllables.map((syl) => (
                <button
                  key={syl}
                  type="button"
                  onClick={() => {
                    playSfx('pop', profile.sfxEnabled);
                    speakSpanish(syl, profile.voiceEnabled, 0.85);
                  }}
                  className="py-4 rounded-xl border border-slate-200 bg-sky-50/40 hover:bg-sky-100 hover:border-sky-400 font-display font-bold text-xl text-slate-900 transition-colors cursor-pointer"
                >
                  {syl}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-500">Palabras con {activeFamily.consonant}</div>
              {activeFamily.sampleWords.map((sw) => (
                <div
                  key={sw.word}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white"
                >
                  <div className="flex items-center gap-3">
                    <CurriculumPicture picture={sw.picture} className="w-12 h-12" />
                    <div>
                      <div className="text-base font-bold text-slate-900 capitalize">{sw.word}</div>
                      <div className="text-xs text-slate-500">
                        {sw.syllables.join(' · ')} · {sw.syllables.length}{' '}
                        {sw.syllables.length === 1 ? 'sílaba' : 'sílabas'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(`${sw.word}: ${sw.syllables.join(', ')}`, profile.voiceEnabled, 0.85)
                    }
                    className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                    aria-label={`Escuchar ${sw.word}`}
                  >
                    <Volume2 className="w-4 h-4 text-sky-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setSyllableGameMode('completa');
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                    syllableGameMode === 'completa'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Completa la sílaba
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSyllableGameMode('cuenta');
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                    syllableGameMode === 'cuenta'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Cuenta sílabas
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (syllableGameMode === 'completa') {
                    advanceWordGame();
                  } else {
                    advanceCountGame();
                  }
                  playSfx('pop', profile.sfxEnabled);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Otro dibujo
              </button>
            </div>

            {syllableGameMode === 'completa' ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Completa la palabra</h3>
                    <p className="text-sm text-slate-600">Elige la sílaba que falta para armar el nombre.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakSpanish(activeWordGame.word, profile.voiceEnabled, 0.85)}
                    className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                    aria-label="Escuchar palabra"
                  >
                    <Volume2 className="w-4 h-4 text-sky-600" />
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 py-6 rounded-2xl border border-slate-200 bg-sky-50/40">
                  <div className="p-3 rounded-2xl bg-white border border-slate-200">
                    <CurriculumPicture picture={activeWordGame.picture} className="w-24 h-24" />
                  </div>
                  <div className="flex items-center gap-2">
                    {activeWordGame.syllables.map((syl, i) => {
                      const missing = i === activeWordGame.missingSyllableIndex;
                      return (
                        <span
                          key={`${syl}-${i}`}
                          className={`px-4 py-2 rounded-lg text-2xl font-display font-bold border ${
                            missing
                              ? 'border-dashed border-sky-500 bg-white text-sky-600 min-w-[68px] text-center'
                              : 'border-slate-200 bg-white text-slate-900'
                          }`}
                        >
                          {missing ? (wordStatus === 'ok' ? syl : '___') : syl}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {shuffledWordOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        const target = activeWordGame.syllables[activeWordGame.missingSyllableIndex];
                        if (option === target) {
                          setWordStatus('ok');
                          playSfx('success', profile.sfxEnabled);
                          speakSpanish(`¡Excelente! ${activeWordGame.word}.`, profile.voiceEnabled);
                          onAward(`lecto_${activeWordGame.id}`, 2);
                          setTimeout(() => {
                            advanceWordGame();
                          }, 1150);
                        } else {
                          setWordStatus('retry');
                          playSfx('tryAgain', profile.sfxEnabled);
                        }
                      }}
                      className="h-12 rounded-xl border border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50 font-display font-bold text-lg text-slate-900 transition-colors cursor-pointer"
                    >
                      {option}
                    </button>
                  ))}
                </div>

                {wordStatus === 'ok' && (
                  <MascotSpeechBubble
                    mascot={profile.mascot}
                    tone="success"
                    message={`¡Palabra completa: ${activeWordGame.word}! +2 estrellas.`}
                  />
                )}
                {wordStatus === 'retry' && (
                  <MascotSpeechBubble
                    mascot={profile.mascot}
                    tone="try"
                    message="Esa sílaba no completa la palabra. ¡Prueba otra!"
                  />
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">¿Cuántas sílabas tiene?</h3>
                    <p className="text-sm text-slate-600">Da palmas por cada parte de la palabra y elige el número.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(
                        `${activeCountItem.word}. ${activeCountItem.syllables.join(', ')}`,
                        profile.voiceEnabled,
                        0.82
                      )
                    }
                    className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                    aria-label="Escuchar sílabas"
                  >
                    <Volume2 className="w-4 h-4 text-sky-600" />
                  </button>
                </div>

                <div className="flex flex-col items-center gap-3 py-6 rounded-2xl border border-slate-200 bg-amber-50/40">
                  <div className="p-3 rounded-2xl bg-white border border-slate-200">
                    <CurriculumPicture picture={activeCountItem.picture} className="w-24 h-24" />
                  </div>
                  <div className="text-2xl font-display font-bold text-slate-900 capitalize">
                    {activeCountItem.word}
                  </div>
                  {countStatus === 'ok' && (
                    <div className="flex items-center gap-2">
                      {activeCountItem.syllables.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-lg bg-emerald-100 border border-emerald-300 font-display font-bold text-emerald-900"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        if (num === activeCountItem.syllables.length) {
                          setCountStatus('ok');
                          playSfx('success', profile.sfxEnabled);
                          speakSpanish(
                            `¡Exacto! ${activeCountItem.word} tiene ${num} ${num === 1 ? 'sílaba' : 'sílabas'}.`,
                            profile.voiceEnabled
                          );
                          onAward(`lecto_${activeCountItem.id}`, 2);
                          setTimeout(() => {
                            advanceCountGame();
                          }, 1250);
                        } else {
                          setCountStatus('retry');
                          playSfx('tryAgain', profile.sfxEnabled);
                        }
                      }}
                      className="py-3 rounded-xl border border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50 flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <span className="font-mono text-2xl font-bold text-slate-900">{num}</span>
                      <span className="flex gap-0.5">
                        {Array.from({ length: num }).map((_, sIdx) => (
                          <Star key={sIdx} className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                        ))}
                      </span>
                    </button>
                  ))}
                </div>

                {countStatus === 'ok' && (
                  <MascotSpeechBubble
                    mascot={profile.mascot}
                    tone="success"
                    message={`¡Bravo, ${profile.name}! ${activeCountItem.syllables.join(' · ')} son ${activeCountItem.syllables.length} ${activeCountItem.syllables.length === 1 ? 'sílaba' : 'sílabas'}.`}
                  />
                )}
                {countStatus === 'retry' && (
                  <MascotSpeechBubble
                    mascot={profile.mascot}
                    tone="try"
                    message="Toca el parlante para escuchar la palabra despacio y cuenta con tus palmas."
                  />
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* 4. SOPA DE LETRAS */}
      {tab === 'sopa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{activeWs.title}</h2>
                <p className="text-sm text-slate-600">
                  Toca la primera letra y luego la última letra de cada palabra escondida.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const remaining = activeWs.placements.find((p) => !wsFoundWords.includes(p.word));
                  if (remaining) {
                    setWsHintWord(remaining.word);
                    playSfx('pop', profile.sfxEnabled);
                    speakSpanish(`Pista para encontrar ${remaining.word.toLowerCase()}`, profile.voiceEnabled);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 text-amber-600" />
                Dar pista
              </button>
            </div>

            <div className="overflow-x-auto">
              <div className="inline-grid grid-cols-10 gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                {activeWs.grid.map((rowStr, r) =>
                  rowStr.split('').map((char, c) => {
                    const key = `${r}-${c}`;
                    const isStart = wsStartCell?.r === r && wsStartCell?.c === c;
                    const isFound = foundCellKeys.has(key);
                    const isHint = hintCellKey === key && !isFound;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleWsCellClick(r, c)}
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg font-mono font-bold text-base sm:text-lg transition-colors cursor-pointer ${
                          isStart
                            ? 'bg-sky-600 text-white border-2 border-sky-800'
                            : isFound
                            ? 'bg-emerald-600 text-white border border-emerald-700'
                            : isHint
                            ? 'bg-amber-200 text-amber-950 border-2 border-amber-500'
                            : 'bg-white text-slate-900 border border-slate-200 hover:bg-sky-50'
                        }`}
                      >
                        {char}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">Palabras por encontrar</h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {wsFoundWords.length} de {activeWs.placements.length} encontradas
              </p>
            </div>

            <div className="space-y-2">
              {activeWs.placements.map((p) => {
                const found = wsFoundWords.includes(p.word);
                return (
                  <div
                    key={p.word}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${
                      found
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <span className={`font-mono font-bold tracking-wider ${found ? 'line-through' : ''}`}>
                      {p.word}
                    </span>
                    <span className="text-xs font-medium">
                      {found ? 'Encontrada' : p.dir === 'H' ? 'Horizontal' : 'Vertical'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-500">Cambiar sopa de letras</div>
              <div className="grid grid-cols-2 gap-2">
                {WORD_SEARCH_PUZZLES.map((puzzle, idx) => (
                  <button
                    key={puzzle.id}
                    type="button"
                    onClick={() => {
                      setWsIdx(idx);
                      setWsStartCell(null);
                      setWsFoundWords([]);
                      setWsHintWord(null);
                      playSfx('pop', profile.sfxEnabled);
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left truncate cursor-pointer ${
                      idx === wsIdx
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Sopa {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. LECTURAS CORTAS */}
      {tab === 'lecturas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-2xl bg-sky-50 border border-sky-100 shrink-0">
                  <CurriculumPicture picture={activeStory.picture} className="w-16 h-16" />
                </div>
                <div>
                  <div className="text-xs text-slate-500">{activeStory.cityTag} · Lectura corta</div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeStory.title}</h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakSpanish(
                    `${activeStory.title}. ${activeStory.paragraphs.join(' ')}`,
                    profile.voiceEnabled,
                    0.9
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Leer en voz alta
              </button>
            </div>

            <div className="space-y-3 p-5 rounded-xl bg-amber-50/40 border border-amber-200/70 text-base leading-relaxed text-slate-800">
              {activeStory.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Preguntas de comprensión</h3>
              {activeStory.questions.map((q, qIdx) => {
                const chosen = storyAnswers[qIdx];
                return (
                  <div key={q.question} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                    <div className="text-sm font-semibold text-slate-900">
                      {qIdx + 1}. {q.question}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = chosen === optIdx;
                        const isCorrect = optIdx === q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              const next = { ...storyAnswers, [qIdx]: optIdx };
                              setStoryAnswers(next);
                              if (isCorrect) {
                                playSfx('success', profile.sfxEnabled);
                                const allDone = activeStory.questions.every(
                                  (item, idx) => next[idx] === item.correctIndex
                                );
                                if (allDone) {
                                  onAward(`lecto_${activeStory.id}`, 3);
                                  playSfx('fanfare', profile.sfxEnabled);
                                }
                              } else {
                                playSfx('tryAgain', profile.sfxEnabled);
                              }
                            }}
                            className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                              isChosen
                                ? isCorrect
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900">Elige un cuento</h3>
              <div className="grid grid-cols-1 gap-2">
                {SHORT_STORIES.map((st, idx) => {
                  const done = profile.completedIds.includes(`lecto_${st.id}`);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setStoryIdx(idx);
                        setStoryAnswers({});
                        setStorySavedMsg(null);
                        playSfx('pop', profile.sfxEnabled);
                      }}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        idx === storyIdx
                          ? 'bg-sky-50 border-sky-600 text-slate-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <CurriculumPicture picture={st.picture} className="w-9 h-9 shrink-0" />
                        <div>
                          <div className="text-sm font-semibold">{st.title}</div>
                          <div className="text-xs text-slate-500">{st.cityTag}</div>
                        </div>
                      </div>
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900">Lee y dibuja</h3>
              <p className="text-sm text-slate-600">{activeStory.drawPrompt}</p>
              <DrawingCanvas
                width={420}
                height={240}
                sfxEnabled={profile.sfxEnabled}
                resetKey={`draw_${activeStory.id}`}
                saveLabel="Guardar en galería"
                onSaveDataUrl={(dataUrl) => {
                  onSaveDrawing(activeStory.title, dataUrl);
                  onAward(`lecto_draw_${activeStory.id}`, 1);
                  setStorySavedMsg('¡Dibujo guardado en tus logros!');
                }}
              />
              {storySavedMsg && (
                <div className="text-xs font-semibold text-emerald-700">{storySavedMsg}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. TALLER DE COLOREAR */}
      {tab === 'colorear' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Colorea: {activeColoring.letter} de {activeColoring.word}
                </h2>
                <p className="text-sm text-slate-600">
                  Pinta la figura con tus colores favoritos y guárdala en tu álbum.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakSpanish(`${activeColoring.letter} de ${activeColoring.word}`, profile.voiceEnabled)
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-sky-600" />
                Escuchar palabra
              </button>
            </div>

            <DrawingCanvas
              width={520}
              height={320}
              sfxEnabled={profile.sfxEnabled}
              resetKey={`color_${activeColoring.letter}`}
              saveLabel="Guardar lámina (+2 estrellas)"
              overlayChildren={
                <div className="flex flex-col items-center gap-1 opacity-90">
                  <CurriculumPicture picture={activeColoring.picture} className="w-48 h-48" outlineOnly />
                  <span className="text-2xl font-display font-bold tracking-wide text-slate-300">
                    {activeColoring.word}
                  </span>
                </div>
              }
              onSaveDataUrl={(dataUrl) => {
                onSaveDrawing(`Lámina ${activeColoring.letter} · ${activeColoring.word}`, dataUrl);
                onAward(`lecto_color_${activeColoring.letter}`, 2);
                setColorSavedMsg('¡Lámina guardada en tu galería y +2 estrellas sumadas!');
              }}
            />
            {colorSavedMsg && (
              <div className="text-sm font-medium text-emerald-700">{colorSavedMsg}</div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Láminas para colorear</h3>
            <div className="grid grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
              {COLORING_TEMPLATES.map((tpl, idx) => (
                <button
                  key={tpl.letter}
                  type="button"
                  onClick={() => {
                    setColorIdx(idx);
                    setColorSavedMsg(null);
                    playSfx('pop', profile.sfxEnabled);
                  }}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    idx === colorIdx
                      ? 'bg-sky-50 border-sky-600 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CurriculumPicture picture={tpl.picture} className="w-7 h-7 shrink-0" />
                  <span className="text-xs font-semibold truncate">{tpl.word}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
