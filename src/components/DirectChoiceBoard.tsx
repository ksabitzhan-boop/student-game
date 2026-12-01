import { useState } from 'react';
import { Lock, UserPlus } from 'lucide-react';
import { TeamConfig, TeamId } from '../types/game';
import { TeamEmblem } from './TeamEmblem';

interface DirectChoiceBoardProps {
  teams: TeamConfig[];
  teamCounts: Record<TeamId, number>;
  limitEnabled: boolean;
  maxPerGroup: number;
  currentStudentNumber: number;
  isComplete: boolean;
  onSelectTeam: (teamId: TeamId) => void;
  onAttemptLockedTeam: (team: TeamConfig) => void;
}

export function DirectChoiceBoard({
  teams,
  teamCounts,
  limitEnabled,
  maxPerGroup,
  currentStudentNumber,
  isComplete,
  onSelectTeam,
  onAttemptLockedTeam,
}: DirectChoiceBoardProps) {
  const [shakingTeamId, setShakingTeamId] = useState<TeamId | null>(null);

  const handlePortalTap = (team: TeamConfig, isLocked: boolean) => {
    if (isComplete) return;
    if (isLocked) {
      setShakingTeamId(team.id);
      setTimeout(() => setShakingTeamId(null), 400);
      onAttemptLockedTeam(team);
      return;
    }
    onSelectTeam(team.id);
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {teams.map((team, idx) => {
          const count = teamCounts[team.id];
          const isLocked = limitEnabled && count >= maxPerGroup;
          const remaining = Math.max(0, maxPerGroup - count);
          const isShaking = shakingTeamId === team.id;

          return (
            <button
              key={team.id}
              type="button"
              disabled={isComplete}
              onClick={() => handlePortalTap(team, isLocked)}
              aria-disabled={isLocked || isComplete}
              aria-label={
                isLocked
                  ? `${team.name} тобы толды, ${maxPerGroup} оқушы шектеуі қойылған`
                  : `${currentStudentNumber}-оқушыны ${team.name} тобына қосу`
              }
              className={`relative flex flex-col items-center justify-between p-5 sm:p-6 rounded-2xl border transition-all duration-150 min-h-[270px] sm:min-h-[320px] text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 ${
                isShaking ? 'animate-shake' : ''
              } ${
                isLocked
                  ? 'bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed'
                  : isComplete
                    ? 'bg-white border-slate-200 opacity-75 cursor-default'
                    : `bg-white ${team.borderClass} hover:-translate-y-1 hover:shadow-md active:scale-95 cursor-pointer shadow-sm`
              }`}
            >
              {/* Top Team Number & Status Line */}
              <div className="w-full flex items-center justify-between text-xs font-medium">
                <span className="text-slate-500">{idx + 1}-топ</span>
                <span
                  className={`font-mono-num font-bold ${
                    isLocked ? 'text-rose-600' : team.textClass
                  }`}
                >
                  {count} / {limitEnabled ? maxPerGroup : '∞'}
                </span>
              </div>

              {/* Emblem & Title */}
              <div className="flex flex-col items-center my-4">
                <div className={`relative ${isLocked ? 'grayscale opacity-65' : ''}`}>
                  <TeamEmblem
                    teamId={team.id}
                    teamName={team.name}
                    src={team.emblemPath}
                    sizeClass="w-20 h-20 sm:w-24 sm:h-24"
                  />
                  {isLocked && (
                    <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-sm border-2 border-white">
                      <Lock className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <h3
                  className={`mt-4 font-display text-xl sm:text-2xl font-bold ${
                    isLocked ? 'text-slate-600' : 'text-slate-900'
                  }`}
                >
                  {team.name}
                </h3>

                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  {isLocked
                    ? `Шектеу: ${maxPerGroup} оқушы толды`
                    : limitEnabled
                      ? `Тағы ${remaining} бос орын бар`
                      : `Қазір ${count} оқушы`}
                </p>
              </div>

              {/* Action Footer */}
              <div
                className={`w-full py-3 px-4 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap ${
                  isLocked
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : isComplete
                      ? 'bg-slate-100 text-slate-500'
                      : `${team.buttonBgClass} text-white`
                }`}
              >
                {isLocked ? (
                  <>
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Топ толды · Шектелді</span>
                  </>
                ) : isComplete ? (
                  <span>Бөлу аяқталды</span>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>№{currentStudentNumber} · Топқа кіру</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
