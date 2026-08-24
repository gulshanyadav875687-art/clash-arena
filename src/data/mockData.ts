import { CustomMatch, GameClip, LiveChatMessage, NotificationItem, RankingPlayer, UserProfile } from '../types';

/**
 * PRODUCTION DATA STORE
 * Zero fake/mock/sample data. All actual player, match, clip, ranking,
 * and notification data is dynamically fetched from real Firebase Firestore collections.
 */

export const INITIAL_USERS: UserProfile[] = [];

export const INITIAL_MATCHES: CustomMatch[] = [];

export const INITIAL_CHAT_MESSAGES: LiveChatMessage[] = [];

export const INITIAL_CLIPS: GameClip[] = [];

export const INITIAL_RANKINGS: RankingPlayer[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
