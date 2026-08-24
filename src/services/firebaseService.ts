import {
  CustomMatch,
  DisputeReason,
  GameClip,
  LiveChatMessage,
  MatchDispute,
  MatchMode,
  MatchPlayer,
  MatchResultSubmission,
  MatchStatus,
  NotificationItem,
  RankingPlayer,
  UserProfile,
} from '../types';
import {
  firebaseRegisterWithEmailPassword,
  firebaseLoginWithEmailPassword,
  firebaseSendPasswordReset,
  saveFirestorePlayerProfile,
  fetchFirestoreUserProfile,
  getOrCreateFirestoreUserProfile,
  firebaseLogout,
  isFirebaseConfigured,
  fetchRealFirestorePlayers,
  fetchRealFirestoreMatches,
  saveFirestoreMatch,
  deleteFirestoreMatchDoc,
} from './firebaseConfig';
import { User as FirebaseUser } from 'firebase/auth';

const STORAGE_KEYS = {
  USERS: 'clash_arena_users_prod_v3',
  MATCHES: 'clash_arena_matches_prod_v3',
  CLIPS: 'clash_arena_clips_prod_v3',
  NOTIFICATIONS: 'clash_arena_notifications_prod_v3',
  RANKINGS: 'clash_arena_rankings_prod_v3',
  CHAT: 'clash_arena_chat_prod_v3',
  CURRENT_USER_ID: 'clash_arena_current_user_id_prod_v3',
  DISPUTES: 'clash_arena_disputes_prod_v3',
  IS_AUTHENTICATED: 'clash_arena_is_authenticated_prod_v3',
};

export const DEFAULT_GUEST_USER: UserProfile = {
  id: 'guest_player',
  uid: 'guest_player',
  userId: 'guest_player',
  username: 'GUEST WARRIOR',
  name: 'Guest Warrior',
  freeFireUid: '',
  freeFireUID: '',
  avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=clash_arena_guest',
  profilePhoto: 'https://api.dicebear.com/7.x/bottts/svg?seed=clash_arena_guest',
  bio: 'Join Free Fire competitive custom rooms and battle for leaderboard glory.',
  role: 'PLAYER',
  rating: 1500,
  totalMatches: 0,
  wins: 0,
  losses: 0,
  winRate: 0,
  winStreak: 0,
  badges: ['Challenger'],
  followersCount: 0,
  followingCount: 0,
  createdAt: new Date().toISOString(),
  modeStats: {
    '1V1': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
    '2V2': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
    '3V3': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
    '4V4': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
  },
};

// Safe JSON parser
function safeLoad<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item);
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Storage save error:', err);
  }
}

export class ClashArenaStorageService {
  private static instance: ClashArenaStorageService;

  private users: UserProfile[] = [];
  private matches: CustomMatch[] = [];
  private clips: GameClip[] = [];
  private notifications: NotificationItem[] = [];
  private rankings: RankingPlayer[] = [];
  private chatMessages: LiveChatMessage[] = [];
  private disputes: MatchDispute[] = [];
  private currentUserId: string = '';
  private isAuthenticatedUser: boolean = false;

  private listeners: (() => void)[] = [];

  private constructor() {
    this.init();
  }

  public static getInstance(): ClashArenaStorageService {
    if (!ClashArenaStorageService.instance) {
      ClashArenaStorageService.instance = new ClashArenaStorageService();
    }
    return ClashArenaStorageService.instance;
  }

  private init() {
    this.users = safeLoad<UserProfile[]>(STORAGE_KEYS.USERS, []);
    this.matches = safeLoad<CustomMatch[]>(STORAGE_KEYS.MATCHES, []);
    this.clips = safeLoad<GameClip[]>(STORAGE_KEYS.CLIPS, []);
    this.notifications = safeLoad<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    this.rankings = safeLoad<RankingPlayer[]>(STORAGE_KEYS.RANKINGS, []);
    this.chatMessages = safeLoad<LiveChatMessage[]>(STORAGE_KEYS.CHAT, []);
    this.disputes = safeLoad<MatchDispute[]>(STORAGE_KEYS.DISPUTES, []);
    this.currentUserId = safeLoad<string>(STORAGE_KEYS.CURRENT_USER_ID, '');
    this.isAuthenticatedUser = safeLoad<boolean>(STORAGE_KEYS.IS_AUTHENTICATED, false);

    // Initial Firestore sync in background
    this.loadFirestoreData().catch(() => {});
  }

  public async loadFirestoreData(): Promise<void> {
    try {
      const [realPlayers, realMatches] = await Promise.all([
        fetchRealFirestorePlayers(),
        fetchRealFirestoreMatches(),
      ]);

      if (realPlayers.length > 0) {
        // Merge real players into this.users, preserving any active admin session
        const adminUsers = this.users.filter((u) => u.role === 'ADMIN');
        this.users = [...adminUsers, ...realPlayers];
        this.recalculateRankings();
      }

      if (realMatches.length > 0) {
        this.matches = realMatches;
      }

      this.persist();
      this.notify();
    } catch (err) {
      console.warn('Real Firestore sync in background:', err);
    }
  }

