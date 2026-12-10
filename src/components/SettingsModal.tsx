import React, { useEffect, useState } from 'react';
import { Music, SlidersHorizontal, Sparkles, Users, Volume2, X } from 'lucide-react';
import { KidProfile } from '../types/aprendo';
import {
  getAvailableSpanishVoices,
  setPreferredVoiceName,
  speakSpanish,
  stopSpeaking,
} from '../utils/audio';
import { PWAInstallButton } from './PWAControls';

interface SettingsModalProps {
  isOpen: boolean;
  profile: KidProfile;
  onClose: () => void;
  onUpdateProfile: (updater: (p: KidProfile) => KidProfile) => void;
  onOpenProfiles: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  profile,
  onClose,
  onUpdateProfile,
  onOpenProfiles,
}) => {
  const [spanishVoices, setSpanishVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [cloudTtsReady, setCloudTtsReady] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSpanishVoices(getAvailableSpanishVoices());
    const handler = () => setSpanishVoices(getAvailableSpanishVoices());
    window.speechSynthesis?.addEventListener?.('voiceschanged', handler);

    fetch('/api/tts/status')
      .then((r) => (r.ok ? r.json() : { configured: false }))
      .then((data: { configured?: boolean }) => setCloudTtsReady(Boolean(data.configured)))
      .catch(() => setCloudTtsReady(false));

    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', handler);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-blue-600" />
            <h2 id="settings-modal-title" className="font-display text-xl font-bold text-slate-900">
              Sonido y accesibilidad
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ajustes"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Sound Effects */}
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">Efectos de sonido</p>
                <p className="text-xs text-slate-500">Sonidos alegres al responder y celebrar.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile.sfxEnabled}
              onChange={(e) =>
                onUpdateProfile((p) => ({ ...p, sfxEnabled: e.target.checked }))
              }
              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
          </label>

          {/* Spanish Narration */}
          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Narración en español (voz latina)
                  </p>
                  <p className="text-xs text-slate-500">
                    Lee en voz alta cuentos, preguntas y tablas.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={profile.voiceEnabled}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  if (!enabled) stopSpeaking();
                  onUpdateProfile((p) => ({ ...p, voiceEnabled: enabled }));
                }}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
            </label>

            {profile.voiceEnabled && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Seleccionar voz en español"
                    value={profile.preferredVoiceName || ''}
                    onChange={(e) => {
                      const nextName = e.target.value || undefined;
                      setPreferredVoiceName(nextName);
                      onUpdateProfile((p) => ({ ...p, preferredVoiceName: nextName }));
                    }}
                    className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Voz Natural Latina (Recomendada)</option>
                    {spanishVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(
                        `¡Hola ${profile.name}! Bienvenidos a Aprendo Kids.`,
                        true
                      )
                    }
                    className="shrink-0 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                  >
                    Probar voz
                  </button>
                </div>

                {cloudTtsReady === false && spanishVoices.length === 0 && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
                    Para escuchar español latino real en tu navegador, usa{' '}
                    <strong>Microsoft Edge</strong> o <strong>Google Chrome</strong>.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Optional Kids Background Music */}
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
            <div className="flex items-center gap-3">
              <Music className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">Música infantil de fondo</p>
                <p className="text-xs text-slate-500">Melodía suave y alegre opcional.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(profile.musicEnabled)}
              onChange={(e) =>
                onUpdateProfile((p) => ({ ...p, musicEnabled: e.target.checked }))
              }
              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
          </label>

          {/* Reduced Motion */}
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-violet-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">Reducir animaciones</p>
                <p className="text-xs text-slate-500">Desactiva confeti y transiciones móviles.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(profile.reducedMotion)}
              onChange={(e) =>
                onUpdateProfile((p) => ({ ...p, reducedMotion: e.target.checked }))
              }
              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
          </label>

          {/* Profile Quick Switcher */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfiles();
            }}
            className="w-full flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-sky-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Perfiles y mascotas ({profile.name})
                </p>
                <p className="text-xs text-slate-500">
                  Cambia de estudiante o crea un nuevo perfil.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-blue-700 shrink-0">Abrir</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
