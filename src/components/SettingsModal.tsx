import { useState } from 'react';
import { Lock, RotateCcw, X } from 'lucide-react';
import { GameSettings, TeamConfig, TeamId } from '../types/game';

interface SettingsModalProps {
  isOpen: boolean;
  teams: TeamConfig[];
  settings: GameSettings;
  onClose: () => void;
  onSave: (
    updatedNames: Record<TeamId, string>,
    updatedSettings: GameSettings
  ) => void;
}

export function SettingsModal({
  isOpen,
  teams,
  settings,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [names, setNames] = useState<Record<TeamId, string>>({
    kyran: teams.find((t) => t.id === 'kyran')?.name ?? 'Қыран',
    barys: teams.find((t) => t.id === 'barys')?.name ?? 'Барыс',
    tulpar: teams.find((t) => t.id === 'tulpar')?.name ?? 'Тұлпар',
  });
  const [limitEnabled, setLimitEnabled] = useState(settings.limitEnabled);
  const [maxPerGroup, setMaxPerGroup] = useState(settings.maxPerGroup);

  if (!isOpen) return null;

  const handleRestoreDefaults = () => {
    setNames({
      kyran: 'Қыран',
      barys: 'Барыс',
      tulpar: 'Тұлпар',
    });
    setLimitEnabled(true);
    setMaxPerGroup(5);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeMax = Math.max(1, Math.min(10, maxPerGroup));
    const safeTotal = safeMax * 3;
    onSave(
      {
        kyran: names.kyran.trim() || 'Қыран',
        barys: names.barys.trim() || 'Барыс',
        tulpar: names.tulpar.trim() || 'Тұлпар',
      },
      {
        ...settings,
        limitEnabled,
        maxPerGroup: safeMax,
        totalStudents: limitEnabled ? safeTotal : settings.totalStudents,
      }
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="settings-modal-title" className="font-display text-lg font-bold text-slate-900">
            Ойын баптаулары
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Жабу"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Team Names */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800">
              Топ атаулары
            </label>
            {teams.map((team, idx) => (
              <div key={team.id} className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500 w-12 shrink-0">
                  {idx + 1}-топ
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={names[team.id]}
                  onChange={(e) =>
                    setNames((prev) => ({ ...prev, [team.id]: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                />
              </div>
            ))}
          </div>

          {/* 5-Student Limit Toggle */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Lock className="w-4 h-4 text-rose-600" />
                  <span>Топқа шектеу қою функциясы</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  1 топта белгіленген оқушы саны толғаннан кейін, ол топ автоматты түрде жабылады.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={limitEnabled}
                onClick={() => setLimitEnabled((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  limitEnabled ? 'bg-slate-900' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    limitEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {limitEnabled && (
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
                <label htmlFor="max-per-group" className="text-xs font-medium text-slate-700">
                  1 топтағы оқушы шегі:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="max-per-group"
                    type="number"
                    min={1}
                    max={10}
                    value={maxPerGroup}
                    onChange={(e) => setMaxPerGroup(Number(e.target.value) || 5)}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-center font-mono-num text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                  <span className="text-xs text-slate-500">
                    (Барлығы: {maxPerGroup * 3})
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Стандарт: 15 оқушы (5×3)</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                Бас тарту
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                Сақтау
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
