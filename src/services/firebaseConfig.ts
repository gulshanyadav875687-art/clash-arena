import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { CustomMatch, MatchMode, RankingPlayer, UserProfile } from '../types';

// Retrieve configuration from Vite environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== 'MY_FIREBASE_API_KEY'
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) return null;
  if (!app) {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth(): Auth | null {
  const fbApp = getFirebaseApp();
  if (!fbApp) return null;
  if (!auth) {
    auth = getAuth(fbApp);
    auth.useDeviceLanguage();
  }
  return auth;
}

export function getFirebaseFirestore(): Firestore | null {
  const fbApp = getFirebaseApp();
  if (!fbApp) return null;
  if (!db) {
    db = getFirestore(fbApp);
  }
  return db;
}

function withTimeout<T>(promise: Promise<T>, ms: number = 3000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Operation timed out')), ms)),
  ]);
}

/**
 * Subscribes to Firebase Auth state changes.
 */
export function subscribeToFirebaseAuth(
  callback: (user: FirebaseUser | null) => void
): () => void {
  const fbAuth = getFirebaseAuth();
  if (!fbAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(fbAuth, callback);
}

/**
 * Gets the current Firebase Auth user if available.
 */
export function getCurrentFirebaseUser(): FirebaseUser | null {
  const fbAuth = getFirebaseAuth();
  return fbAuth?.currentUser || null;
}

/**
 * Fetches user profile from Firestore `users/{uid}`
 */
export async function fetchFirestoreUserProfile(uid: string): Promise<UserProfile | null> {
  const firestore = getFirebaseFirestore();
  if (!firestore) return null;

  try {
    const userDocRef = doc(firestore, 'users', uid);
    const snap = await withTimeout(getDoc(userDocRef), 2500);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      // Client users must never have admin role from client claims
      return {
        ...data,
        id: uid,
        uid,
        userId: uid,
        role: data.role === 'ADMIN' ? 'ADMIN' : 'PLAYER',
      };
    }
    return null;
  } catch (err: any) {
    // Gracefully handle offline or network connectivity states without throwing fatal errors
    if (err?.code === 'unavailable' || err?.message?.includes('offline') || err?.message?.includes('client is offline') || err?.message?.includes('timed out')) {
      console.warn('Firestore offline notice: Fetching from local cache or proceeding with cached state.');
    } else {
      console.warn('Notice fetching Firestore user profile:', err?.message || err);
    }
    return null;
  }
}

/**
 * Gets existing profile from Firestore, or creates it with role='PLAYER'
 * Never allows client-side promotion to admin.
 */
