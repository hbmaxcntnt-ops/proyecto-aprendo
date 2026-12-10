let audioCtx: AudioContext | null = null;
let currentAudioEl: HTMLAudioElement | null = null;
let speakSeq = 0;
let musicInterval: number | null = null;
let musicStep = 0;

const clientWavCache = new Map<string, string>();
const MAX_CLIENT_CACHE = 100;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SfxType = 'pop' | 'success' | 'tryAgain' | 'fanfare' | 'card' | 'uno';

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(620, now);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

const MELODY_NOTES = [
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
  659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
  587.33, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 0,
  783.99, 659.25, 587.33, 523.25, 440.0, 523.25, 523.25, 0,
];

export function setBackgroundMusic(playing: boolean): void {
  if (!playing) {
    if (musicInterval !== null) {
      window.clearInterval(musicInterval);
      musicInterval = null;
    }
    return;
  }
  if (musicInterval !== null) return;

  const tick = () => {
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const freq = MELODY_NOTES[musicStep % MELODY_NOTES.length];
    musicStep += 1;
    if (freq > 0) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }
  };

  tick();
  musicInterval = window.setInterval(tick, 420);
}

export function playSfx(type: SfxType, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType = 'sine',
    gainPeak = 0.12
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (type) {
    case 'pop':
      playTone(540, 0, 0.08, 'sine', 0.09);
      break;
    case 'card':
      playTone(380, 0, 0.06, 'triangle', 0.09);
      playTone(480, 0.04, 0.07, 'triangle', 0.07);
      break;
    case 'success':
      playTone(523.25, 0, 0.12, 'triangle', 0.12);
      playTone(659.25, 0.09, 0.14, 'triangle', 0.12);
      playTone(783.99, 0.18, 0.22, 'triangle', 0.13);
      break;
    case 'tryAgain':
      playTone(310, 0, 0.14, 'sine', 0.1);
      playTone(255, 0.12, 0.2, 'sine', 0.09);
      break;
    case 'uno':
      playTone(587.33, 0, 0.1, 'triangle', 0.14);
      playTone(880, 0.1, 0.26, 'triangle', 0.16);
      break;
    case 'fanfare':
      playTone(523.25, 0, 0.12, 'triangle', 0.13);
      playTone(659.25, 0.1, 0.12, 'triangle', 0.13);
      playTone(783.99, 0.2, 0.14, 'triangle', 0.14);
      playTone(1046.5, 0.32, 0.36, 'triangle', 0.15);
      break;
  }
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let activePreferredVoiceName: string | undefined;

export function setPreferredVoiceName(name?: string): void {
  activePreferredVoiceName = name || undefined;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    refreshVoices();
  });
}

// Strictly prioritize native Latin American countries (avoiding es-US American accent)
const LATAM_LOCALE_ORDER = [
  'es-co',
  'es-mx',
  'es-ar',
  'es-cl',
  'es-pe',
  'es-ec',
  'es-ve',
  'es-uy',
  'es-py',
  'es-bo',
  'es-cr',
  'es-pa',
  'es-do',
  'es-gt',
  'es-hn',
  'es-ni',
  'es-pr',
  'es-sv',
];

const LATAM_NAME_HINTS = [
  'colombia',
  'méxico',
  'mexico',
  'latino',
  'sabina',
  'dalia',
  'paulina',
  'raúl',
  'raul',
  'salomé',
  'salome',
  'gonzalo',
  'andrea',
  'elena',
];

function isSpanishVoice(v: SpeechSynthesisVoice): boolean {
  const lang = v.lang.toLowerCase().replace('_', '-');
  return lang === 'es' || lang.startsWith('es-');
}

function isNonLatamAccent(v: SpeechSynthesisVoice): boolean {
  const lang = v.lang.toLowerCase().replace('_', '-');
  const name = v.name.toLowerCase();
  return (
    lang === 'es-es' ||
    lang === 'es-us' ||
    name.includes('españa') ||
    name.includes('spain') ||
    name.includes('estados unidos') ||
    name.includes('united states') ||
    name.includes('helena') ||
    name.includes('pablo') ||
    name.includes('paloma')
  );
}

