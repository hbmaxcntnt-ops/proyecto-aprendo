let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakSpanish(text: string, enabled: boolean, rate = 0.94): void {
  if (!enabled || !text.trim()) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === 'es-co') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es-us')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    } else {
      utterance.lang = 'es-CO';
    }

    utterance.rate = rate;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful fallback when speech synthesis is blocked
  }
}
