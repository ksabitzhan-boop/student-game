import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Grid2x2,
  Hand,
  RotateCcw,
  Settings,
  Shuffle,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DirectChoiceBoard } from './components/DirectChoiceBoard';
import { GroupRosters } from './components/GroupRosters';
import { MysteryCardsBoard } from './components/MysteryCardsBoard';
import { SettingsModal } from './components/SettingsModal';
import { SpinWheelBoard } from './components/SpinWheelBoard';
import {
  GameMode,
  GameSettings,
  MysteryCard,
  StudentAssignment,
  TeamConfig,
  TeamId,
} from './types/game';
import {
  playAssignSound,
  playFlipSound,
  playLockedSound,
  playVictoryFanfare,
} from './utils/sound';

const INITIAL_TEAMS: TeamConfig[] = [
  {
    id: 'kyran',
    name: 'Қыран',
    emblemPath: '/src/assets/images/team_emblem_kyran_1796153214681.jpg',
    accentHex: '#0284C7',
    bgSoftClass: 'bg-sky-50',
    borderClass: 'border-sky-300',
    textClass: 'text-sky-700',
    badgeBgClass: 'bg-sky-100',
    buttonBgClass: 'bg-sky-600 hover:bg-sky-700',
  },
  {
    id: 'barys',
    name: 'Барыс',
    emblemPath: '/src/assets/images/team_emblem_barys_1796153215339.jpg',
    accentHex: '#059669',
    bgSoftClass: 'bg-emerald-50',
    borderClass: 'border-emerald-300',
    textClass: 'text-emerald-700',
    badgeBgClass: 'bg-emerald-100',
    buttonBgClass: 'bg-emerald-600 hover:bg-emerald-700',
  },
  {
    id: 'tulpar',
    name: 'Тұлпар',
    emblemPath: '/src/assets/images/team_emblem_tulpar_1796153216594.jpg',
    accentHex: '#D97706',
    bgSoftClass: 'bg-amber-50',
    borderClass: 'border-amber-300',
    textClass: 'text-amber-700',
    badgeBgClass: 'bg-amber-100',
    buttonBgClass: 'bg-amber-600 hover:bg-amber-700',
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildShuffledDeck(maxPerGroup: number): MysteryCard[] {
  const teamPool: TeamId[] = [];
  for (let i = 0; i < maxPerGroup; i++) {
    teamPool.push('kyran', 'barys', 'tulpar');
  }
  const shuffled = shuffleArray(teamPool);
  return shuffled.map((teamId, idx) => ({
    id: idx + 1,
    assignedTeamId: teamId,
    revealedByStudent: null,
  }));
}

interface StatusBanner {
  type: 'info' | 'warning' | 'success';
  message: string;
}

export default function App() {
  const [teams, setTeams] = useState<TeamConfig[]>(INITIAL_TEAMS);
  const [settings, setSettings] = useState<GameSettings>({
    limitEnabled: true,
    maxPerGroup: 5,
    totalStudents: 15,
    soundEnabled: true,
  });
  const [mode, setMode] = useState<GameMode>('cards');
  const [cards, setCards] = useState<MysteryCard[]>(() => buildShuffledDeck(5));
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [banner, setBanner] = useState<StatusBanner | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const teamCounts = useMemo(() => {
    const counts: Record<TeamId, number> = { kyran: 0, barys: 0, tulpar: 0 };
    for (const a of assignments) {
      counts[a.teamId] += 1;
    }
    return counts;
  }, [assignments]);

  const totalStudents = settings.limitEnabled
    ? settings.maxPerGroup * 3
    : settings.totalStudents;
  const isComplete = assignments.length >= totalStudents;
  const currentStudentNumber = Math.min(assignments.length + 1, totalStudents);
  const lastAssignedStudent =
    assignments.length > 0 ? assignments[assignments.length - 1].studentNumber : null;

  const assignStudent = (teamId: TeamId, specificCardId?: number) => {
    if (assignments.length >= totalStudents) return;

    const teamIndex = teams.findIndex((t) => t.id === teamId);
    const team = teams[teamIndex];

    if (settings.limitEnabled && teamCounts[teamId] >= settings.maxPerGroup) {
      playLockedSound(settings.soundEnabled);
      setBanner({
        type: 'warning',
        message: `«${team.name}» тобында ${settings.maxPerGroup} оқушы толды! Басқа топты таңдаңыз.`,
      });
      return;
    }

    const nextNumber = assignments.length + 1;
    const willBeFull =
      settings.limitEnabled && teamCounts[teamId] + 1 >= settings.maxPerGroup;
    const willCompleteGame = nextNumber >= totalStudents;

    setCards((prev) => {
      if (specificCardId !== undefined) {
        return prev.map((c) =>
          c.id === specificCardId ? { ...c, revealedByStudent: nextNumber } : c
        );
      }
      const matchingIndex = prev.findIndex(
        (c) => c.revealedByStudent === null && c.assignedTeamId === teamId
      );
      if (matchingIndex !== -1) {
        return prev.map((c, idx) =>
          idx === matchingIndex ? { ...c, revealedByStudent: nextNumber } : c
        );
      }
      const anyUnrevealed = prev.findIndex((c) => c.revealedByStudent === null);
      if (anyUnrevealed !== -1) {
        return prev.map((c, idx) =>
          idx === anyUnrevealed
            ? { ...c, assignedTeamId: teamId, revealedByStudent: nextNumber }
            : c
        );
      }
      return prev;
    });

    setAssignments((prev) => [
      ...prev,
      { studentNumber: nextNumber, teamId, cardId: specificCardId },
    ]);

    if (willCompleteGame) {
      playVictoryFanfare(settings.soundEnabled);
      setBanner({
        type: 'success',
        message: `Барлық ${totalStudents} оқушы 3 топқа сәтті бөлінді!`,
      });
    } else {
      playAssignSound(settings.soundEnabled, teamIndex);
      setBanner({
        type: willBeFull ? 'warning' : 'info',
        message: willBeFull
          ? `№${nextNumber} оқушы → «${team.name}» тобына қосылды. Топ толды (${settings.maxPerGroup}/${settings.maxPerGroup}) — шектеу қойылды!`
          : `№${nextNumber} оқушы → «${team.name}» тобына қосылды.`,
      });
    }
  };

  const handleCardClick = (cardId: number) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.revealedByStudent !== null || isComplete) return;
    playFlipSound(settings.soundEnabled);
    assignStudent(card.assignedTeamId, cardId);
  };

  const handleAttemptLockedTeam = (team: TeamConfig) => {
    playLockedSound(settings.soundEnabled);
    setBanner({
      type: 'warning',
      message: `«${team.name}» тобы толды (шегі: ${settings.maxPerGroup} оқушы)! Бос орны бар топты таңдаңыз.`,
    });
  };

  const handleUndo = () => {
    if (assignments.length === 0) return;
    const last = assignments[assignments.length - 1];
    setAssignments((prev) => prev.slice(0, -1));
    setCards((prev) =>
      prev.map((c) =>
        c.revealedByStudent === last.studentNumber
          ? { ...c, revealedByStudent: null }
          : c
      )
    );
    setBanner({
      type: 'info',
      message: `№${last.studentNumber} оқушының таңдауы артқа қайтарылды.`,
    });
  };

  const handleAutoAssignRemaining = () => {
    if (isComplete) return;

    const currentCounts = { ...teamCounts };
    const newAssignments: StudentAssignment[] = [];
    const updatedCards = [...cards];
    let nextNum = assignments.length + 1;

    while (nextNum <= totalStudents) {
      const eligibleTeams = teams.filter(
        (t) => !settings.limitEnabled || currentCounts[t.id] < settings.maxPerGroup
      );
      if (eligibleTeams.length === 0) break;

      const randomTeam =
        eligibleTeams[Math.floor(Math.random() * eligibleTeams.length)];
      currentCounts[randomTeam.id] += 1;

      const matchIdx = updatedCards.findIndex(
        (c) => c.revealedByStudent === null && c.assignedTeamId === randomTeam.id
      );
      let matchedCardId: number | undefined;

      if (matchIdx !== -1) {
        updatedCards[matchIdx] = {
          ...updatedCards[matchIdx],
          revealedByStudent: nextNum,
        };
        matchedCardId = updatedCards[matchIdx].id;
      } else {
        const anyIdx = updatedCards.findIndex((c) => c.revealedByStudent === null);
        if (anyIdx !== -1) {
          updatedCards[anyIdx] = {
            ...updatedCards[anyIdx],
            assignedTeamId: randomTeam.id,
            revealedByStudent: nextNum,
          };
          matchedCardId = updatedCards[anyIdx].id;
        }
      }

      newAssignments.push({
        studentNumber: nextNum,
        teamId: randomTeam.id,
        cardId: matchedCardId,
      });
      nextNum += 1;
    }

    setCards(updatedCards);
    setAssignments((prev) => [...prev, ...newAssignments]);
    playVictoryFanfare(settings.soundEnabled);
    setBanner({
      type: 'success',
      message: `Қалған оқушылар 3 топқа тең бөлінді (${totalStudents}/${totalStudents})!`,
    });
  };

  const handleReset = (customMax?: number) => {
    const groupCap = customMax ?? settings.maxPerGroup;
    setAssignments([]);
    setCards(buildShuffledDeck(groupCap));
    setBanner(null);
  };

  const handleSaveSettings = (
    updatedNames: Record<TeamId, string>,
    updatedSettings: GameSettings
  ) => {
    setTeams((prev) =>
      prev.map((t) => ({ ...t, name: updatedNames[t.id] ?? t.name }))
    );

    const needsReset =
      updatedSettings.maxPerGroup !== settings.maxPerGroup ||
      updatedSettings.limitEnabled !== settings.limitEnabled;

    setSettings(updatedSettings);
    if (needsReset) {
      handleReset(updatedSettings.maxPerGroup);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Үш топқа бөлу ойыны
          </h1>

          {/* Zone 2: Clean unboxed metadata / navigation context */}
          <div className="hidden md:flex items-center gap-3 text-sm text-slate-600 whitespace-nowrap">
            <span>{totalStudents} оқушы</span>
            <span aria-hidden="true">·</span>
            <span>3 топ</span>
            <span aria-hidden="true">·</span>
            <span>
              {settings.limitEnabled
                ? `Шектеу: әр топта ${settings.maxPerGroup}`
                : 'Шектеу өшірулі'}
            </span>
          </div>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleReset()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Қайта бастау</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Toolbar */}
      <div className="bg-white/80 border-b border-slate-200 px-4 sm:px-8 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Ойын түрі"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'cards'}
              onClick={() => setMode('cards')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'cards'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid2x2 className="w-4 h-4 shrink-0" />
              <span>Сиқырлы карталар</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'wheel'}
              onClick={() => setMode('wheel')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'wheel'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shuffle className="w-4 h-4 shrink-0" />
              <span>Ғажайып дөңгелек</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'choice'}
              onClick={() => setMode('choice')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'choice'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Hand className="w-4 h-4 shrink-0" />
              <span>Топты таңдау</span>
            </button>
          </div>

          {/* Utility Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={assignments.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
            >
              <Undo2 className="w-4 h-4 shrink-0" />
              <span>Артқа</span>
            </button>

            <button
              type="button"
              onClick={handleAutoAssignRemaining}
              disabled={isComplete}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4 shrink-0" />
              <span>Жылдам бөлу</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                }))
              }
              aria-label={settings.soundEnabled ? 'Дыбысты өшіру' : 'Дыбысты қосу'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span className="hidden sm:inline">Дыбыс</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Баптау</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Smartboard Stage */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-5 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Zone: Interactive Game Canvas */}
          <div className="lg:col-span-7 xl:col-span-8 rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm">
            {/* Turn & Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200">
              <div>
                <div className="text-xs text-slate-500">
                  {mode === 'cards' && 'Тақтадан кез келген жабық картаны түртіңіз'}
                  {mode === 'wheel' && 'Дөңгелекті айналдырып, өз тобыңызды анықтаңыз'}
                  {mode === 'choice' && 'Қалаған тобыңызды таңдап, орын алыңыз'}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                  {isComplete
                    ? 'Барлық оқушылар топқа бөлінді!'
                    : `Кезек: №${currentStudentNumber} оқушы`}
                </h2>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <div className="text-xs text-slate-500">Бөлінді</div>
                  <div className="font-mono-num text-xl font-bold text-slate-900">
                    {assignments.length} / {totalStudents}
                  </div>
                </div>
                {!isComplete && (
                  <div className="pl-4 border-l border-slate-200">
                    <div className="text-xs text-slate-500">Қалды</div>
                    <div className="font-mono-num text-xl font-bold text-sky-600">
                      {totalStudents - assignments.length}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Live Action / Restriction Feedback Banner */}
            {banner && (
              <div
                role="status"
                className={`mb-5 rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm font-medium ${
                  banner.type === 'warning'
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : banner.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-sky-50 border-sky-200 text-sky-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {banner.type === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        banner.type === 'success' ? 'text-emerald-600' : 'text-sky-600'
                      }`}
                    />
                  )}
                  <span>{banner.message}</span>
                </div>

                {isComplete && (
                  <button
                    type="button"
                    onClick={() => handleReset()}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Қайта ойнау
                  </button>
                )}
              </div>
            )}

            {/* Active Game Board */}
            {mode === 'cards' && (
              <MysteryCardsBoard
                cards={cards}
                teams={teams}
                teamCounts={teamCounts}
                limitEnabled={settings.limitEnabled}
                maxPerGroup={settings.maxPerGroup}
                isComplete={isComplete}
                onCardClick={handleCardClick}
              />
            )}

            {mode === 'wheel' && (
              <SpinWheelBoard
                teams={teams}
                teamCounts={teamCounts}
                limitEnabled={settings.limitEnabled}
                maxPerGroup={settings.maxPerGroup}
                currentStudentNumber={currentStudentNumber}
                totalStudents={totalStudents}
                isComplete={isComplete}
                soundEnabled={settings.soundEnabled}
                onAssignTeam={(teamId) => assignStudent(teamId)}
              />
            )}

            {mode === 'choice' && (
              <DirectChoiceBoard
                teams={teams}
                teamCounts={teamCounts}
                limitEnabled={settings.limitEnabled}
                maxPerGroup={settings.maxPerGroup}
                currentStudentNumber={currentStudentNumber}
                isComplete={isComplete}
                onSelectTeam={(teamId) => assignStudent(teamId)}
                onAttemptLockedTeam={handleAttemptLockedTeam}
              />
            )}
          </div>

          {/* Right Zone: Live 3 Group Rosters */}
          <aside className="lg:col-span-5 xl:col-span-4 space-y-3.5">
            <div className="flex items-baseline justify-between px-1">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Топтар құрамы
              </h2>
              <div className="text-xs text-slate-500">
                <span>3 топ</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>
                  {settings.limitEnabled
                    ? `Макс. ${settings.maxPerGroup} оқушы`
                    : 'Шектеу жоқ'}
                </span>
              </div>
            </div>

            <GroupRosters
              teams={teams}
              assignments={assignments}
              limitEnabled={settings.limitEnabled}
              maxPerGroup={settings.maxPerGroup}
              lastAssignedStudent={lastAssignedStudent}
            />
          </aside>
        </div>
      </main>

      <SettingsModal
        key={isSettingsOpen ? 'open' : 'closed'}
        isOpen={isSettingsOpen}
        teams={teams}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
}
