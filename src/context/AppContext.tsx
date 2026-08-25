import React, { createContext, useContext, useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ClashArenaStorageService } from '../services/firebaseService';
import { subscribeToFirebaseAuth } from '../services/firebaseConfig';
import {
  CustomMatch,
  DisputeReason,
  GameClip,
  LiveChatMessage,
  MatchDispute,
  MatchMode,
  MatchStatus,
  NotificationItem,
  RankingPlayer,
  UserProfile,
} from '../types';

export type ActiveTab = 'home' | 'battles' | 'rankings' | 'clips' | 'profile' | 'admin';
export type ModalType =
  | 'MATCH_DETAILS'
  | 'MODE_SELECT'
  | 'MATCH_RESULT'
  | 'RESULT_VERIFICATION'
  | 'LIVE_SPECTATOR'
  | 'SPECTATE_MATCH'
  | 'UPLOAD_CLIP'
  | 'EDIT_PROFILE'
  | 'CREATE_MATCH'
  | 'DISPUTE_MATCH'
  | 'RULES'
  | 'NOTIFICATIONS'
  | 'AUTH'
  | 'SETUP_GUIDE'
  | null;

export interface NavHistoryState {
  tab: ActiveTab;
  modal: ModalType;
  selectedMatchId?: string | null;
  adminTab?: string;
  viewingPlayerId?: string | null;
}

interface AppContextType {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  matches: CustomMatch[];
  clips: GameClip[];
  notifications: NotificationItem[];
  rankings: RankingPlayer[];
  disputes: MatchDispute[];
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedMode: MatchMode | 'ALL';
  setSelectedMode: (mode: MatchMode | 'ALL') => void;
  selectedMatch: CustomMatch | null;
  setSelectedMatch: (match: CustomMatch | null) => void;
  activeModal: ModalType;
  setActiveModal: (modal: ModalType) => void;
  isSplashActive: boolean;
  setIsSplashActive: (active: boolean) => void;
  isOnboardingActive: boolean;
  setIsOnboardingActive: (active: boolean) => void;
  isMobileFrame: boolean;
  setIsMobileFrame: (isMobile: boolean) => void;
  toastMessage: { text: string; type: 'success' | 'error' | 'info' } | null;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;

  // Navigation System
  navHistory: NavHistoryState[];
  goBack: (isPopState?: boolean) => void;
  canGoBack: boolean;
  viewingPlayer: UserProfile | null;
  setViewingPlayer: (player: UserProfile | null) => void;
  openPlayerProfile: (userIdOrProfile: string | UserProfile) => void;
  closePlayerProfile: () => void;
  activeAdminTab: string;
  setActiveAdminTab: (tab: string) => void;

