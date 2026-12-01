export type TeamId = 'kyran' | 'barys' | 'tulpar';

export type GameMode = 'cards' | 'wheel' | 'choice';

export interface TeamConfig {
  id: TeamId;
  name: string;
  emblemPath: string;
  accentHex: string;
  bgSoftClass: string;
  borderClass: string;
  textClass: string;
  badgeBgClass: string;
  buttonBgClass: string;
}

export interface StudentAssignment {
  studentNumber: number;
  teamId: TeamId;
  cardId?: number;
}

export interface MysteryCard {
  id: number;
  assignedTeamId: TeamId;
  revealedByStudent: number | null;
}

export interface GameSettings {
  limitEnabled: boolean;
  maxPerGroup: number;
  totalStudents: number;
  soundEnabled: boolean;
}
