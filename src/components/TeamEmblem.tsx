import { useState } from 'react';
import { Crown, Shield, Star } from 'lucide-react';
import { TeamId } from '../types/game';

interface TeamEmblemProps {
  teamId: TeamId;
  teamName: string;
  src: string;
  sizeClass?: string;
}

export function TeamEmblem({
  teamId,
  teamName,
  src,
  sizeClass = 'w-12 h-12',
}: TeamEmblemProps) {
  const [hasError, setHasError] = useState(false);

  const fallbackConfig: Record<TeamId, { bg: string; iconColor: string; Icon: typeof Shield }> = {
    kyran: { bg: 'bg-sky-100', iconColor: 'text-sky-700', Icon: Shield },
    barys: { bg: 'bg-emerald-100', iconColor: 'text-emerald-700', Icon: Star },
    tulpar: { bg: 'bg-amber-100', iconColor: 'text-amber-700', Icon: Crown },
  };

  if (hasError) {
    const { bg, iconColor, Icon } = fallbackConfig[teamId];
    return (
      <div
        className={`${sizeClass} ${bg} rounded-xl flex items-center justify-center shrink-0 border border-slate-200`}
        aria-label={`${teamName} эмблемасы`}
      >
        <Icon className={`w-1/2 h-1/2 ${iconColor}`} />
      </div>
    );
  }

  return (
    <div className={`${sizeClass} rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center`}>
      <img
        src={src}
        alt={`${teamName} тобының эмблемасы`}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-contain p-0.5"
      />
    </div>
  );
}
