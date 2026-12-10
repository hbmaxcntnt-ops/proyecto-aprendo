import React, { useState } from 'react';
import { Plus, Trash2, UserCheck, X } from 'lucide-react';
import { AgeFilter, KidProfile, MascotId } from '../types/aprendo';
import { MASCOT_LABELS, MascotSvg } from './MascotSvg';

interface ProfileModalProps {
  isOpen: boolean;
  profiles: KidProfile[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string, mascot: MascotId, ageGroup: Exclude<AgeFilter, 'all'>) => void;
  onDeleteProfile: (id: string) => void;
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
}) => {
  const [newName, setNewName] = useState('');
  const [newMascot, setNewMascot] = useState<MascotId>('abeja');
  const [newAge, setNewAge] = useState<Exclude<AgeFilter, 'all'>>('7-8');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim(), newMascot, newAge);
    setNewName('');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profiles-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="profiles-modal-title" className="font-display text-xl font-bold text-slate-900">
              Perfiles de Aprendo Kids
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cada niño guarda sus propias estrellas, insignias y dibujos en este dispositivo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Cerrar selector de perfiles"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profiles.map((p) => {
            const isActive = p.id === activeProfileId;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-colors ${
                  isActive ? 'border-blue-600 bg-blue-50/70' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectProfile(p.id);
                    onClose();
                  }}
                  className="flex items-center gap-3 text-left flex-1 min-w-0"
                >
                  <MascotSvg mascot={p.mascot} className="w-11 h-11 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                      {p.name}
                      {isActive && <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {p.ageGroup} años · {p.stars} estrellas
                    </div>
                  </div>
                </button>

                {profiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteProfile(p.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    aria-label={`Eliminar perfil de ${p.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="pt-5 border-t border-slate-200 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">Crear nuevo perfil</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="kid-name" className="text-xs font-semibold text-slate-600">
                Nombre del niño o niña
              </label>
              <input
                id="kid-name"
                type="text"
                maxLength={28}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Mateo"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:border-blue-600 focus:outline-none"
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
                  className={`p-2 rounded-2xl border flex flex-col items-center gap-1 transition-colors ${
                    newMascot === m
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <MascotSvg mascot={m} className="w-10 h-10" />
                  <span className="text-[11px] font-semibold text-slate-700 truncate w-full text-center">
                    {MASCOT_LABELS[m].split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Crear perfil y entrar
          </button>
        </form>
      </div>
    </div>
  );
};