export async function getOrCreateFirestoreUserProfile(user: FirebaseUser): Promise<UserProfile> {
  let existing: UserProfile | null = null;
  try {
    existing = await fetchFirestoreUserProfile(user.uid);
  } catch {
    existing = null;
  }
  if (existing) {
    return existing;
  }

  const cleanEmail = user.email || '';
  const cleanName = (user.displayName || cleanEmail.split('@')[0] || 'WARRIOR').toUpperCase();
  const defaultAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user.uid)}`;

  const newProfile: UserProfile = {
    id: user.uid,
    uid: user.uid,
    userId: user.uid,
    name: cleanName,
    email: cleanEmail,
    username: cleanName,
    freeFireUid: '',
    freeFireUID: '',
    avatarUrl: defaultAvatar,
    profilePhoto: defaultAvatar,
    bio: 'Free Fire Challenger 🎯',
    role: 'PLAYER', // Strictly role="PLAYER"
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

  const firestore = getFirebaseFirestore();
  if (firestore) {
    try {
      const userDocRef = doc(firestore, 'users', user.uid);
      await withTimeout(setDoc(userDocRef, {
        ...newProfile,
        updatedAt: serverTimestamp(),
      }, { merge: true }), 2500);
    } catch (err: any) {
      if (err?.code === 'unavailable' || err?.message?.includes('offline') || err?.message?.includes('client is offline') || err?.message?.includes('timed out')) {
        console.warn('Firestore offline notice: Profile queued for sync when online.');
      } else {
        console.warn('Notice saving Firestore user profile doc:', err?.message || err);
      }
    }
  }

  return newProfile;
}

/**
 * Registers a new player with Firebase Email/Password Auth.
 * Normal user role is strictly set to "PLAYER" and never "ADMIN".
 */
export async function firebaseRegisterWithEmailPassword(
  fullName: string,
  email: string,
  password: string
): Promise<{
  success: boolean;
  firebaseUser?: FirebaseUser;
  profile?: UserProfile;
  message?: string;
  isNewUser?: boolean;
}> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return {
      success: false,
      message: 'Please enter a valid email address.',
    };
  }

  if (!password || password.length < 6) {
    return {
      success: false,
      message: 'Password must be at least 6 characters.',
    };
  }

  if (!cleanName || cleanName.length < 2) {
    return {
      success: false,
      message: 'Please enter your Full Name / Player Name (at least 2 characters).',
    };
  }

  const fbAuth = getFirebaseAuth();
  if (!fbAuth) {
    return {
      success: false,
      message: 'Firebase is not initialized. Please verify your project configuration.',
    };
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(fbAuth, cleanEmail, password);
    const user = userCredential.user;

    // Update Firebase Auth profile display name
    try {
      await updateProfile(user, {
        displayName: cleanName,
      });
    } catch {
      // Non-critical if display name update fails
    }

    // Default avatar
    const defaultAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user.uid)}`;

    // Create player profile in Firestore (strictly role="PLAYER")
    const newProfile: UserProfile = {
      id: user.uid,
      uid: user.uid,
      userId: user.uid,
      name: cleanName,
      username: cleanName.toUpperCase(),
      email: cleanEmail,
      freeFireUid: '', // Will be completed in Profile Setup
      freeFireUID: '',
      avatarUrl: defaultAvatar,
      profilePhoto: defaultAvatar,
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

    const firestore = getFirebaseFirestore();
    if (firestore) {
      try {
        const userDocRef = doc(firestore, 'users', user.uid);
        await withTimeout(setDoc(userDocRef, {
          ...newProfile,
          updatedAt: serverTimestamp(),
        }), 2500);
      } catch (firestoreErr) {
        console.warn('Notice creating Firestore user profile doc:', firestoreErr);
      }
    }

    return {
      success: true,
      firebaseUser: user,
      profile: newProfile,
      isNewUser: true,
      message: 'Account created successfully! Set up your warrior profile.',
    };
  } catch (error: any) {
    console.error('Firebase Email Register error:', error);
    return {
      success: false,
      message: formatFirebaseAuthError(error),
    };
  }
}

/**
 * Logs in an existing player with Firebase Email/Password Auth.
 */
export async function firebaseLoginWithEmailPassword(
  email: string,
  password: string
): Promise<{
  success: boolean;
  firebaseUser?: FirebaseUser;
  profile?: UserProfile | null;
  message?: string;
  isNewUser?: boolean;
}> {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return {
      success: false,
      message: 'Please enter a valid email address.',
    };
  }

  if (!password) {
    return {
      success: false,
      message: 'Please enter your password.',
    };
  }

  const fbAuth = getFirebaseAuth();
  if (!fbAuth) {
    return {
      success: false,
      message: 'Firebase is not initialized. Please verify your project configuration.',
    };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(fbAuth, cleanEmail, password);
    const user = userCredential.user;

    // Load or create Firestore user profile using Firebase UID
    const profile = await getOrCreateFirestoreUserProfile(user);

    // If profile has no Free Fire UID, they need to complete profile setup
    const isNewUser = !profile.freeFireUid;

    return {
      success: true,
      firebaseUser: user,
      profile,
      isNewUser,
      message: `Welcome back, ${profile.username}!`,
    };
  } catch (error: any) {
    console.error('Firebase Email Login error:', error);
    return {
      success: false,
      message: formatFirebaseAuthError(error),
    };
  }
}

