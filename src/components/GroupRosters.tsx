import { CheckCircle2, Lock, User } from 'lucide-react';
import { motion } from 'motion/react';
import { StudentAssignment, TeamConfig, TeamId } from '../types/game';
import { TeamEmblem } from './TeamEmblem';

interface GroupRostersProps {
  teams: TeamConfig[];
  assignments: StudentAssignment[];
  limitEnabled: boolean;
  maxPerGroup: number;
  lastAssignedStudent: number | null;
}

export function GroupRosters({
  teams,
  assignments,
  limitEnabled,
  maxPerGroup,
  lastAssignedStudent,
}: GroupRostersProps) {
  return (
    <div className="flex flex-col gap-3.5">
      {teams.map((team, index) => {
        const members = assignments.filter((a) => a.teamId === team.id);
        const count = members.length;
        const isLocked = limitEnabled && count >= maxPerGroup;
        const slotCount = limitEnabled ? maxPerGroup : Math.max(maxPerGroup, count);
        const remaining = Math.max(0, maxPerGroup - count);

        return (
          <section
            key={team.id}
            aria-label={`${index + 1}-топ ${team.name}`}
            className={`rounded-2xl border p-4 transition-colors duration-200 ${
              isLocked
                ? 'bg-slate-50 border-slate-300'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            {/* Header Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <TeamEmblem
                  teamId={team.id}
                  teamName={team.name}
                  src={team.emblemPath}
                  sizeClass="w-11 h-11"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{index + 1}-топ</span>
                    <span aria-hidden="true">·</span>
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                        <Lock className="w-3 h-3" />
                        <span>Шектелді (Топ толды)</span>
                      </span>
                    ) : limitEnabled ? (
                      <span>Бос орын: {remaining}</span>
                    ) : (
                      <span>Шектеусіз</span>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 truncate">
                    {team.name}
                  </h2>
                </div>
              </div>

              {/* Numeric Counter */}
              <div className="text-right shrink-0">
                <div
                  className={`font-mono-num text-xl font-bold ${
                    isLocked ? 'text-rose-600' : team.textClass
                  }`}
                >
                  {count}
                  {limitEnabled ? `/${maxPerGroup}` : ''}
                </div>
                <div className="text-[11px] text-slate-500">оқушы</div>
              </div>
            </div>

            {/* Progress Bar */}
            {limitEnabled && (
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (count / maxPerGroup) * 100)}%`,
                    backgroundColor: isLocked ? '#E11D48' : team.accentHex,
                  }}
                />
              </div>
            )}

            {/* 5 Student Seat Slots */}
            <div className="mt-3.5 grid grid-cols-5 gap-2">
              {Array.from({ length: slotCount }).map((_, slotIdx) => {
                const member = members[slotIdx];
                const isLatest = member && member.studentNumber === lastAssignedStudent;

                if (member) {
                  return (
                    <motion.div
                      key={`${team.id}-slot-${member.studentNumber}`}
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className={`h-14 rounded-xl border flex flex-col items-center justify-center px-1 select-none ${
                        isLatest
                          ? `${team.bgSoftClass} ${team.borderClass} ring-2 ring-offset-1 ring-sky-500`
                          : `${team.bgSoftClass} ${team.borderClass}`
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <User className={`w-3 h-3 ${team.textClass}`} />
                        <span className={`font-mono-num text-sm font-bold ${team.textClass}`}>
                          №{member.studentNumber}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-600 mt-0.5">
                        оқушы
                      </span>
                    </motion.div>
                  );
                }

                return (
                  <div
                    key={`${team.id}-empty-${slotIdx}`}
                    className={`h-14 rounded-xl border border-dashed flex flex-col items-center justify-center text-[11px] select-none ${
                      isLocked
                        ? 'border-slate-200 bg-slate-100 text-slate-400'
                        : 'border-slate-200 bg-slate-50/70 text-slate-400'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <>
                        <span className="font-mono-num text-xs text-slate-400">
                          {slotIdx + 1}
                        </span>
                        <span className="text-[10px]">бос</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {isLocked && (
              <div className="mt-2.5 flex items-center justify-between text-xs text-rose-700 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{maxPerGroup} оқушы жиналды — орын жабық</span>
                </span>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
