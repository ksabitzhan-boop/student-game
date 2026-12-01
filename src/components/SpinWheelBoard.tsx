import { useEffect, useRef, useState } from 'react';
import { Lock, RotateCw } from 'lucide-react';
import { TeamConfig, TeamId } from '../types/game';
import { playTickSound } from '../utils/sound';

interface SpinWheelBoardProps {
  teams: TeamConfig[];
  teamCounts: Record<TeamId, number>;
  limitEnabled: boolean;
  maxPerGroup: number;
  currentStudentNumber: number;
  totalStudents: number;
  isComplete: boolean;
  soundEnabled: boolean;
  onAssignTeam: (teamId: TeamId) => void;
}

export function SpinWheelBoard({
  teams,
  teamCounts,
  limitEnabled,
  maxPerGroup,
  currentStudentNumber,
  totalStudents,
  isComplete,
  soundEnabled,
  onAssignTeam,
}: SpinWheelBoardProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastSectorRef = useRef<number>(-1);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const availableTeams = teams.filter(
    (t) => !limitEnabled || teamCounts[t.id] < maxPerGroup
  );

  const handleSpin = () => {
    if (isSpinning || isComplete || availableTeams.length === 0) return;

    setIsSpinning(true);

    // Pick a fair random team strictly from available (non-locked) teams
    const chosenIndexInAvailable = Math.floor(Math.random() * availableTeams.length);
    const chosenTeam = availableTeams[chosenIndexInAvailable];
    const teamIndex = teams.findIndex((t) => t.id === chosenTeam.id);

    // Sector geometry: 3 sectors of 120deg each.
    // Sector i spans [i*120, (i+1)*120] clockwise from top (0 deg).
    // To land sector i at the top pointer (0 deg), wheel rotation mod 360 should be in [360 - (i+1)*120, 360 - i*120].
    const sectorSize = 360 / teams.length;
    const centerOfSector = teamIndex * sectorSize + sectorSize / 2;
    const jitter = (Math.random() - 0.5) * (sectorSize * 0.58);
    const targetMod = ((360 - centerOfSector + jitter) % 360 + 360) % 360;

    const currentRot = rotationRef.current;
    const currentMod = ((currentRot % 360) + 360) % 360;
    const deltaToTarget = ((targetMod - currentMod) + 360) % 360;
    const extraTurns = (4 + Math.floor(Math.random() * 2)) * 360;
    const finalRotation = currentRot + extraTurns + deltaToTarget;

    const startTime = performance.now();
    const duration = 2200;
    const startRot = currentRot;

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      const nextRot = startRot + (finalRotation - startRot) * eased;

      rotationRef.current = nextRot;
      setRotation(nextRot);

      const currentSectorTick = Math.floor(nextRot / 40);
      if (currentSectorTick !== lastSectorRef.current) {
        lastSectorRef.current = currentSectorTick;
        playTickSound(soundEnabled);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        onAssignTeam(chosenTeam.id);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  };

  // SVG Sector helpers
  const cx = 180;
  const cy = 180;
  const radius = 164;

  const polarToCartesian = (angleDeg: number, r: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const describeSector = (startAngle: number, endAngle: number) => {
    const start = polarToCartesian(endAngle, radius);
    const end = polarToCartesian(startAngle, radius);
    const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      'M', cx, cy,
      'L', start.x, start.y,
      'A', radius, radius, 0, largeArc, 0, end.x, end.y,
      'Z',
    ].join(' ');
  };

  return (
    <div className="flex flex-col items-center justify-center py-2 sm:py-4">
      {/* Wheel Container */}
      <div className="relative w-72 h-72 sm:w-88 sm:h-88 flex items-center justify-center select-none">
        {/* Top Pointer Needle */}
        <div
          aria-hidden="true"
          className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
        >
          <svg width="34" height="38" viewBox="0 0 34 38" className="drop-shadow-md">
            <path
              d="M17 36 L3 8 C1.5 4 4 0 8.5 0 L25.5 0 C30 0 32.5 4 31 8 Z"
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Rotating SVG Wheel */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || isComplete}
          aria-label="Дөңгелекті айналдыру"
          className={`relative w-full h-full rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-500 ${
            isSpinning || isComplete ? 'cursor-default' : 'cursor-pointer'
          }`}
        >
          <svg
            viewBox="0 0 360 360"
            className="w-full h-full drop-shadow-sm"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            {/* Outer Ring */}
            <circle cx={cx} cy={cy} r={radius + 6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />

            {teams.map((team, idx) => {
              const startAngle = idx * 120;
              const endAngle = (idx + 1) * 120;
              const midAngle = startAngle + 60;
              const isLocked = limitEnabled && teamCounts[team.id] >= maxPerGroup;
              const labelPos = polarToCartesian(midAngle, 102);

              return (
                <g key={team.id}>
                  <path
                    d={describeSector(startAngle, endAngle)}
                    fill={isLocked ? '#E2E8F0' : team.accentHex}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <g
                    transform={`translate(${labelPos.x}, ${labelPos.y}) rotate(${midAngle})`}
                  >
                    <text
                      x="0"
                      y="-4"
                      textAnchor="middle"
                      fill={isLocked ? '#64748B' : '#FFFFFF'}
                      className="font-display font-bold"
                      fontSize="18"
                    >
                      {team.name}
                    </text>
                    <text
                      x="0"
                      y="18"
                      textAnchor="middle"
                      fill={isLocked ? '#64748B' : '#FFFFFF'}
                      fillOpacity={isLocked ? 1 : 0.9}
                      className="font-mono-num font-bold"
                      fontSize="13"
                    >
                      {isLocked
                        ? `ТОЛДЫ (${teamCounts[team.id]}/${maxPerGroup})`
                        : `${teamCounts[team.id]} / ${limitEnabled ? maxPerGroup : totalStudents}`}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Center Hub */}
            <circle cx={cx} cy={cy} r="36" fill="#0F172A" stroke="#FFFFFF" strokeWidth="4" />
            <text
              x={cx}
              y={cy + 5}
              textAnchor="middle"
              fill="#FFFFFF"
              className="font-mono-num font-bold"
              fontSize="15"
            >
              {isComplete ? '15/15' : `№${currentStudentNumber}`}
            </text>
          </svg>
        </button>
      </div>

      {/* Primary Spin Action Button */}
      <div className="mt-5 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || isComplete}
          className={`inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-display text-lg font-bold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 ${
            isComplete
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
              : isSpinning
                ? 'bg-slate-800 text-slate-200 cursor-wait'
                : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95 shadow-sm cursor-pointer'
          }`}
        >
          <RotateCw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>
            {isComplete
              ? 'Барлық 15 оқушы бөлінді'
              : isSpinning
                ? 'Айналуда...'
                : `${currentStudentNumber}-оқушы: Айналдыру`}
          </span>
        </button>

        {limitEnabled && (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 mt-1">
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>
              Шектеу белсенді: {maxPerGroup} оқушы толған топтар дөңгелектен автоматты түрде бұғатталады
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
