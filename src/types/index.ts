export type MatchMode = '1V1' | '2V2' | '3V3' | '4V4';

export type MatchStatus =
  | 'DRAFT'
  | 'PUBLISHED'
  | 'REGISTRATION_OPEN'
  | 'FULL'
  | 'REGISTRATION_CLOSED'
  | 'READY'
  | 'LIVE'
  | 'COMPLETED'
  | 'CANCELLED';

export type ResultStatus = 'PENDING' | 'CONFIRMED' | 'DISPUTED' | 'VERIFIED';

export type DisputeReason =
  | 'WRONG_RESULT'
  | 'CHEATING_SUSPICION'
  | 'RULE_VIOLATION'
  | 'DISCONNECT'
  | 'ABUSIVE_BEHAVIOR'
  | 'OTHER';

export type UserRole = 'PLAYER' | 'ADMIN';

export interface ModeStats {
  matches: number;
  wins: number;
  losses: number;
  winRate: number;
  rating: number;
  bestStreak: number;
}

export interface UserProfile {
  id: string;
  uid?: string;
  userId?: string;
  name?: string;
  phoneNumber?: string;
  email?: string;
  username: string;
  freeFireUid: string;
  freeFireUID?: string;
  avatarUrl: string;
  profilePhoto?: string;
  bio: string;
  city?: string;
  state?: string;
  role: UserRole;
  rating: number;
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
  winStreak: number;
  badges: string[];
  modeStats: Record<MatchMode, ModeStats>;
  followersCount: number;
  followingCount: number;
  createdAt: string;
  isBanned?: boolean;
  isSuspended?: boolean;
  adminNotes?: string;
}

export interface MatchPlayer {
  userId: string;
  username: string;
  freeFireUid: string;
  avatarUrl: string;
  rating: number;
  teamIndex: 0 | 1; // 0 for Team A / Player 1, 1 for Team B / Player 2
  joinedAt: string;
}

export interface MatchResultSubmission {
  submittedBy: string;
  winnerTeamIndex: 0 | 1;
  screenshotUrl?: string;
  notes?: string;
  submittedAt: string;
  isConfirmedByOpponent?: boolean;
}

export interface MatchDispute {
  id: string;
  matchId: string;
  reportedBy: string;
  reportedByUsername: string;
  reason: DisputeReason;
  description: string;
  evidenceUrl?: string;
  status: 'PENDING' | 'RESOLVED' | 'REJECTED';
  adminDecision?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface CustomMatch {
  id: string;
  title: string;
  mode: MatchMode;
  dateStr: string; // e.g. "Today" or "2026-08-21"
  timeStr: string; // e.g. "8:30 PM"
  scheduledTimestamp: number;
  maxPlayers: number; // 2, 4, 6, 8
  maxTeams: number; // 2
  joinedPlayers: MatchPlayer[];
  status: MatchStatus;
  isFree: boolean; // Always true in Clash Arena free tier
  isFeatured?: boolean;
  rules: string[];
  adminInstructions?: string;
  customRoomId?: string;
  customRoomPassword?: string;
  streamUrl?: string;
  watchingCount: number;
  likesCount: number;
  resultStatus?: ResultStatus;
  result?: {
    winnerTeamIndex: 0 | 1;
    winnerPlayerNames: string[];
    loserPlayerNames: string[];
    ratingChangeWinner: number;
    ratingChangeLoser: number;
    submission?: MatchResultSubmission;
    verifiedAt?: string;
    verifiedBy?: string;
  };
  dispute?: MatchDispute;
  createdBy: string;
  createdAt: string;
  registrationOpenAt?: string;
  registrationCloseAt?: string;
}

export interface LiveChatMessage {
  id: string;
  matchId: string;
  userId: string;
  username: string;
  avatarUrl: string;
  message: string;
  timestamp: string;
  isHighlighted?: boolean;
}

export interface ClipComment {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  text: string;
  timestamp: string;
}

export interface GameClip {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  caption?: string;
  title: string;
  uploaderName?: string;
  uploaderAvatar?: string;
  videoUrl?: string;
  thumbnailUrl: string;
  duration?: string;
  tags: string[];
  mode: MatchMode;
  likesCount: number;
  viewsCount: number;
  commentsCount: number;
  comments: ClipComment[];
  isApproved: boolean;
  isFeatured: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'MATCH_LIVE' | 'MATCH_JOINED' | 'MATCH_CANCELLED' | 'RESULT_VERIFIED' | 'DISPUTE_UPDATE' | 'FOLLOW' | 'GENERAL';
  matchId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface RankingPlayer {
  rank: number;
  userId: string;
  username: string;
  avatarUrl: string;
  freeFireUid: string;
  rating: number;
  wins: number;
  losses: number;
  winRate: number;
  winStreak: number;
  mode: MatchMode;
  state: string;
  city: string;
}
