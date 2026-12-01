import { Lock, Sparkles } from 'lucide-react';
import { MysteryCard, TeamConfig, TeamId } from '../types/game';
import { TeamEmblem } from './TeamEmblem';

interface MysteryCardsBoardProps {
  cards: MysteryCard[];
  teams: TeamConfig[];
  teamCounts: Record<TeamId, number>;
  limitEnabled: boolean;
  maxPerGroup: number;
  isComplete: boolean;
  onCardClick: (cardId: number) => void;
}

export function MysteryCardsBoard({
  cards,
  teams,
  teamCounts,
  limitEnabled,
  maxPerGroup,
  isComplete,
  onCardClick,
}: MysteryCardsBoardProps) {
  const teamMap = Object.fromEntries(teams.map((t) => [t.id, t])) as Record<TeamId, TeamConfig>;

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4">
        {cards.map((card, index) => {
          const isRevealed = card.revealedByStudent !== null;
          const team = teamMap[card.assignedTeamId];
          const isGroupFull = limitEnabled && teamCounts[card.assignedTeamId] >= maxPerGroup;
          const isDisabled = isRevealed || isComplete;

          return (
            <button
              key={card.id}
              type="button"
              disabled={isDisabled}
              onClick={() => onCardClick(card.id)}
              aria-label={
                isRevealed
                  ? `${index + 1}-карта ашық: ${card.revealedByStudent}-оқушы, ${team.name} тобы`
                  : `${index + 1}-жабық картаны ашу`
              }
              className={`group relative perspective-1000 h-28 sm:h-36 lg:h-40 w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 transition-transform duration-150 ${
                isDisabled ? 'cursor-default' : 'cursor-pointer hover:-translate-y-1 active:scale-95'
              }`}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                  isRevealed ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Front (Hidden / Unflipped) */}
                <div className="absolute inset-0 backface-hidden rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm flex flex-col items-center justify-between p-3 overflow-hidden select-none">
                  {/* Subtle Kazakh geometric diamond motif */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 80 80"
                    className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <path
                      d="M40 6 L74 40 L40 74 L6 40 Z M40 18 L62 40 L40 62 L18 40 Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>

                  <div className="w-full flex items-center justify-between text-xs text-slate-400 font-mono-num">
                    <span>#{String(index + 1).padStart(2, '0')}</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>

                  <div className="flex flex-col items-center justify-center my-auto">
                    <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      {index + 1}
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium text-slate-300 mt-1">
                      Картаны ашу
                    </span>
                  </div>

                  <div className="w-8 h-1 rounded-full bg-slate-700 group-hover:bg-sky-400 transition-colors" />
                </div>

                {/* Card Back (Revealed State) */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-white border ${team.borderClass} shadow-sm flex flex-col items-center justify-between p-2.5 sm:p-3 overflow-hidden`}
                >
                  <div className="w-full flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span className="font-mono-num font-bold text-slate-800">
                      №{card.revealedByStudent} оқушы
                    </span>
                    {isGroupFull && (
                      <Lock
                        className="w-3.5 h-3.5 text-slate-400 shrink-0"
                        aria-label="Топ толды"
                      />
                    )}
                  </div>

                  <TeamEmblem
                    teamId={team.id}
                    teamName={team.name}
                    src={team.emblemPath}
                    sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                  />

                  <div className="w-full text-center">
                    <div className={`font-display text-sm sm:text-base font-bold truncate ${team.textClass}`}>
                      {team.name}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