  public async syncFirebaseUser(firebaseUser: FirebaseUser | null): Promise<UserProfile | null> {
    if (!firebaseUser) {
      // Check if active session is an Admin session
      const currentUser = this.users.find((u) => u.id === this.currentUserId);
      if (currentUser && currentUser.role === 'ADMIN' && this.isAuthenticatedUser) {
        return currentUser;
      }
      this.isAuthenticatedUser = false;
      this.persist();
      return null;
    }

    // User is authenticated with Firebase!
    try {
      const profile = await getOrCreateFirestoreUserProfile(firebaseUser);
      // Strictly enforce player role
      if (profile.role !== 'ADMIN') {
        profile.role = 'PLAYER';
      }

      const existingIdx = this.users.findIndex(
        (u) => u.id === profile.id || (profile.email && u.email?.toLowerCase() === profile.email.toLowerCase())
      );
      if (existingIdx >= 0) {
        this.users[existingIdx] = { ...this.users[existingIdx], ...profile };
      } else {
        this.users.push(profile);
      }

      this.currentUserId = profile.id;
      this.isAuthenticatedUser = true;
      this.persist();
      return profile;
    } catch (err) {
      console.error('Error syncing Firebase user profile:', err);
      return null;
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  private persist() {
    safeSave(STORAGE_KEYS.USERS, this.users);
    safeSave(STORAGE_KEYS.MATCHES, this.matches);
    safeSave(STORAGE_KEYS.CLIPS, this.clips);
    safeSave(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    safeSave(STORAGE_KEYS.RANKINGS, this.rankings);
    safeSave(STORAGE_KEYS.CHAT, this.chatMessages);
    safeSave(STORAGE_KEYS.DISPUTES, this.disputes);
    safeSave(STORAGE_KEYS.CURRENT_USER_ID, this.currentUserId);
    safeSave(STORAGE_KEYS.IS_AUTHENTICATED, this.isAuthenticatedUser);
    this.notify();
  }

  // Auth & Profile
  public isAuthenticated(): boolean {
    return this.isAuthenticatedUser;
  }

  public setAuthenticated(auth: boolean): void {
    this.isAuthenticatedUser = auth;
    this.persist();
  }

  public getCurrentUser(): UserProfile {
    const user = this.users.find((u) => u.id === this.currentUserId);
    if (user) return user;
    return this.users.find((u) => u.role === 'PLAYER') || DEFAULT_GUEST_USER;
  }

  public setCurrentUser(userId: string): void {
    this.currentUserId = userId;
    this.isAuthenticatedUser = true;
    this.persist();
  }

  public getAllUsers(): UserProfile[] {
    return [...this.users];
  }

  public getPlayers(): UserProfile[] {
    return this.users.filter((u) => u.role === 'PLAYER' && !u.isBanned);
  }

  public searchPlayers(query: string): UserProfile[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.getPlayers();
    return this.users.filter(
      (u) =>
        u.role === 'PLAYER' &&
        !u.isBanned &&
        (u.username.toLowerCase().includes(q) ||
          u.freeFireUid.toLowerCase().includes(q) ||
          (u.email && u.email.toLowerCase().includes(q)))
    );
  }

  public findUserByFreeFireUid(uid: string): UserProfile | undefined {
    const clean = uid.trim().toLowerCase();
    return this.users.find((u) => u.role === 'PLAYER' && u.freeFireUid.toLowerCase() === clean);
  }

  public findPlayerById(idOrUid: string): UserProfile | undefined {
    const clean = idOrUid.trim().toLowerCase();
    return this.users.find(
      (u) =>
        u.role === 'PLAYER' &&
        (u.id.toLowerCase() === clean || u.freeFireUid.toLowerCase() === clean)
    );
  }

  public normalizePhoneNumber(phone: string): string {
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length === 10) {
      return `+91${digitsOnly}`;
    }
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      return `+${digitsOnly}`;
    }
    return phone.trim();
  }

  public findUserByEmail(email: string): UserProfile | undefined {
    const clean = email.trim().toLowerCase();
    return this.users.find((u) => u.email && u.email.toLowerCase() === clean);
  }

  public async registerWithEmail(
    fullName: string,
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    isNewUser: boolean;
    user?: UserProfile;
    firebaseUid?: string;
    message?: string;
  }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (!cleanName || cleanName.length < 2) {
      return { success: false, isNewUser: false, message: 'Please enter your full name or player name.' };
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, isNewUser: false, message: 'Please enter a valid email address.' };
    }

    if (!password || password.length < 6) {
      return { success: false, isNewUser: false, message: 'Password must be at least 6 characters.' };
    }

    if (isFirebaseConfigured) {
      const fbResult = await firebaseRegisterWithEmailPassword(cleanName, cleanEmail, password);
      if (!fbResult.success) {
        return {
          success: false,
          isNewUser: false,
          message: fbResult.message || 'Registration failed. Please check details.',
        };
      }

      const uid = fbResult.firebaseUser?.uid || `user_${Date.now()}`;
      const profile = fbResult.profile;

      if (profile) {
        // Enforce strictly PLAYER role
        profile.role = 'PLAYER';
        
        // Check if user already exists locally
        const existingIdx = this.users.findIndex(u => u.id === uid || u.email?.toLowerCase() === cleanEmail);
        if (existingIdx >= 0) {
          this.users[existingIdx] = { ...this.users[existingIdx], ...profile, role: 'PLAYER' };
        } else {
          this.users.push(profile);
        }

        this.currentUserId = uid;
        this.isAuthenticatedUser = true;
        this.persist();

        return {
          success: true,
          isNewUser: true,
          firebaseUid: uid,
          user: profile,
          message: 'Account registered successfully! Now complete your warrior identity.',
        };
      }
    }

    // Fallback / Offline registration if Firebase credentials are in setup state
    const existingUser = this.findUserByEmail(cleanEmail);
    if (existingUser) {
      return {
        success: false,
        isNewUser: false,
        message: 'Email already registered. Please login.',
      };
    }