/**
 * Sends a password reset email using Firebase Auth.
 */
export async function firebaseSendPasswordReset(
  email: string
): Promise<{ success: boolean; message: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return {
      success: false,
      message: 'Please enter a valid email address.',
    };
  }

  const fbAuth = getFirebaseAuth();
  if (!fbAuth) {
    return {
      success: false,
      message: 'Firebase is not initialized.',
    };
  }

  try {
    await sendPasswordResetEmail(fbAuth, cleanEmail);
    return {
      success: true,
      message: `Password reset link sent to ${cleanEmail}. Please check your inbox.`,
    };
  } catch (error: any) {
    console.error('Firebase Password Reset error:', error);
    return {
      success: false,
      message: formatFirebaseAuthError(error),
    };
  }
}

/**
 * Creates or updates player profile in Firestore `users/{uid}`
 * Normal authentication strictly enforces role: "PLAYER".
 */
export async function saveFirestorePlayerProfile(
  uid: string,
  profileData: {
    email?: string;
    username: string;
    freeFireUid: string;
    avatarUrl: string;
    bio: string;
  }
): Promise<{ success: boolean; profile?: UserProfile; message?: string }> {
  const firestore = getFirebaseFirestore();

  const newProfile: UserProfile = {
    id: uid,
    userId: uid,
    email: profileData.email || '',
    username: profileData.username.toUpperCase(),
    freeFireUid: profileData.freeFireUid,
    freeFireUID: profileData.freeFireUid,
    avatarUrl: profileData.avatarUrl,
    profilePhoto: profileData.avatarUrl,
    bio: profileData.bio || 'Free Fire Challenger 🎯',
    role: 'PLAYER', // Strictly enforced! Cannot be ADMIN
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

  if (firestore) {
    try {
      const userDocRef = doc(firestore, 'users', uid);
      await withTimeout(setDoc(userDocRef, {
        ...newProfile,
        updatedAt: serverTimestamp(),
      }, { merge: true }), 2500);
    } catch (err: any) {
      if (err?.code === 'unavailable' || err?.message?.includes('offline') || err?.message?.includes('client is offline') || err?.message?.includes('timed out')) {
        console.warn('Firestore offline notice: Profile saved locally and will sync when connection is established.');
      } else {
        console.warn('Notice saving to Firestore:', err?.message || err);
      }
    }
  }

  return { success: true, profile: newProfile, message: 'Warrior Profile created successfully!' };
}

/**
 * Sign out helper
 */
export async function firebaseLogout(): Promise<void> {
  const fbAuth = getFirebaseAuth();
  if (fbAuth) {
    try {
      await firebaseSignOut(fbAuth);
    } catch (e) {
      console.error('Firebase signout error:', e);
    }
  }
}

/**
 * Converts Firebase error codes to clear, actionable user messages
 */
export function formatFirebaseAuthError(error: any): string {
  const code = error?.code || '';
  const message = error?.message || '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Email already registered. Please login.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Access temporarily blocked due to many failed attempts. Please reset your password or wait a few minutes.';
    case 'auth/user-disabled':
      return 'This warrior account has been disabled by tournament arbiters.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console. Go to Authentication > Sign-in method > Enable Email/Password.';
    case 'auth/app-not-authorized':
      return 'This domain is not authorized in Firebase Console.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return message || 'Authentication failed. Please try again.';
  }
}

/**
 * Fetches all real player profiles from Firestore.
 * Strictly filters out any Admin accounts or arbiters.
 * Returns only registered accounts with role === 'PLAYER' (or 'player').
 */
