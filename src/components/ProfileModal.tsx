import React, { useEffect, useState } from 'react';
import { Plus, Trash2, UserCheck, Volume2, X } from 'lucide-react';
import { AgeFilter, KidProfile, MascotId } from '../types/aprendo';
import { getAvailableSpanishVoices, setPreferredVoiceName, speakSpanish } from '../utils/audio';
import { MASCOT_LABELS, MascotSvg } from './MascotSvg';

interface ProfileModalProps {
  isOpen: boolean;
  profiles: KidProfile[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string, mascot: MascotId, ageGroup: Exclude<AgeFilter, 'all'>) => void;
  onDeleteProfile: (id: string) => void;
  onSelectVoiceName: (voiceName: string | undefined) => void;
}

const MASCOT_LIST: MascotId[] = ['buho', 'abeja', 'tortuga', 'leon', 'ballena', 'oso'];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onSelectVoiceName,
}) => {
  const [newName, setNewName] = useState('');
  const [newMascot, setNewMascot] = useState<MascotId>('abeja');
  const [newAge, setNewAge] = useState<Exclude<AgeFilter, 'all'>>('7-8');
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

  const activeProfile = profiles.find((p) => p.id === activeProfileId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim(), newMascot, newAge);
    setNewName('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Perfiles de Aprendo Kids</h2>
            <p className="text-xs text-slate-500">
              Cada niño guarda sus propias estrellas, insignias y dibujos en este navegador.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
            aria-label="Cerrar selector de perfiles"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profiles.map((p) => {
            const isActive = p.id === activeProfileId;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border ${
                  isActive ? 'border-sky-600 bg-sky-50' : 'border-slate-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectProfile(p.id);
                    onClose();
                  }}
                  className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <MascotSvg mascot={p.mascot} className="w-11 h-11 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                      {p.name}
                      {isActive && <UserCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.ageGroup} años · {p.stars} estrellas
                    </div>
                  </div>
                </button>

                {profiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteProfile(p.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label={`Eliminar perfil de ${p.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Voz de narración (Español Latino)</h3>
              <p className="text-xs text-slate-500">
                Usa la voz natural latinoamericana de Aprendo Kids o elige una voz de tu dispositivo.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                speakSpanish(
                  `¡Hola ${activeProfile?.name || ''}! Bienvenidos a Aprendo Kids.`,
                  true
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              Probar voz
            </button>
          </div>

          <select
            aria-label="Seleccionar voz en español"
            value={activeProfile?.preferredVoiceName || ''}
            onChange={(e) => {
              const nextName = e.target.value || undefined;
              setPreferredVoiceName(nextName);
              onSelectVoiceName(nextName);
            }}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">Voz Natural Latina (Recomendada)</option>
            {spanishVoices.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>

          {cloudTtsReady === false && spanishVoices.length === 0 && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 leading-relaxed">
              Este navegador solo tiene voces locales en inglés y la voz en la nube no está activa aún.
              Para escuchar español latino real, abre la app en <strong>Microsoft Edge</strong> o{' '}
              <strong>Google Chrome</strong>, o instala el paquete de voz{' '}
              <strong>Español (Colombia / México)</strong> en Configuración de Windows.
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="pt-4 border-t border-slate-200 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Crear nuevo perfil</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="kid-name" className="text-xs font-semibold text-slate-600">
                Nombre del niño o niña
              </label>
              <input
                id="kid-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Mateo"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="kid-age" className="text-xs font-semibold text-slate-600">
                Edad recomendada
              </label>
              <select
                id="kid-age"
                value={newAge}
                onChange={(e) => setNewAge(e.target.value as Exclude<AgeFilter, 'all'>)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="4-6">4 a 6 años (Inicial)</option>
                <option value="7-8">7 a 8 años (1°–2°)</option>
                <option value="9-11">9 a 11 años (3°–5°)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600">Elige una mascota</div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {MASCOT_LIST.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setNewMascot(m)}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                    newMascot === m
                      ? 'border-sky-600 bg-sky-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <MascotSvg mascot={m} className="w-10 h-10" />
                  <span className="text-[11px] font-medium text-slate-700 truncate w-full text-center">
                    {MASCOT_LABELS[m].split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Crear perfil y entrar
          </button>
        </form>
      </div>
    </div>
  );
};