  // Authentication & Session
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; isNewUser: boolean; user?: UserProfile; message?: string; firebaseUid?: string }>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<{ success: boolean; isNewUser: boolean; user?: UserProfile; message?: string; firebaseUid?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  completePlayerProfile: (data: { email?: string; username: string; freeFireUid: string; avatarUrl?: string; bio?: string; firebaseUid?: string; phoneNumber?: string }) => Promise<{ success: boolean; message?: string; user?: UserProfile }>;
  loginAdmin: (identifier: string, passkey: string) => { success: boolean; message?: string; user?: UserProfile };
  logout: () => Promise<void>;

  // Actions
  joinMatch: (matchId: string) => boolean;
  leaveMatch: (matchId: string) => boolean;
  openMatchDetails: (match: CustomMatch) => void;
  openSpectator: (match: CustomMatch) => void;
  openResultModal: (match: CustomMatch) => void;
  submitResult: (matchId: string, winnerTeamIndex: 0 | 1, screenshotUrl?: string, notes?: string) => boolean;
  fileDispute: (matchId: string, reason: DisputeReason, description: string, evidenceUrl?: string) => boolean;
  uploadClip: (caption: string, mode: MatchMode, thumbnailUrl?: string) => boolean;
  addClip: (clipData: Partial<GameClip> | { title: string; uploaderId: string; uploaderName: string; uploaderAvatar: string; thumbnailUrl: string; videoUrl: string; viewsCount: number; likesCount: number; tags: string[] }) => boolean;
  likeClip: (clipId: string) => void;
  addClipComment: (clipId: string, text: string) => void;
  getLiveChat: (matchId: string) => LiveChatMessage[];
  sendLiveChatMessage: (matchId: string, message: string) => void;
  switchUser: (userId: string) => void;
  registerUser: (
    dataOrUsername: { username: string; freeFireUid: string; avatarUrl?: string; bio?: string; role?: 'PLAYER' | 'ADMIN'; city?: string; state?: string } | string,
    freeFireUid?: string,
    role?: 'PLAYER' | 'ADMIN'
  ) => boolean;
  updateProfile: (updates: Partial<UserProfile>) => boolean;
  resetDemoData: () => void;

  // Admin Operations
  adminCreateMatch: (data: {
    title: string;
    mode: MatchMode;
    dateStr: string;
    timeStr: string;
    scheduledTimestamp: number;
    rules: string[];
    adminInstructions?: string;
    maxPlayers?: number;
    status?: MatchStatus;
    registrationOpenAt?: string;
    registrationCloseAt?: string;
    isFeatured?: boolean;
    customRoomId?: string;
    customRoomPassword?: string;
    streamUrl?: string;
  }) => boolean;
  adminEditMatch: (matchId: string, updates: Partial<CustomMatch>) => boolean;
  adminSetRoomCredentials: (matchId: string, roomId: string, roomPassword?: string) => boolean;
  adminCancelMatch: (matchId: string, reason?: string) => boolean;
  adminDeleteMatch: (matchId: string) => boolean;
  adminUpdateMatchStatus: (matchId: string, newStatus: MatchStatus, extra?: { customRoomId?: string; customRoomPassword?: string; streamUrl?: string }) => boolean;
  adminVerifyResult: (matchId: string, winnerTeamIndex: 0 | 1) => boolean;
  adminResolveDispute: (disputeId: string, action: 'UPHOLD' | 'REJECT', decisionNotes: string, correctedWinnerTeam?: 0 | 1) => boolean;
  adminModerateClip: (clipId: string, action: 'APPROVE' | 'REJECT' | 'FEATURE' | 'DELETE') => boolean;
  adminModerateUser: (targetUserId: string, action: 'WARN' | 'SUSPEND' | 'BAN' | 'UNBAN', notes?: string) => boolean;
  adminRemovePlayer: (matchId: string, targetUserId: string) => boolean;
  adminBroadcastNotification: (title: string, message: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const service = ClashArenaStorageService.getInstance();

  const [currentUser, setCurrentUser] = useState<UserProfile>(service.getCurrentUser());
  const [allUsers, setAllUsers] = useState<UserProfile[]>(service.getAllUsers());
  const [matches, setMatches] = useState<CustomMatch[]>(service.getMatches());
  const [clips, setClips] = useState<GameClip[]>(service.getClips());
  const [notifications, setNotifications] = useState<NotificationItem[]>(service.getNotifications(currentUser.id));
  const [rankings, setRankings] = useState<RankingPlayer[]>(service.getRankings('1V1'));
  const [disputes, setDisputes] = useState<MatchDispute[]>(service.getDisputes());

  const [activeTab, setActiveTabState] = useState<ActiveTab>('home');
  const [selectedMode, setSelectedMode] = useState<MatchMode | 'ALL'>('ALL');
  const [selectedMatch, setSelectedMatch] = useState<CustomMatch | null>(null);
  const [activeModal, setActiveModalState] = useState<ModalType>(null);
  const [activeAdminTab, setActiveAdminTab] = useState<string>('DASHBOARD');
  const [viewingPlayer, setViewingPlayer] = useState<UserProfile | null>(null);
  const [navHistory, setNavHistory] = useState<NavHistoryState[]>([
    { tab: 'home', modal: null }
  ]);
  const [isSplashActive, setIsSplashActive] = useState<boolean>(true);
  const [isOnboardingActive, setIsOnboardingActive] = useState<boolean>(false);
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(service.isAuthenticated());
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);

  // Navigation functions
  const setActiveTab = (newTab: ActiveTab) => {
    if (newTab === activeTab && !activeModal && !viewingPlayer) return;
    setNavHistory((prev) => [
      ...prev,
      {
        tab: activeTab,
        modal: activeModal,
        selectedMatchId: selectedMatch?.id,
        adminTab: activeAdminTab,
        viewingPlayerId: viewingPlayer?.id,
      },
    ].slice(-30));
    setActiveTabState(newTab);
    if (activeModal) setActiveModalState(null);
    if (viewingPlayer) setViewingPlayer(null);
    try {
      window.history.pushState({ tab: newTab, modal: null }, '');
    } catch (_) {}
  };

  const setActiveModal = (newModal: ModalType) => {
    if (newModal === activeModal) return;
    if (newModal !== null) {
      setNavHistory((prev) => [
        ...prev,
        {
          tab: activeTab,
          modal: activeModal,
          selectedMatchId: selectedMatch?.id,
          adminTab: activeAdminTab,
          viewingPlayerId: viewingPlayer?.id,
        },
      ].slice(-30));
      try {
        window.history.pushState({ tab: activeTab, modal: newModal }, '');
      } catch (_) {}
    }
    setActiveModalState(newModal);
  };

  const openPlayerProfile = (userIdOrProfile: string | UserProfile) => {
    let profile: UserProfile | undefined;
    if (typeof userIdOrProfile === 'string') {
      profile = allUsers.find((u) => u.id === userIdOrProfile || u.userId === userIdOrProfile);
      if (!profile) {
        const foundRank = rankings.find((r) => r.userId === userIdOrProfile);
        if (foundRank) {
          profile = {
            id: foundRank.userId,
            username: foundRank.username,
            freeFireUid: foundRank.freeFireUid,
            avatarUrl: foundRank.avatarUrl,
            bio: 'Clash Arena Free Fire Elite Warrior',
            role: 'PLAYER',
            rating: foundRank.rating,
            totalMatches: foundRank.matchesPlayed,
            wins: foundRank.wins,
            losses: Math.max(0, foundRank.matchesPlayed - foundRank.wins),
            winRate: foundRank.winRate,
            winStreak: foundRank.winStreak || 1,
            badges: [],
            createdAt: new Date().toISOString(),
            modeStats: {
              '1V1': { rating: foundRank.rating, matches: foundRank.matchesPlayed, wins: foundRank.wins, losses: 0, winRate: foundRank.winRate, bestStreak: 1 },
              '2V2': { rating: 1500, matches: 0, wins: 0, losses: 0, winRate: 0, bestStreak: 0 },
              '3V3': { rating: 1500, matches: 0, wins: 0, losses: 0, winRate: 0, bestStreak: 0 },
              '4V4': { rating: 1500, matches: 0, wins: 0, losses: 0, winRate: 0, bestStreak: 0 },
            },
            followersCount: 0,
            followingCount: 0,
          };
        }
      }
      if (!profile) {
        for (const m of matches) {
          const found = m.joinedPlayers.find((p) => p.userId === userIdOrProfile);
          if (found) {
            profile = {
              id: found.userId,
              username: found.username,
              freeFireUid: found.freeFireUid,
              avatarUrl: found.avatarUrl,
              bio: 'Clash Arena Free Fire Fighter',
              role: 'PLAYER',
              rating: 1500,
              totalMatches: 1,
              wins: 1,
              losses: 0,
              winRate: 100,
              winStreak: 1,
              badges: [],
              createdAt: new Date().toISOString(),
              modeStats: {
                '1V1': { rating: 1500, matches: 1, wins: 1, losses: 0, winRate: 100, bestStreak: 1 },
                '2V2': { rating: 1500, matches: 0, wins: 0, losses: 0, winRate: 0, bestStreak: 0 },
                '3V3': { rating: 1500, matches: 0, wins: 0, losses: 0, winRate: 0, bestStreak: 0 },
                '4V4': { rating: 1500, matches: 0, wins: 0, losses: 0, winRate: 0, bestStreak: 0 },
              },
              followersCount: 0,
              followingCount: 0,
            };
            break;
          }
        }
      }
    } else {
      profile = userIdOrProfile;
    }

    if (!profile) {
      showToast('Player profile not found in current records', 'info');
      return;
    }

    setNavHistory((prev) => [
      ...prev,
      {
        tab: activeTab,
        modal: activeModal,
        selectedMatchId: selectedMatch?.id,
        adminTab: activeAdminTab,
        viewingPlayerId: viewingPlayer?.id,
      },
    ].slice(-30));
    setViewingPlayer(profile);
    try {
      window.history.pushState({ tab: activeTab, modal: activeModal, viewingPlayerId: profile.id }, '');
    } catch (_) {}
  };

  const closePlayerProfile = () => {
    setViewingPlayer(null);
  };

  const goBack = (_isPopState = false) => {
    // Priority 1: If viewing another player profile overlay
    if (viewingPlayer) {
      setViewingPlayer(null);
      return;
    }

    // Priority 2: If a modal is open, close it (or return to previous modal)
    if (activeModal !== null) {
      setActiveModalState(null);
      return;
    }

    // Priority 3: If in Admin screen on a sub-tab (CREATE, MATCHES, PLAYERS, etc.), return to DASHBOARD overview
    if (activeTab === 'admin' && activeAdminTab !== 'DASHBOARD') {
      setActiveAdminTab('DASHBOARD');
      return;
    }

    // Priority 4: Pop previous navigation state from stack
    if (navHistory.length > 0) {
      const historyCopy = [...navHistory];
      const prevEntry = historyCopy.pop();
      setNavHistory(historyCopy);

      if (prevEntry) {
        if (prevEntry.tab && prevEntry.tab !== activeTab) {
          setActiveTabState(prevEntry.tab);
        }
        if (prevEntry.modal !== undefined) {
          setActiveModalState(prevEntry.modal);
        }
        if (prevEntry.selectedMatchId) {
          const match = service.getMatchById(prevEntry.selectedMatchId);
          if (match) setSelectedMatch(match);
        }
        if (prevEntry.adminTab && prevEntry.adminTab !== activeAdminTab) {
          setActiveAdminTab(prevEntry.adminTab);
        }
        if (prevEntry.viewingPlayerId) {
          const u = allUsers.find((user) => user.id === prevEntry.viewingPlayerId);
          if (u) setViewingPlayer(u);
        }
        return;
      }
    }

    // Fallback: If not on home tab, return cleanly to home
    if (activeTab !== 'home') {
      setActiveTabState('home');
    }
  };

  const canGoBack =
    activeModal !== null ||
    viewingPlayer !== null ||
    (activeTab === 'admin' && activeAdminTab !== 'DASHBOARD') ||
    activeTab !== 'home' ||
    navHistory.length > 0;

  // Listen to browser / device / Android hardware back navigation
  useEffect(() => {
    const handlePopState = () => {
      goBack(true);
    };
    window.addEventListener('popstate', handlePopState);

    // Capacitor native Android hardware back button handler
    let backButtonListener: any = null;
    try {
      CapApp.addListener('backButton', ({ canGoBack: capCanGoBack }) => {
        if (activeModal !== null || viewingPlayer !== null || (activeTab === 'admin' && activeAdminTab !== 'DASHBOARD') || activeTab !== 'home' || navHistory.length > 0) {
          goBack();
        } else if (!capCanGoBack) {
          CapApp.exitApp();
        }
      }).then((handle) => {
        backButtonListener = handle;
      });

      // Configure status bar for gaming dark UI
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#000000' }).catch(() => {});
    } catch (_) {}

    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (backButtonListener && typeof backButtonListener.remove === 'function') {
        backButtonListener.remove();
      }
    };
  }, [activeTab, activeModal, viewingPlayer, activeAdminTab, navHistory]);

  // Sync with service
  const refreshState = () => {
    const user = service.getCurrentUser();
    setCurrentUser(user);
    setIsAuthenticated(service.isAuthenticated());
    setAllUsers(service.getAllUsers());
    setMatches(service.getMatches());
    setClips(service.getClips());
    setNotifications(service.getNotifications(user.id));
    setRankings(service.getRankings(selectedMode === 'ALL' ? '1V1' : selectedMode));
    setDisputes(service.getDisputes());

    // Sync selected match if open
    if (selectedMatch) {
      const updated = service.getMatchById(selectedMatch.id);
      if (updated) setSelectedMatch(updated);
    }
  };

  // Listen to Firebase Auth state on startup and page refresh
  useEffect(() => {
    let active = true;

    const unsubscribeAuth = subscribeToFirebaseAuth(async (fbUser) => {
      try {
        await service.syncFirebaseUser(fbUser);
      } catch (err) {
        console.warn('Notice syncing Firebase auth session:', err);
      } finally {
        if (active) {
          refreshState();
          setIsAuthLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribeAuth();
    };
  }, []);

  const registerWithEmail = async (fullName: string, email: string, password: string) => {
    const res = await service.registerWithEmail(fullName, email, password);
    showToast(res.message || (res.success ? 'Account Registered!' : 'Registration failed'), res.success ? 'success' : 'error');
    if (res.success) {
      refreshState();
    }
    return res;
  };

  const loginWithEmail = async (email: string, password: string) => {
    const res = await service.loginWithEmail(email, password);
    showToast(res.message || (res.success ? 'Logged In Successfully' : 'Login failed'), res.success ? 'success' : 'error');
    if (res.success) {
      refreshState();
    }
    return res;
  };

  const sendPasswordReset = async (email: string) => {
    const res = await service.sendPasswordReset(email);
    showToast(res.message, res.success ? 'success' : 'error');
    return res;
  };

  const completePlayerProfile = async (data: { email?: string; username: string; freeFireUid: string; avatarUrl?: string; bio?: string; firebaseUid?: string; phoneNumber?: string }) => {
    const res = await service.completeNewPlayerProfile(data);
    showToast(res.message || (res.success ? 'Profile Created!' : 'Profile creation failed'), res.success ? 'success' : 'error');
    if (res.success) {
      refreshState();
      setActiveTab('home');
    }
    return res;
  };

  const loginAdmin = (identifier: string, passkey: string) => {
    const res = service.loginAdmin(identifier, passkey);
    showToast(res.message || (res.success ? 'Arbiter logged in!' : 'Admin access denied'), res.success ? 'success' : 'error');
    if (res.success) {
      refreshState();
      setActiveTab('admin');
    }
    return res;
  };

  const logout = async () => {
    await service.logout();
    setIsAuthenticated(false);
    showToast('Logged out of Clash Arena.', 'info');
    refreshState();
  };

  useEffect(() => {
    const unsubscribe = service.subscribe(() => {
      refreshState();
    });
    return () => unsubscribe();
  }, [selectedMatch, selectedMode]);

  const joinMatch = (matchId: string): boolean => {
    const res = service.joinMatch(matchId, currentUser.id);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const leaveMatch = (matchId: string): boolean => {
    const res = service.leaveMatch(matchId, currentUser.id);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const openMatchDetails = (match: CustomMatch) => {
    setSelectedMatch(match);
    setActiveModal('MATCH_DETAILS');
  };

  const openSpectator = (match: CustomMatch) => {
    setSelectedMatch(match);
    setActiveModal('LIVE_SPECTATOR');
  };

  const openResultModal = (match: CustomMatch) => {
    setSelectedMatch(match);
    setActiveModal('MATCH_RESULT');
  };

  const submitResult = (matchId: string, winnerTeamIndex: 0 | 1, screenshotUrl?: string, notes?: string): boolean => {
    const res = service.submitMatchResult(currentUser.id, matchId, winnerTeamIndex, screenshotUrl, notes);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const fileDispute = (matchId: string, reason: DisputeReason, description: string, evidenceUrl?: string): boolean => {
    const res = service.fileDispute(currentUser.id, matchId, reason, description, evidenceUrl);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const uploadClip = (caption: string, mode: MatchMode, thumbnailUrl?: string): boolean => {
    const res = service.uploadClip(currentUser.id, caption, mode, thumbnailUrl);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const likeClip = (clipId: string) => {
    service.toggleLikeClip(clipId);
    refreshState();
  };

  const addClipComment = (clipId: string, text: string) => {
    service.addClipComment(clipId, currentUser.id, text);
    refreshState();
  };

  const getLiveChat = (matchId: string) => {
    return service.getLiveChat(matchId);
  };

  const sendLiveChatMessage = (matchId: string, message: string) => {
    service.sendLiveChatMessage(matchId, currentUser.id, message);
    refreshState();
  };

  const switchUser = (userId: string) => {
    service.setCurrentUser(userId);
    const user = service.getCurrentUser();
    showToast(`Switched account to ${user.username} (${user.role})`, 'info');
    refreshState();
  };

  const registerUser = (
    dataOrUsername: { username: string; freeFireUid: string; avatarUrl?: string; bio?: string; role?: 'PLAYER' | 'ADMIN'; city?: string; state?: string } | string,
    freeFireUid?: string,
    role?: 'PLAYER' | 'ADMIN'
  ): boolean => {
    let payload: any;
    if (typeof dataOrUsername === 'string') {
      payload = {
        username: dataOrUsername,
        freeFireUid: freeFireUid || '',
        avatarUrl: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
        bio: 'Ready for Free Fire custom battles 🔥',
        role: role || 'PLAYER',
      };
    } else {
      payload = {
        ...dataOrUsername,
        avatarUrl: dataOrUsername.avatarUrl || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
        bio: dataOrUsername.bio || 'Ready for Free Fire custom battles 🔥',
        role: dataOrUsername.role || role || 'PLAYER',
      };
    }
    const res = service.registerUser(payload);
    showToast(res.message || (res.success ? 'Warrior profile registered!' : 'Registration failed'), res.success ? 'success' : 'error');
    if (res.success) {
      refreshState();
      setActiveModal(null);
    }
    return res.success;
  };

  const updateProfile = (updates: Partial<UserProfile>): boolean => {
    const res = service.updateProfile(currentUser.id, updates);
    showToast(res.success ? 'Profile updated successfully' : (res.message || 'Update failed'), res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const resetDemoData = () => {
    service.resetToDefaultDemo();
    showToast('Reset demo state to initial Clash Arena matches & users.', 'info');
    refreshState();
  };

  // Admin operations
  const adminCreateMatch = (data: Parameters<ClashArenaStorageService['adminCreateMatch']>[1]): boolean => {
    const res = service.adminCreateMatch(currentUser.id, data);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminEditMatch = (matchId: string, updates: Partial<CustomMatch>): boolean => {
    const res = service.adminEditMatch(currentUser.id, matchId, updates);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminSetRoomCredentials = (matchId: string, roomId: string, roomPassword?: string): boolean => {
    const res = service.adminSetRoomCredentials(currentUser.id, matchId, roomId, roomPassword);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminCancelMatch = (matchId: string, reason?: string): boolean => {
    const res = service.adminCancelMatch(currentUser.id, matchId, reason);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminDeleteMatch = (matchId: string): boolean => {
    const res = service.adminDeleteMatch(currentUser.id, matchId);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminUpdateMatchStatus = (matchId: string, newStatus: MatchStatus, extra?: { customRoomId?: string; customRoomPassword?: string; streamUrl?: string }): boolean => {
    const res = service.adminUpdateMatchStatus(currentUser.id, matchId, newStatus, extra);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminVerifyResult = (matchId: string, winnerTeamIndex: 0 | 1): boolean => {
    const res = service.adminVerifyResult(currentUser.id, matchId, winnerTeamIndex);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminResolveDispute = (disputeId: string, action: 'UPHOLD' | 'REJECT', decisionNotes: string, correctedWinnerTeam?: 0 | 1): boolean => {
    const res = service.adminResolveDispute(currentUser.id, disputeId, action, decisionNotes, correctedWinnerTeam);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminModerateClip = (clipId: string, action: 'APPROVE' | 'REJECT' | 'FEATURE' | 'DELETE'): boolean => {
    const res = service.adminModerateClip(currentUser.id, clipId, action);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminModerateUser = (targetUserId: string, action: 'WARN' | 'SUSPEND' | 'BAN' | 'UNBAN', notes?: string): boolean => {
    const res = service.adminModerateUser(currentUser.id, targetUserId, action, notes);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminRemovePlayer = (matchId: string, targetUserId: string): boolean => {
    const res = service.adminRemovePlayer(currentUser.id, matchId, targetUserId);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  const adminBroadcastNotification = (title: string, message: string) => {
    service.broadcastNotification({
      title,
      message,
      type: 'GENERAL',
    });
    showToast('Push notification broadcast sent to all warriors!', 'success');
    refreshState();
  };

  const addClip = (clipData: Partial<GameClip> | { title: string; uploaderId: string; uploaderName: string; uploaderAvatar: string; thumbnailUrl: string; videoUrl: string; viewsCount: number; likesCount: number; tags: string[] }): boolean => {
    const caption = 'title' in clipData && clipData.title ? clipData.title : 'Free Fire Gameplay Highlight';
    const thumb = 'thumbnailUrl' in clipData ? clipData.thumbnailUrl : undefined;
    const res = service.uploadClip(currentUser.id, caption, '1V1', thumb);
    showToast(res.message, res.success ? 'success' : 'error');
    refreshState();
    return res.success;
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        matches,
        clips,
        notifications,
        rankings,
        disputes,
        activeTab,
        setActiveTab,
        selectedMode,
        setSelectedMode,
        selectedMatch,
        setSelectedMatch,
        activeModal,
        setActiveModal,
        navHistory,
        goBack,
        canGoBack,
        viewingPlayer,
        setViewingPlayer,
        openPlayerProfile,
        closePlayerProfile,
        activeAdminTab,
        setActiveAdminTab,
        isSplashActive,
        setIsSplashActive,
        isOnboardingActive,
        setIsOnboardingActive,
        isMobileFrame,
        setIsMobileFrame,
        toastMessage,
        toast: toastMessage ? { message: toastMessage.text, type: toastMessage.type } : null,
        showToast,
        isAuthenticated,
        isAuthLoading,
        loginWithEmail,
        registerWithEmail,
        sendPasswordReset,
        completePlayerProfile,
        loginAdmin,
        logout,
        joinMatch,
        leaveMatch,
        openMatchDetails,
        openSpectator,
        openResultModal,
        submitResult,
        fileDispute,
        uploadClip,
        addClip,
        likeClip,
        addClipComment,
        getLiveChat,
        sendLiveChatMessage,
        switchUser,
        registerUser,
        updateProfile,
        resetDemoData,
        adminCreateMatch,
        adminEditMatch,
        adminSetRoomCredentials,
        adminCancelMatch,
        adminDeleteMatch,
        adminUpdateMatchStatus,
        adminVerifyResult,
        adminResolveDispute,
        adminModerateClip,
        adminModerateUser,
        adminRemovePlayer,
        adminBroadcastNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