export function getAvailableSpanishVoices(): SpeechSynthesisVoice[] {
  const voices = refreshVoices().filter(isSpanishVoice);
  return [...voices].sort((a, b) => {
    const aNon = isNonLatamAccent(a) ? 1 : 0;
    const bNon = isNonLatamAccent(b) ? 1 : 0;
    if (aNon !== bNon) return aNon - bNon;
    return a.name.localeCompare(b.name);
  });
}

function pickLocalLatinoVoice(): SpeechSynthesisVoice | undefined {
  const spanishVoices = getAvailableSpanishVoices();
  if (spanishVoices.length === 0) return undefined;

  if (activePreferredVoiceName) {
    const exact = spanishVoices.find((v) => v.name === activePreferredVoiceName);
    if (exact) return exact;
  }

  const normalizeLang = (lang: string) => lang.toLowerCase().replace('_', '-');

  for (const locale of LATAM_LOCALE_ORDER) {
    const match = spanishVoices.find((v) => normalizeLang(v.lang) === locale);
    if (match) return match;
  }

  const byHint = spanishVoices.find((v) => {
    const name = v.name.toLowerCase();
    return !isNonLatamAccent(v) && LATAM_NAME_HINTS.some((hint) => name.includes(hint));
  });
  if (byHint) return byHint;

  const pureLatam = spanishVoices.find((v) => !isNonLatamAccent(v));
  if (pureLatam) return pureLatam;

  return spanishVoices[0];
}

function speakWithBrowserFallback(text: string, rate: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const preferredVoice = pickLocalLatinoVoice();

    if (preferredVoice) {
      utterance.voice = preferredVoice;
      const cleanLang = preferredVoice.lang.replace('_', '-');
      utterance.lang = cleanLang.toLowerCase() === 'es-419' ? 'es-MX' : cleanLang;
    } else {
      utterance.lang = 'es-MX';
    }

    utterance.rate = rate;
    utterance.pitch = 1.04;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful fallback when speech synthesis is blocked
  }
}

export function stopSpeaking(): void {
  speakSeq++;
  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl.currentTime = 0;
    currentAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function cacheWavBlobUrl(key: string, base64Audio: string): string {
  const byteChars = atob(base64Audio);
  const byteNumbers = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([byteNumbers], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);

  if (clientWavCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = clientWavCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = clientWavCache.get(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      clientWavCache.delete(oldestKey);
    }
  }
  clientWavCache.set(key, url);
  return url;
}

function playAudioUrl(url: string, rate: number, seq: number): void {
  if (seq !== speakSeq) return;
  const audio = new Audio(url);
  audio.playbackRate = Math.min(1.2, Math.max(0.8, rate / 0.94));
  currentAudioEl = audio;
  audio.play().catch(() => {
    // Fallback if autoplay policy interferes
  });
}

export function speakSpanish(text: string, enabled: boolean, rate = 0.94): void {
  if (!enabled || !text.trim()) return;
  if (typeof window === 'undefined') return;

  stopSpeaking();
  const currentSeq = speakSeq;
  const cleanText = text.trim();

  // If the user explicitly picked a local browser voice in ProfileModal, honor it
  if (activePreferredVoiceName) {
    speakWithBrowserFallback(cleanText, rate);
    return;
  }

  const cacheKey = cleanText;
  const cachedUrl = clientWavCache.get(cacheKey);
  if (cachedUrl) {
    playAudioUrl(cachedUrl, rate, currentSeq);
    return;
  }

  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: cleanText, voiceName: 'Kore' }),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error('TTS request failed');
      const data = (await res.json()) as { audioBase64?: string };
      if (!data.audioBase64) throw new Error('No audio data');
      const url = cacheWavBlobUrl(cacheKey, data.audioBase64);
      playAudioUrl(url, rate, currentSeq);
    })
    .catch(() => {
      if (currentSeq === speakSeq) {
        speakWithBrowserFallback(cleanText, rate);
      }
    });
}