    const userId = `user_${Date.now()}`;
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(userId)}`;
    const newProfile: UserProfile = {
      id: userId,
      uid: userId,
      userId: userId,
      name: cleanName,
      email: cleanEmail,
      username: cleanName.toUpperCase(),
      freeFireUid: '',
      freeFireUID: '',
      avatarUrl: avatar,
      profilePhoto: avatar,
      bio: 'Free Fire Challenger 🎯',
      role: 'PLAYER', // Strictly enforced! Normal users can never be ADMIN
      rating: 1500,
      totalMatches: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      winStreak: 0,
      badges: ['Challenger', 'Fair Play Warrior'],
      followersCount: 0,
      followingCount: 0,
      createdAt: new Date().toISOString(),
      modeStats: {
        '1V1': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        '2V2': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        '3V3': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        '4V4': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
      },
    };

    this.users.push(newProfile);
    this.currentUserId = userId;
    this.isAuthenticatedUser = true;
    this.persist();

    return {
      success: true,
      isNewUser: true,
      firebaseUid: userId,
      user: newProfile,
      message: 'Account registered successfully! Now complete your warrior identity.',
    };
  }

  public async loginWithEmail(
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    isNewUser: boolean;
    user?: UserProfile;
    firebaseUid?: string;
    message?: string;
  }> {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, isNewUser: false, message: 'Please enter a valid email address.' };
    }

    if (!password) {
      return { success: false, isNewUser: false, message: 'Please enter your password.' };
    }

    if (isFirebaseConfigured) {
      const fbResult = await firebaseLoginWithEmailPassword(cleanEmail, password);
      if (!fbResult.success) {
        return {
          success: false,
          isNewUser: false,
          message: fbResult.message || 'Login failed. Please check credentials.',
        };
      }

      const uid = fbResult.firebaseUser?.uid || `user_${Date.now()}`;
      let profile = fbResult.profile;

      if (!profile) {
        profile = this.findUserByEmail(cleanEmail) || this.users.find(u => u.id === uid);
      }

      const isNewUser = !profile || !profile.freeFireUid;

      if (profile) {
        // Enforce role protection
        if (profile.role !== 'ADMIN') {
          profile.role = 'PLAYER';
        }

        const existingIdx = this.users.findIndex(u => u.id === uid || u.email?.toLowerCase() === cleanEmail);
        if (existingIdx >= 0) {
          this.users[existingIdx] = { ...this.users[existingIdx], ...profile };
        } else {
          this.users.push(profile);
        }

        this.currentUserId = profile.id;
        this.isAuthenticatedUser = true;
        this.persist();

        return {
          success: true,
          isNewUser,
          firebaseUid: uid,
          user: profile,
          message: `Welcome back, ${profile.username}!`,
        };
      }

      return {
        success: true,
        isNewUser: true,
        firebaseUid: uid,
        message: 'Signed in! Please setup your Free Fire gaming identity.',
      };
    }

    // Fallback / Offline Login
    const foundUser = this.findUserByEmail(cleanEmail);
    if (!foundUser) {
      return {
        success: false,
        isNewUser: false,
        message: 'No account found with this email. Please register to create your warrior profile.',
      };
    }

    this.currentUserId = foundUser.id;
    this.isAuthenticatedUser = true;
    this.persist();

    return {
      success: true,
      isNewUser: !foundUser.freeFireUid,
      user: foundUser,
      message: `Welcome back, ${foundUser.username}!`,
    };
  }

  public async sendPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    if (isFirebaseConfigured) {
      return await firebaseSendPasswordReset(cleanEmail);
    }

    return {
      success: true,
      message: `Password reset link sent to ${cleanEmail}. Please check your inbox.`,
    };
  }

  public async completeNewPlayerProfile(data: {
    email?: string;
    username: string;
    freeFireUid: string;
    avatarUrl?: string;
    bio?: string;
    firebaseUid?: string;
    phoneNumber?: string;
  }): Promise<{ success: boolean; message?: string; user?: UserProfile }> {
    const usernameClean = data.username.trim().toUpperCase();

    if (!usernameClean || usernameClean.length < 3) {
      return { success: false, message: 'Username must be at least 3 characters.' };
    }

    // Free Fire UID validation (8 to 12 digits)
    const uidClean = data.freeFireUid.trim();
    if (!/^\d{8,12}$/.test(uidClean)) {
      return { success: false, message: 'Free Fire UID must be between 8 and 12 digits.' };
    }

    // Double check UID uniqueness across other users
    const existingUid = this.users.find(
      (u) => u.freeFireUid === uidClean && u.id !== (data.firebaseUid || this.currentUserId)
    );
    if (existingUid) {
      return { success: false, message: 'This Free Fire UID is already registered to another warrior.' };
    }

    const avatar =
      data.avatarUrl ||
      `https://api.dicebear.com/7.x/bottts/svg?seed=${usernameClean}`;

    const userId = data.firebaseUid || this.currentUserId || `user_${Date.now()}`;

    // Look for existing user profile or create new
    const existingUserIndex = this.users.findIndex((u) => u.id === userId || (data.email && u.email?.toLowerCase() === data.email.toLowerCase()));
    
    let updatedProfile: UserProfile;

    if (existingUserIndex >= 0) {
      const existingUser = this.users[existingUserIndex];
      updatedProfile = {
        ...existingUser,
        username: usernameClean,
        freeFireUid: uidClean,
        freeFireUID: uidClean,
        avatarUrl: avatar,
        profilePhoto: avatar,
        bio: data.bio?.trim() || existingUser.bio || 'Ready for Free Fire custom battle! 🎯',
        role: 'PLAYER', // Strictly enforced! Normal users cannot register as admin
      };
      if (data.email) updatedProfile.email = data.email.trim().toLowerCase();
      if (data.phoneNumber) updatedProfile.phoneNumber = data.phoneNumber;
      this.users[existingUserIndex] = updatedProfile;
    } else {
      updatedProfile = {
        id: userId,
        userId: userId,
        email: data.email?.trim().toLowerCase() || '',
        phoneNumber: data.phoneNumber || '',
        username: usernameClean,
        freeFireUid: uidClean,
        freeFireUID: uidClean,
        avatarUrl: avatar,
        profilePhoto: avatar,
        bio: data.bio?.trim() || 'Ready for Free Fire custom battle! 🎯',
        role: 'PLAYER', // Strictly enforced! Normal users cannot register as admin
        rating: 1500,
        totalMatches: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        winStreak: 0,
        badges: ['Challenger', 'Verified UID', 'Fair Play Warrior'],
        followersCount: 0,
        followingCount: 0,
        createdAt: new Date().toISOString(),
        modeStats: {
          '1V1': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
          '2V2': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
          '3V3': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
          '4V4': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        },
      };
      this.users.push(updatedProfile);
    }

    // Save to Firestore if available
    if (isFirebaseConfigured) {
      await saveFirestorePlayerProfile(userId, {
        email: updatedProfile.email,
        username: usernameClean,
        freeFireUid: uidClean,
        avatarUrl: avatar,
        bio: updatedProfile.bio,
      });
    }

    this.currentUserId = updatedProfile.id;
    this.isAuthenticatedUser = true;

    // Add or update ranking
    const existingRankIdx = this.rankings.findIndex(r => r.userId === updatedProfile.id);
    if (existingRankIdx >= 0) {
      this.rankings[existingRankIdx].username = updatedProfile.username;
      this.rankings[existingRankIdx].avatarUrl = updatedProfile.avatarUrl;
      this.rankings[existingRankIdx].freeFireUid = updatedProfile.freeFireUid;
    } else {
      this.rankings.push({
        rank: this.rankings.length + 1,
        userId: updatedProfile.id,
        username: updatedProfile.username,
        avatarUrl: updatedProfile.avatarUrl,
        freeFireUid: updatedProfile.freeFireUid,
        rating: 1500,
        wins: 0,
        losses: 0,
        winRate: 0,
        winStreak: 0,
        mode: '1V1',
        state: 'India',
        city: 'Arena',
      });
    }

    this.persist();
    return { success: true, user: updatedProfile, message: 'Warrior Profile created successfully!' };
  }


  public loginAdmin(identifier: string, passkey: string): { success: boolean; message?: string; user?: UserProfile } {
    const idClean = identifier.trim().toLowerCase();
    const passClean = passkey.trim();

    // Valid admin identifiers: admin@clasharena.gg, admin, gulshanyadav875687@gmail.com, or admin_clash
    const isAuthorizedId =
      idClean === 'admin@clasharena.gg' ||
      idClean === 'admin' ||
      idClean === 'admin_clash' ||
      idClean === 'gulshanyadav875687@gmail.com' ||
      idClean === '+919000000000';

    // Authorized passkey
    const isAuthorizedPass = passClean === 'CLASH_ADMIN_2026' || passClean === 'admin123' || passClean === 'admin';

    if (!isAuthorizedId || !isAuthorizedPass) {
      return { success: false, message: 'Invalid Arbiter credentials. Unauthorized access blocked.' };
    }

    const adminUser = this.users.find((u) => u.role === 'ADMIN') || {
      id: 'user_admin',
      userId: 'user_admin',
      phoneNumber: '+919000000000',
      username: 'ADMIN_CLASH',
      freeFireUid: '9999999999',
      freeFireUID: '9999999999',
      avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      profilePhoto: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      bio: 'Official Clash Arena Head Admin & Match Arbiter.',
      city: 'Bangalore',
      state: 'Karnataka',
      role: 'ADMIN',
      rating: 2000,
      totalMatches: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      winStreak: 0,
      badges: ['Head Arbiter', 'Verified Admin', 'Esports Official'],
      followersCount: 15000,
      followingCount: 0,
      createdAt: new Date().toISOString(),
      modeStats: {
        '1V1': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 2000, bestStreak: 0 },
        '2V2': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 2000, bestStreak: 0 },
        '3V3': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 2000, bestStreak: 0 },
        '4V4': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 2000, bestStreak: 0 },
      },
    };

    if (!this.users.find((u) => u.id === adminUser.id)) {
      this.users.push(adminUser);
    }

    this.currentUserId = adminUser.id;
    this.isAuthenticatedUser = true;
    this.persist();

    return { success: true, user: adminUser, message: 'Arbiter Command Center unlocked.' };
  }

  public async logout(): Promise<void> {
    await firebaseLogout();
    this.isAuthenticatedUser = false;
    this.persist();
  }

  public registerUser(profile: Omit<UserProfile, 'id' | 'createdAt' | 'rating' | 'totalMatches' | 'wins' | 'losses' | 'winRate' | 'winStreak' | 'badges' | 'modeStats' | 'followersCount' | 'followingCount'>): { success: boolean; message?: string; user?: UserProfile } {
    // Unique username validation
    const usernameClean = profile.username.trim().toUpperCase();
    if (!usernameClean) return { success: false, message: 'Username cannot be empty' };
    
    const existing = this.users.find((u) => u.username.toUpperCase() === usernameClean);
    if (existing) {
      return { success: false, message: 'Username is already taken by another warrior.' };
    }

    // UID format validation (Free Fire UIDs are typically 8-12 digits)
    if (!/^\d{8,12}$/.test(profile.freeFireUid.trim())) {
      return { success: false, message: 'Invalid Free Fire UID format. Must be 8 to 12 digits.' };
    }

    const newUser: UserProfile = {
      ...profile,
      id: `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      username: usernameClean,
      freeFireUid: profile.freeFireUid.trim(),
      role: 'PLAYER',
      rating: 1500, // Standard starting rating
      totalMatches: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      winStreak: 0,
      badges: ['Challenger', 'Verified UID'],
      followersCount: 0,
      followingCount: 0,
      createdAt: new Date().toISOString(),
      modeStats: {
        '1V1': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        '2V2': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        '3V3': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
        '4V4': { matches: 0, wins: 0, losses: 0, winRate: 0, rating: 1500, bestStreak: 0 },
      },
    };

    this.users.push(newUser);
    this.currentUserId = newUser.id;

    // Add to ranking
    this.rankings.push({
      rank: this.rankings.length + 1,
      userId: newUser.id,
      username: newUser.username,
      avatarUrl: newUser.avatarUrl,
      freeFireUid: newUser.freeFireUid,
      rating: 1500,
      wins: 0,
      losses: 0,
      winRate: 0,
      winStreak: 0,
      mode: '1V1',
      state: newUser.state || 'India',
      city: newUser.city || 'Arena',
    });

    this.persist();
    return { success: true, user: newUser };
  }

  public updateProfile(userId: string, updates: Partial<UserProfile>): { success: boolean; message?: string } {
    const idx = this.users.findIndex((u) => u.id === userId);
    if (idx === -1) return { success: false, message: 'User not found' };

    const currentUser = this.users[idx];

    // Security check: Players cannot promote themselves to admin
    if (updates.role && updates.role === 'ADMIN' && currentUser.role !== 'ADMIN') {
      return { success: false, message: 'Unauthorized role modification.' };
    }

    // UID immutability rule: Free Fire UID is locked/non-editable after initial verification
    const safeUpdates = { ...updates };
    if (currentUser.freeFireUid && currentUser.role !== 'ADMIN') {
      delete safeUpdates.freeFireUid; // Retain verified Free Fire UID
    }

    const updatedUser: UserProfile = { ...currentUser, ...safeUpdates };
    this.users[idx] = updatedUser;

    const newAvatar = updatedUser.avatarUrl;
    const newUsername = updatedUser.username;

    // Propagate avatarUrl and username everywhere across the application state
    if (updates.avatarUrl || updates.username) {
      // 1. Update in all matches joinedPlayers
      this.matches.forEach((m) => {
        m.joinedPlayers.forEach((p) => {
          if (p.userId === userId) {
            if (newAvatar) p.avatarUrl = newAvatar;
            if (newUsername) p.username = newUsername;
          }
        });
      });

      // 2. Update in all clips and comments
      this.clips.forEach((c) => {
        if (c.authorId === userId) {
          if (newAvatar) {
            c.authorAvatar = newAvatar;
            c.uploaderAvatar = newAvatar;
          }
          if (newUsername) {
            c.authorUsername = newUsername;
            c.uploaderName = newUsername;
          }
        }
        c.comments.forEach((cm) => {
          if (cm.userId === userId) {
            if (newAvatar) cm.avatarUrl = newAvatar;
            if (newUsername) cm.username = newUsername;
          }
        });
      });

      // 3. Update in live chat messages
      this.chatMessages.forEach((msg) => {
        if (msg.userId === userId) {
          if (newAvatar) msg.avatarUrl = newAvatar;
          if (newUsername) msg.username = newUsername;
        }
      });

      // 4. Update in rankings table
      this.rankings.forEach((r) => {
        if (r.userId === userId) {
          if (newAvatar) r.avatarUrl = newAvatar;
          if (newUsername) r.username = newUsername;
        }
      });
    }

    this.persist();
    return { success: true };
  }

  // Matches Queries
  public getMatches(): CustomMatch[] {
    return [...this.matches];
  }

  public getMatchById(id: string): CustomMatch | undefined {
    return this.matches.find((m) => m.id === id);
  }

  // Match Participation (Players)
  public joinMatch(matchId: string, userId: string): { success: boolean; message: string } {
    const match = this.matches.find((m) => m.id === matchId);
    const user = this.users.find((u) => u.id === userId);

    if (!match) return { success: false, message: 'Match not found.' };
    if (!user) return { success: false, message: 'User profile not found.' };

    if (user.isBanned || user.isSuspended) {
      return { success: false, message: 'Your account is suspended from joining tournaments.' };
    }

    if (match.status !== 'REGISTRATION_OPEN') {
      if (match.status === 'FULL') {
        return { success: false, message: 'Match is already full.' };
      }
      return { success: false, message: 'Registration has closed for this match.' };
    }

    // Check if already registered
    if (match.joinedPlayers.some((p) => p.userId === userId)) {
      return { success: false, message: 'You are already registered for this match.' };
    }

    // Check max slots
    if (match.joinedPlayers.length >= match.maxPlayers) {
      match.status = 'FULL';
      this.persist();
      return { success: false, message: 'Match is already full.' };
    }

    // Assign team index (0 for first half, 1 for second half)
    const team0Count = match.joinedPlayers.filter((p) => p.teamIndex === 0).length;
    const maxPerTeam = match.maxPlayers / 2;
    const teamIndex: 0 | 1 = team0Count < maxPerTeam ? 0 : 1;

    const newPlayer: MatchPlayer = {
      userId: user.id,
      username: user.username,
      freeFireUid: user.freeFireUid,
      avatarUrl: user.avatarUrl,
      rating: user.rating,
      teamIndex,
      joinedAt: new Date().toISOString(),
    };

    match.joinedPlayers.push(newPlayer);

    // If slots are now filled, mark as FULL
    if (match.joinedPlayers.length >= match.maxPlayers) {
      match.status = 'FULL';
    }

    // Create notification
    this.addNotification({
      userId: user.id,
      title: 'Joined Clash Arena Match',
      message: `You registered for ${match.title} (${match.mode}). Match time: ${match.timeStr}. Prepare your squad!`,
      type: 'MATCH_JOINED',
      matchId: match.id,
      isRead: false,
    });

    this.persist();
    return { success: true, message: 'Successfully joined match! Get ready.' };
  }

  public leaveMatch(matchId: string, userId: string): { success: boolean; message: string } {
    const match = this.matches.find((m) => m.id === matchId);
    if (!match) return { success: false, message: 'Match not found.' };

    if (match.status !== 'REGISTRATION_OPEN' && match.status !== 'FULL') {
      return { success: false, message: 'Cannot leave after registration is locked or match started.' };
    }

    const initialCount = match.joinedPlayers.length;
    match.joinedPlayers = match.joinedPlayers.filter((p) => p.userId !== userId);

    if (match.joinedPlayers.length === initialCount) {
      return { success: false, message: 'You are not in this match.' };
    }

    // If it was full, reopen registration
    if (match.status === 'FULL') {
      match.status = 'REGISTRATION_OPEN';
    }

    if (isFirebaseConfigured) {
      saveFirestoreMatch(match).catch(() => {});
    }

    this.persist();
    return { success: true, message: 'You left the match.' };
  }

  // ADMIN MATCH MANAGEMENT (Strictly Admin Authorized)
  public adminCreateMatch(
    adminUserId: string,
    data: {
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
    }
  ): { success: boolean; message: string; match?: CustomMatch } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const slotMap: Record<MatchMode, number> = {
      '1V1': 2,
      '2V2': 4,
      '3V3': 6,
      '4V4': 8,
    };

    const maxPlayers = data.maxPlayers || slotMap[data.mode] || 2;
    const initialStatus = data.status || 'REGISTRATION_OPEN';

    const newMatch: CustomMatch = {
      id: `match_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title: data.title.trim() || `${data.mode} CUSTOM MATCH`,
      mode: data.mode,
      dateStr: data.dateStr,
      timeStr: data.timeStr,
      scheduledTimestamp: data.scheduledTimestamp,
      maxPlayers,
      maxTeams: 2,
      joinedPlayers: [],
      status: initialStatus,
      isFree: true,
      isFeatured: data.isFeatured ?? true,
      rules: data.rules.length > 0 ? data.rules : [
        'Official Free Fire Custom Room Rules',
        'Gun Property: OFF | Character Skills: OFF',
        'Screenshot proof mandatory for result claim',
      ],
      adminInstructions: data.adminInstructions || 'Admin will provide Room ID & Password before match start.',
      customRoomId: data.customRoomId,
      customRoomPassword: data.customRoomPassword,
      streamUrl: data.streamUrl,
      registrationOpenAt: data.registrationOpenAt || 'Immediate',
      registrationCloseAt: data.registrationCloseAt || '15 mins before match start',
      watchingCount: 0,
      likesCount: 0,
      createdBy: adminUserId,
      createdAt: new Date().toISOString(),
    };

    this.matches.unshift(newMatch);

    if (isFirebaseConfigured) {
      saveFirestoreMatch(newMatch).catch(() => {});
    }

    // Broadcast notification if published
    if (initialStatus === 'REGISTRATION_OPEN' || initialStatus === 'PUBLISHED') {
      this.broadcastNotification({
        title: `New ${data.mode} Match Created!`,
        message: `Admin created "${newMatch.title}" for ${newMatch.timeStr} (${newMatch.dateStr}). Slots: ${maxPlayers} • 100% FREE!`,
        type: 'GENERAL',
        matchId: newMatch.id,
      });
    }

    this.persist();
    return { success: true, message: `Match created with ${maxPlayers} slots!`, match: newMatch };
  }

  public adminEditMatch(
    adminUserId: string,
    matchId: string,
    updates: Partial<CustomMatch>
  ): { success: boolean; message: string; match?: CustomMatch } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const idx = this.matches.findIndex((m) => m.id === matchId);
    if (idx === -1) return { success: false, message: 'Match not found.' };

    const oldMatch = this.matches[idx];

    // If mode changed and maxPlayers wasn't explicit, update maxPlayers
    let maxPlayers = updates.maxPlayers || oldMatch.maxPlayers;
    if (updates.mode && updates.mode !== oldMatch.mode && !updates.maxPlayers) {
      const slotMap: Record<MatchMode, number> = { '1V1': 2, '2V2': 4, '3V3': 6, '4V4': 8 };
      maxPlayers = slotMap[updates.mode] || 2;
    }

    this.matches[idx] = {
      ...oldMatch,
      ...updates,
      maxPlayers,
    };

    if (isFirebaseConfigured) {
      saveFirestoreMatch(this.matches[idx]).catch(() => {});
    }

    this.persist();
    return { success: true, message: 'Match updated successfully.', match: this.matches[idx] };
  }

  public adminSetRoomCredentials(
    adminUserId: string,
    matchId: string,
    roomId: string,
    roomPassword?: string
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const match = this.matches.find((m) => m.id === matchId);
    if (!match) return { success: false, message: 'Match not found.' };

    match.customRoomId = roomId.trim();
    if (roomPassword !== undefined) match.customRoomPassword = roomPassword.trim();

    if (isFirebaseConfigured) {
      saveFirestoreMatch(match).catch(() => {});
    }

    // Notify players if match is live or full
    match.joinedPlayers.forEach((p) => {
      this.addNotification({
        userId: p.userId,
        title: `Room Credentials Updated: ${match.title}`,
        message: `Admin updated Room ID: ${match.customRoomId}, Password: ${match.customRoomPassword || 'None'}`,
        type: 'MATCH_LIVE',
        matchId: match.id,
        isRead: false,
      });
    });

    this.persist();
    return { success: true, message: 'Room credentials updated and sent to joined warriors!' };
  }

  public adminCancelMatch(
    adminUserId: string,
    matchId: string,
    reason?: string
  ): { success: boolean; message: string } {
    return this.adminUpdateMatchStatus(adminUserId, matchId, 'CANCELLED');
  }

  public adminDeleteMatch(
    adminUserId: string,
    matchId: string
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const idx = this.matches.findIndex((m) => m.id === matchId);
    if (idx === -1) return { success: false, message: 'Match not found.' };

    const deleted = this.matches.splice(idx, 1)[0];

    if (isFirebaseConfigured) {
      deleteFirestoreMatchDoc(matchId).catch(() => {});
    }

    deleted.joinedPlayers.forEach((p) => {
      this.addNotification({
        userId: p.userId,
        title: 'Match Removed',
        message: `Match "${deleted.title}" was removed by admin.`,
        type: 'MATCH_CANCELLED',
        isRead: false,
      });
    });

    this.persist();
    return { success: true, message: 'Match deleted permanently.' };
  }

  public adminUpdateMatchStatus(
    adminUserId: string,
    matchId: string,
    newStatus: MatchStatus,
    extra?: { customRoomId?: string; customRoomPassword?: string; streamUrl?: string }
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const match = this.matches.find((m) => m.id === matchId);
    if (!match) return { success: false, message: 'Match not found.' };

    match.status = newStatus;
    if (extra?.customRoomId) match.customRoomId = extra.customRoomId;
    if (extra?.customRoomPassword) match.customRoomPassword = extra.customRoomPassword;
    if (extra?.streamUrl) match.streamUrl = extra.streamUrl;

    if (isFirebaseConfigured) {
      saveFirestoreMatch(match).catch(() => {});
    }
    if (extra?.customRoomId) match.customRoomId = extra.customRoomId;
    if (extra?.customRoomPassword) match.customRoomPassword = extra.customRoomPassword;
    if (extra?.streamUrl) match.streamUrl = extra.streamUrl;

    if (newStatus === 'LIVE') {
      match.watchingCount = Math.max(match.watchingCount, Math.floor(Math.random() * 20) + 15);
      // Notify all joined players
      match.joinedPlayers.forEach((p) => {
        this.addNotification({
          userId: p.userId,
          title: '🔥 MATCH IS NOW LIVE!',
          message: `Your Clash Arena match "${match.title}" is LIVE! Room ID: ${match.customRoomId || '74920194'}, Pass: ${match.customRoomPassword || 'clash'}. Enter lobby now!`,
          type: 'MATCH_LIVE',
          matchId: match.id,
          isRead: false,
        });
      });
    }

    if (newStatus === 'CANCELLED') {
      match.joinedPlayers.forEach((p) => {
        this.addNotification({
          userId: p.userId,
          title: 'Match Cancelled by Admin',
          message: `Match "${match.title}" was cancelled by the arbiter.`,
          type: 'MATCH_CANCELLED',
          matchId: match.id,
          isRead: false,
        });
      });
    }

    this.persist();
    return { success: true, message: `Match status updated to ${newStatus}.` };
  }

  public adminRemovePlayer(adminUserId: string, matchId: string, targetUserId: string): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const match = this.matches.find((m) => m.id === matchId);
    if (!match) return { success: false, message: 'Match not found.' };

    match.joinedPlayers = match.joinedPlayers.filter((p) => p.userId !== targetUserId);
    if (match.status === 'FULL') {
      match.status = 'REGISTRATION_OPEN';
    }

    this.addNotification({
      userId: targetUserId,
      title: 'Removed from Match',
      message: `Admin has removed you from slot in "${match.title}".`,
      type: 'MATCH_CANCELLED',
      matchId: match.id,
      isRead: false,
    });

    this.persist();
    return { success: true, message: 'Player removed from match slots.' };
  }

  // Result & Evidence System
  public submitMatchResult(
    userId: string,
    matchId: string,
    winnerTeamIndex: 0 | 1,
    screenshotUrl?: string,
    notes?: string
  ): { success: boolean; message: string } {
    const match = this.matches.find((m) => m.id === matchId);
    if (!match) return { success: false, message: 'Match not found.' };

    const isParticipant = match.joinedPlayers.some((p) => p.userId === userId);
    const user = this.users.find((u) => u.id === userId);
    const isAdmin = user?.role === 'ADMIN';

    if (!isParticipant && !isAdmin) {
      return { success: false, message: 'Only players in this match can submit score evidence.' };
    }

    const submission: MatchResultSubmission = {
      submittedBy: userId,
      winnerTeamIndex,
      screenshotUrl: screenshotUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
      notes,
      submittedAt: new Date().toISOString(),
    };

    match.resultStatus = 'PENDING';
    const winnerPlayers = match.joinedPlayers.filter((p) => p.teamIndex === winnerTeamIndex).map((p) => p.username);
    const loserPlayers = match.joinedPlayers.filter((p) => p.teamIndex !== winnerTeamIndex).map((p) => p.username);

    match.result = {
      winnerTeamIndex,
      winnerPlayerNames: winnerPlayers,
      loserPlayerNames: loserPlayers,
      ratingChangeWinner: 25,
      ratingChangeLoser: -20,
      submission,
    };

    this.persist();
    return { success: true, message: 'Result evidence submitted! Awaiting Arbiter verification.' };
  }

  public adminVerifyResult(
    adminUserId: string,
    matchId: string,
    approvedWinnerTeamIndex: 0 | 1
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const match = this.matches.find((m) => m.id === matchId);
    if (!match) return { success: false, message: 'Match not found.' };

    const winners = match.joinedPlayers.filter((p) => p.teamIndex === approvedWinnerTeamIndex);
    const losers = match.joinedPlayers.filter((p) => p.teamIndex !== approvedWinnerTeamIndex);

    match.status = 'COMPLETED';
    match.resultStatus = 'VERIFIED';
    match.result = {
      winnerTeamIndex: approvedWinnerTeamIndex,
      winnerPlayerNames: winners.map((p) => p.username),
      loserPlayerNames: losers.map((p) => p.username),
      ratingChangeWinner: 25,
      ratingChangeLoser: -20,
      verifiedAt: new Date().toISOString(),
      verifiedBy: adminUserId,
      submission: match.result?.submission,
    };

    // Update Player Stats and Elo
    winners.forEach((w) => {
      const u = this.users.find((usr) => usr.id === w.userId);
      if (u) {
        u.rating += 25;
        u.wins += 1;
        u.totalMatches += 1;
        u.winStreak += 1;
        u.winRate = Math.round((u.wins / u.totalMatches) * 100);

        // Update mode stats
        const mStats = u.modeStats[match.mode];
        mStats.matches += 1;
        mStats.wins += 1;
        mStats.winRate = Math.round((mStats.wins / mStats.matches) * 100);
        mStats.rating += 25;
        mStats.bestStreak = Math.max(mStats.bestStreak, u.winStreak);

        this.addNotification({
          userId: u.id,
          title: '🏆 VICTORY VERIFIED!',
          message: `Arbiter confirmed victory in ${match.title}! +25 Rating. New Rating: ${u.rating}`,
          type: 'RESULT_VERIFIED',
          matchId: match.id,
          isRead: false,
        });
      }
    });

    losers.forEach((l) => {
      const u = this.users.find((usr) => usr.id === l.userId);
      if (u) {
        u.rating = Math.max(1000, u.rating - 20);
        u.losses += 1;
        u.totalMatches += 1;
        u.winStreak = 0;
        u.winRate = Math.round((u.wins / u.totalMatches) * 100);

        const mStats = u.modeStats[match.mode];
        mStats.matches += 1;
        mStats.losses += 1;
        mStats.winRate = Math.round((mStats.wins / mStats.matches) * 100);
        mStats.rating = Math.max(1000, mStats.rating - 20);

        this.addNotification({
          userId: u.id,
          title: 'Match Completed',
          message: `Match finished in ${match.title}. -20 Rating. Next time proves your comeback!`,
          type: 'RESULT_VERIFIED',
          matchId: match.id,
          isRead: false,
        });
      }
    });

    this.recalculateRankings();
    this.persist();
    return { success: true, message: 'Result verified! Player ratings & rankings updated successfully.' };
  }

  // Dispute Filing
  public fileDispute(
    userId: string,
    matchId: string,
    reason: DisputeReason,
    description: string,
    evidenceUrl?: string
  ): { success: boolean; message: string } {
    const match = this.matches.find((m) => m.id === matchId);
    const user = this.users.find((u) => u.id === userId);
    if (!match || !user) return { success: false, message: 'Match or user not found.' };

    const dispute: MatchDispute = {
      id: `disp_${Date.now()}`,
      matchId,
      reportedBy: userId,
      reportedByUsername: user.username,
      reason,
      description,
      evidenceUrl,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    this.disputes.push(dispute);
    match.dispute = dispute;
    match.resultStatus = 'DISPUTED';

    this.persist();
    return { success: true, message: 'Dispute submitted. Admin will review logs and screenshot evidence.' };
  }

  public getDisputes(): MatchDispute[] {
    return [...this.disputes];
  }

  public adminResolveDispute(
    adminUserId: string,
    disputeId: string,
    action: 'UPHOLD' | 'REJECT',
    decisionNotes: string,
    correctedWinnerTeam?: 0 | 1
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const disp = this.disputes.find((d) => d.id === disputeId);
    if (!disp) return { success: false, message: 'Dispute record not found.' };

    disp.status = action === 'UPHOLD' ? 'RESOLVED' : 'REJECTED';
    disp.adminDecision = decisionNotes;
    disp.resolvedAt = new Date().toISOString();

    const match = this.matches.find((m) => m.id === disp.matchId);
    if (match && correctedWinnerTeam !== undefined) {
      this.adminVerifyResult(adminUserId, match.id, correctedWinnerTeam);
    }

    this.persist();
    return { success: true, message: `Dispute has been ${disp.status.toLowerCase()}.` };
  }

  // Rankings
  public getRankings(mode: MatchMode = '1V1'): RankingPlayer[] {
    const players = this.users.filter((u) => u.role === 'PLAYER' && !u.isBanned);
    return players
      .map((u) => {
        const m = u.modeStats[mode] || { matches: 0, wins: 0, losses: 0, winRate: 0, rating: u.rating, bestStreak: 0 };
        return {
          rank: 1,
          userId: u.id,
          username: u.username,
          avatarUrl: u.avatarUrl,
          freeFireUid: u.freeFireUid,
          rating: m.rating,
          wins: m.wins,
          losses: m.losses,
          winRate: m.winRate,
          winStreak: u.winStreak,
          mode,
          state: u.state || 'Delhi NCR',
          city: u.city || 'Delhi',
        };
      })
      .sort((a, b) => b.rating - a.rating || b.wins - a.wins)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }

  private recalculateRankings() {
    this.rankings = this.getRankings('1V1');
  }

  // Clips System
  public getClips(): GameClip[] {
    return [...this.clips];
  }

  public uploadClip(
    userId: string,
    caption: string,
    mode: MatchMode,
    thumbnailUrl?: string,
    videoUrl?: string
  ): { success: boolean; message: string; clip?: GameClip } {
    const user = this.users.find((u) => u.id === userId);
    if (!user) return { success: false, message: 'User not found.' };

    const newClip: GameClip = {
      id: `clip_${Date.now()}`,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatarUrl,
      title: caption.trim() || `${mode} CUSTOM HIGHLIGHT`,
      uploaderName: user.username,
      uploaderAvatar: user.avatarUrl,
      caption: caption.trim() || 'Clash Arena highlight 🔥 Dum hai toh aa!',
      thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
      videoUrl,
      duration: '0:45',
      tags: [mode.toLowerCase(), 'custom'],
      mode,
      likesCount: 1,
      viewsCount: 12,
      commentsCount: 0,
      comments: [],
      isApproved: true, // Default to approved for demo, admin can moderate
      isFeatured: false,
      createdAt: new Date().toISOString(),
    };

    this.clips.unshift(newClip);
    this.persist();
    return { success: true, message: 'Gameplay clip published to community feed!', clip: newClip };
  }

  public toggleLikeClip(clipId: string): void {
    const clip = this.clips.find((c) => c.id === clipId);
    if (clip) {
      clip.likesCount += 1;
      this.persist();
    }
  }

  public addClipComment(clipId: string, userId: string, text: string): void {
    const clip = this.clips.find((c) => c.id === clipId);
    const user = this.users.find((u) => u.id === userId);
    if (clip && user && text.trim()) {
      clip.comments.push({
        id: `c_${Date.now()}`,
        userId: user.id,
        username: user.username,
        avatarUrl: user.avatarUrl,
        text: text.trim(),
        timestamp: 'Just now',
      });
      clip.commentsCount = clip.comments.length;
      this.persist();
    }
  }

  public adminModerateClip(
    adminUserId: string,
    clipId: string,
    action: 'APPROVE' | 'REJECT' | 'FEATURE' | 'DELETE'
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const idx = this.clips.findIndex((c) => c.id === clipId);
    if (idx === -1) return { success: false, message: 'Clip not found.' };

    if (action === 'DELETE' || action === 'REJECT') {
      this.clips.splice(idx, 1);
    } else if (action === 'APPROVE') {
      this.clips[idx].isApproved = true;
    } else if (action === 'FEATURE') {
      this.clips[idx].isFeatured = !this.clips[idx].isFeatured;
    }

    this.persist();
    return { success: true, message: `Clip ${action.toLowerCase()} completed.` };
  }

  // Live Spectator Chat
  public getLiveChat(matchId: string): LiveChatMessage[] {
    return this.chatMessages.filter((c) => c.matchId === matchId);
  }

  public sendLiveChatMessage(matchId: string, userId: string, message: string): void {
    const user = this.users.find((u) => u.id === userId);
    if (!user || !message.trim()) return;

    this.chatMessages.push({
      id: `chat_${Date.now()}`,
      matchId,
      userId: user.id,
      username: user.username,
      avatarUrl: user.avatarUrl,
      message: message.trim(),
      timestamp: 'Just now',
    });

    this.persist();
  }

  // Notifications
  public getNotifications(userId: string): NotificationItem[] {
    return this.notifications.filter((n) => n.userId === userId || n.userId === 'ALL');
  }

  public addNotification(item: Omit<NotificationItem, 'id' | 'createdAt'>): void {
    this.notifications.unshift({
      ...item,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    });
    this.persist();
  }

  public broadcastNotification(item: { title: string; message: string; type: NotificationItem['type']; matchId?: string }): void {
    this.users.forEach((u) => {
      this.addNotification({
        userId: u.id,
        title: item.title,
        message: item.message,
        type: item.type,
        matchId: item.matchId,
        isRead: false,
      });
    });
  }

  public markAllNotificationsRead(userId: string): void {
    this.notifications.forEach((n) => {
      if (n.userId === userId) n.isRead = true;
    });
    this.persist();
  }

  // Admin Player Moderation
  public adminModerateUser(
    adminUserId: string,
    targetUserId: string,
    action: 'WARN' | 'SUSPEND' | 'BAN' | 'UNBAN',
    notes?: string
  ): { success: boolean; message: string } {
    const admin = this.users.find((u) => u.id === adminUserId);
    if (!admin || admin.role !== 'ADMIN') {
      return { success: false, message: 'Only the admin can perform this action.' };
    }

    const user = this.users.find((u) => u.id === targetUserId);
    if (!user) return { success: false, message: 'Target user not found.' };

    if (action === 'BAN') {
      user.isBanned = true;
      user.isSuspended = true;
    } else if (action === 'SUSPEND') {
      user.isSuspended = true;
    } else if (action === 'UNBAN') {
      user.isBanned = false;
      user.isSuspended = false;
    }

    if (notes) {
      user.adminNotes = notes;
    }

    this.addNotification({
      userId: targetUserId,
      title: `Account Notice: ${action}`,
      message: `Admin Arbiter notice: ${notes || `Your account action: ${action}`}. Please follow community fair play guidelines.`,
      type: 'GENERAL',
      isRead: false,
    });

    this.persist();
    return { success: true, message: `User status updated to ${action}.` };
  }

  public resetToDefaultDemo(): void {
    localStorage.clear();
    this.init();
    this.notify();
  }
}