export async function fetchRealFirestorePlayers(): Promise<UserProfile[]> {
  const firestore = getFirebaseFirestore();
  if (!firestore) return [];

  try {
    const usersCol = collection(firestore, 'users');
    const snap = await withTimeout(getDocs(usersCol), 4000);
    const players: UserProfile[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data() as any;
      const role = String(data.role || '').toUpperCase();
      
      // Strict filter: ONLY real registered player accounts with role = "player" / "PLAYER"
      // NEVER show Admin accounts or Arbiter accounts in the public players list
      if (role === 'PLAYER') {
        const totalMatches = typeof data.totalMatches === 'number' ? data.totalMatches : 0;
        const wins = typeof data.wins === 'number' ? data.wins : 0;
        const losses = typeof data.losses === 'number' ? data.losses : 0;
        const winRate = typeof data.winRate === 'number' ? data.winRate : (totalMatches ? Math.round((wins / totalMatches) * 100) : 0);
        const winStreak = typeof data.winStreak === 'number' ? data.winStreak : 0;
        const rating = typeof data.rating === 'number' ? data.rating : 1500;

        players.push({
          id: docSnap.id,
          uid: docSnap.id,
          userId: docSnap.id,
          username: data.username || 'WARRIOR',
          name: data.name || data.username || 'Warrior',
          email: data.email || '',
          phoneNumber: data.phoneNumber || '',
          freeFireUid: data.freeFireUid || data.freeFireUID || '',
          freeFireUID: data.freeFireUid || data.freeFireUID || '',
          avatarUrl: data.avatarUrl || data.profilePhoto || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(docSnap.id)}`,
          profilePhoto: data.profilePhoto || data.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(docSnap.id)}`,
          bio: data.bio || '',
          city: data.city || '',
          state: data.state || '',
          role: 'PLAYER',
          rating,
          totalMatches,
          wins,
          losses,
          winRate,
          winStreak,
          badges: Array.isArray(data.badges) ? data.badges : ['Warrior'],
          followersCount: typeof data.followersCount === 'number' ? data.followersCount : 0,
          followingCount: typeof data.followingCount === 'number' ? data.followingCount : 0,
          createdAt: data.createdAt || new Date().toISOString(),
          isBanned: Boolean(data.isBanned),
          isSuspended: Boolean(data.isSuspended),
          modeStats: data.modeStats || {
            '1V1': { matches: 0, wins: 0, losses: 0, winRate: 0, rating, bestStreak: 0 },
            '2V2': { matches: 0, wins: 0, losses: 0, winRate: 0, rating, bestStreak: 0 },
            '3V3': { matches: 0, wins: 0, losses: 0, winRate: 0, rating, bestStreak: 0 },
            '4V4': { matches: 0, wins: 0, losses: 0, winRate: 0, rating, bestStreak: 0 },
          },
        });
      }
    });

    return players;
  } catch (err) {
    console.warn('Notice fetching Firestore players:', err);
    return [];
  }
}

/**
 * Searches Firestore for a player by Free Fire UID, username, or Firebase UID.
 * Returns profile only if role === 'PLAYER'. Never returns Admin profiles.
 */
export async function searchRealFirestorePlayer(searchQuery: string): Promise<UserProfile | null> {
  const clean = searchQuery.trim().toLowerCase();
  if (!clean) return null;

  const players = await fetchRealFirestorePlayers();
  const matched = players.find(
    (p) =>
      p.role === 'PLAYER' &&
      (p.freeFireUid.toLowerCase() === clean ||
        p.id.toLowerCase() === clean ||
        p.username.toLowerCase() === clean)
  );

  return matched || null;
}

/**
 * Fetches all real matches from Firestore `matches` collection.
 */
export async function fetchRealFirestoreMatches(): Promise<CustomMatch[]> {
  const firestore = getFirebaseFirestore();
  if (!firestore) return [];

  try {
    const matchesCol = collection(firestore, 'matches');
    const snap = await withTimeout(getDocs(matchesCol), 4000);
    const matches: CustomMatch[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data() as any;
      matches.push({
        id: docSnap.id,
        title: data.title || 'Custom Room Match',
        mode: data.mode || '1V1',
        dateStr: data.dateStr || 'Today',
        timeStr: data.timeStr || '',
        scheduledTimestamp: typeof data.scheduledTimestamp === 'number' ? data.scheduledTimestamp : Date.now(),
        maxPlayers: typeof data.maxPlayers === 'number' ? data.maxPlayers : 2,
        maxTeams: typeof data.maxTeams === 'number' ? data.maxTeams : 2,
        joinedPlayers: Array.isArray(data.joinedPlayers) ? data.joinedPlayers : [],
        status: data.status || 'REGISTRATION_OPEN',
        isFree: data.isFree !== false,
        isFeatured: Boolean(data.isFeatured),
        rules: Array.isArray(data.rules) ? data.rules : [],
        adminInstructions: data.adminInstructions || '',
        customRoomId: data.customRoomId || '',
        customRoomPassword: data.customRoomPassword || '',
        streamUrl: data.streamUrl || '',
        watchingCount: typeof data.watchingCount === 'number' ? data.watchingCount : 0,
        likesCount: typeof data.likesCount === 'number' ? data.likesCount : 0,
        createdBy: data.createdBy || 'ADMIN',
        createdAt: data.createdAt || new Date().toISOString(),
        resultStatus: data.resultStatus,
        result: data.result,
      });
    });

    return matches;
  } catch (err) {
    console.warn('Notice fetching Firestore matches:', err);
    return [];
  }
}

/**
 * Writes or updates a match in Firestore `matches/{match.id}`.
 */
export async function saveFirestoreMatch(match: CustomMatch): Promise<boolean> {
  const firestore = getFirebaseFirestore();
  if (!firestore) return false;

  try {
    const matchDoc = doc(firestore, 'matches', match.id);
    await withTimeout(
      setDoc(
        matchDoc,
        {
          ...match,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
      3000
    );
    return true;
  } catch (err) {
    console.warn('Notice saving match to Firestore:', err);
    return false;
  }
}

/**
 * Deletes a match document in Firestore `matches/{matchId}`.
 */
export async function deleteFirestoreMatchDoc(matchId: string): Promise<boolean> {
  const firestore = getFirebaseFirestore();
  if (!firestore) return false;

  try {
    const matchDoc = doc(firestore, 'matches', matchId);
    await withTimeout(deleteDoc(matchDoc), 3000);
    return true;
  } catch (err) {
    console.warn('Notice deleting Firestore match doc:', err);
    return false;
  }
}

/**
 * Computes leaderboards exclusively from real Firestore registered players.
 * Sorts strictly by actual stored Elo rating, then wins.
 */
export async function fetchRealFirestoreRankings(mode: MatchMode = '1V1'): Promise<RankingPlayer[]> {
  const players = await fetchRealFirestorePlayers();
  const activePlayers = players.filter((p) => !p.isBanned && p.role === 'PLAYER');

  return activePlayers
    .map((u) => {
      const m = u.modeStats?.[mode] || {
        matches: u.totalMatches || 0,
        wins: u.wins || 0,
        losses: u.losses || 0,
        winRate: u.winRate || 0,
        rating: u.rating || 1500,
        bestStreak: 0,
      };

      return {
        rank: 1,
        userId: u.id,
        username: u.username,
        avatarUrl: u.avatarUrl,
        freeFireUid: u.freeFireUid,
        rating: m.rating || u.rating || 1500,
        wins: m.wins ?? u.wins ?? 0,
        losses: m.losses ?? u.losses ?? 0,
        winRate: m.winRate ?? u.winRate ?? 0,
        winStreak: u.winStreak ?? 0,
        mode,
        state: u.state || '',
        city: u.city || '',
      };
    })
    .sort((a, b) => b.rating - a.rating || b.wins - a.wins)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

