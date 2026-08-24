import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  ShieldAlert,
  ShieldCheck,
  Flame,
  ArrowRight,
  ArrowLeft,
  Camera,
  Lock,
  RotateCw,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../common/BrandLogo';
import { ChangePhotoModal } from '../profile/ChangePhotoModal';
import { DEFAULT_AVATAR_URL } from '../../utils/imageUtils';
import { AdminLogin } from './AdminLogin';

type AuthStep = 'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD' | 'PROFILE' | 'ADMIN_LOGIN';

interface PhoneAuthScreenProps {
  onSuccess?: () => void;
}

export const PhoneAuthScreen: React.FC<PhoneAuthScreenProps> = ({ onSuccess }) => {
  const {
    loginWithEmail,
    registerWithEmail,
    sendPasswordReset,
    completePlayerProfile,
    showToast,
  } = useApp();

  const [step, setStep] = useState<AuthStep>('LOGIN');

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register State
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetSentSuccess, setResetSentSuccess] = useState(false);

  // Profile setup state for new users
  const [userEmail, setUserEmail] = useState('');
  const [firebaseUid, setFirebaseUid] = useState<string | undefined>(undefined);
  const [username, setUsername] = useState('');
  const [freeFireUid, setFreeFireUid] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(
    'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80'
  );
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);

  // =========================================================================
  // HANDLERS
  // =========================================================================

  // 1. Existing Player Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    const cleanEmail = loginEmail.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    if (!loginPassword) {
      showToast('Please enter your password', 'error');
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await loginWithEmail(cleanEmail, loginPassword);
      setIsLoggingIn(false);

      if (res.success) {
        if (res.isNewUser) {
          // If profile is missing Free Fire UID, navigate to profile setup
          setUserEmail(cleanEmail);
          setFirebaseUid(res.firebaseUid || res.user?.id);
          if (res.user?.username) setUsername(res.user.username);
          setStep('PROFILE');
        } else {
          if (onSuccess) onSuccess();
        }
      }
    } catch (err: any) {
      setIsLoggingIn(false);
      showToast(err?.message || 'Login failed. Please check credentials.', 'error');
    }
  };

  // 2. New Player Registration Handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) return;
    const cleanName = regFullName.trim();
    const cleanEmail = regEmail.trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      showToast('Please enter your full name or gamer tag', 'error');
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    if (regPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      showToast('Passwords do not match. Please verify.', 'error');
      return;
    }

    setIsRegistering(true);
    try {
      const res = await registerWithEmail(cleanName, cleanEmail, regPassword);
      setIsRegistering(false);

      if (res.success) {
        setUserEmail(cleanEmail);
        setFirebaseUid(res.firebaseUid || res.user?.id);
        setUsername(cleanName.toUpperCase());
        setAvatarUrl(`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`);
        setStep('PROFILE');
      }
    } catch (err: any) {
      setIsRegistering(false);
      showToast(err?.message || 'Registration failed. Please try again.', 'error');
    }
  };

  // 3. Forgot Password Handler
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = resetEmail.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    setIsSendingReset(true);
    try {
      const res = await sendPasswordReset(cleanEmail);
      setIsSendingReset(false);
      if (res.success) {
        setResetSentSuccess(true);
      }
    } catch (err: any) {
      setIsSendingReset(false);
      showToast(err?.message || 'Failed to send password reset email', 'error');
    }
  };

  // 4. Complete Profile Setup Handler
  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim().toUpperCase();
    const cleanUid = freeFireUid.trim();

    if (!cleanUsername || cleanUsername.length < 3) {
      showToast('Username must be at least 3 characters', 'error');
      return;
    }

    if (!/^\d{8,12}$/.test(cleanUid)) {
      showToast('Free Fire UID must be between 8 and 12 numeric digits', 'error');
      return;
    }

    setIsSubmittingProfile(true);
    try {
      const res = await completePlayerProfile({
        email: userEmail || loginEmail || regEmail,
        username: cleanUsername,
        freeFireUid: cleanUid,
        avatarUrl: avatarUrl || DEFAULT_AVATAR_URL,
        bio: bio.trim() || 'Ready for Free Fire custom battle! 🎯',
        firebaseUid: firebaseUid,
      });
      setIsSubmittingProfile(false);

      if (res.success && onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      setIsSubmittingProfile(false);
      showToast(err?.message || 'Profile setup failed. Please try again.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060608] flex flex-col justify-between py-8 px-4 sm:px-6 select-none overflow-y-auto">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#FF0000]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#F27D26]/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Top Header */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between z-10">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-gray-400">
          <ShieldAlert className="w-3 h-3 text-[#FF0000]" />
          <span>100% Free Custom Matches</span>
        </div>
      </div>

      {/* Main Form Center Box */}
      <div className="w-full max-w-md mx-auto my-auto py-6 z-10">
        <AnimatePresence mode="wait">
          {/* ========================================================================= */}
          {/* STEP 1: EXISTING PLAYER LOGIN */}
          {/* ========================================================================= */}
          {step === 'LOGIN' && (
            <motion.div
              key="login-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-[#101012] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-red-950/20 text-left relative overflow-hidden"
            >
              <div className="flex items-center gap-2 text-[#FF0000] text-xs font-black uppercase tracking-wider mb-2">
                <Flame className="w-4 h-4 fill-[#FF0000]" />
                <span>CLASH ARENA</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black uppercase text-white tracking-tight leading-none mb-1">
                DUM HAI TOH AA.
              </h2>
              <p className="text-xs text-gray-400 leading-relaxed mb-5">
                Login with your email and password to enter competitive custom rooms.
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                    Player Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="player@gmail.com"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition"
                      autoFocus
                      required
                    />
                    <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(loginEmail);
                        setResetSentSuccess(false);
                        setStep('FORGOT_PASSWORD');
                      }}
                      className="text-[10px] font-bold text-[#F27D26] hover:text-white transition cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none font-mono transition"
                      required
                    />
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Login Button */}
                <button
                  type="submit"
                  disabled={!loginEmail.trim() || !loginPassword || isLoggingIn}
                  className="w-full py-3.5 rounded-full bg-[#FF0000] hover:bg-white disabled:opacity-40 disabled:hover:bg-[#FF0000] text-black font-black uppercase text-xs tracking-wider transition shadow-[0_0_20px_rgba(255,0,0,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoggingIn ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>AUTHENTICATING...</span>
                    </>
                  ) : (
                    <>
                      <span>LOGIN TO ARENA</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Switch to Register */}
              <div className="mt-5 pt-4 border-t border-white/10 flex flex-col gap-2.5 text-xs text-center">
                <div className="flex items-center justify-center gap-1.5 text-gray-400">
                  <span>New to Clash Arena?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setRegEmail(loginEmail);
                      setStep('REGISTER');
                    }}
                    className="font-black text-[#FF0000] hover:text-white underline underline-offset-4 decoration-[#FF0000]/60 hover:decoration-white transition cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>

                {/* Admin Login Shortcut */}
                <div className="flex items-center justify-center gap-1.5 text-xs">
                  <span className="text-gray-500">Are you an Admin?</span>
                  <button
                    type="button"
                    onClick={() => setStep('ADMIN_LOGIN')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-[#FF0000] transition cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FF0000]" />
                    <span>Admin Portal</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ========================================================================= */}
          {/* STEP 2: NEW PLAYER REGISTRATION */}
          {/* ========================================================================= */}
          {step === 'REGISTER' && (
            <motion.div
              key="register-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-[#101012] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-red-950/20 text-left relative overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setStep('LOGIN')}
                className="inline-flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-white mb-3 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>

              <div className="flex items-center gap-2 text-[#FF0000] text-xs font-black uppercase tracking-wider mb-1.5">
                <Sparkles className="w-4 h-4 text-[#FF0000]" />
                <span>NEW WARRIOR REGISTRATION</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight leading-none mb-1">
                CREATE ACCOUNT
              </h2>
              <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                Join India's Free Fire custom battle arena. 100% free with automated verification.
              </p>

              <form onSubmit={handleRegister} className="space-y-3.5">
                {/* Full Name / Player Name */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Full Name / Player Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition"
                      required
                      autoFocus
                    />
                    <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="player@gmail.com"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition"
                      required
                    />
                    <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Password (Min 6 Characters)
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none font-mono transition"
                      required
                    />
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none font-mono transition"
                      required
                    />
                    <KeyRound className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Account Standing Rule Notice */}
                <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-2 text-[11px] text-gray-400">
                  <ShieldCheck className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                  <p>
                    Account role will be automatically registered as <strong>Player</strong> with 1500 ELO standing.
                  </p>
                </div>

                {/* Submit Register Button */}
                <button
                  type="submit"
                  disabled={
                    !regFullName.trim() ||
                    !regEmail.trim() ||
                    regPassword.length < 6 ||
                    regPassword !== regConfirmPassword ||
                    isRegistering
                  }
                  className="w-full py-3.5 rounded-full bg-[#FF0000] hover:bg-white disabled:opacity-40 disabled:hover:bg-[#FF0000] text-black font-black uppercase text-xs tracking-wider transition shadow-[0_0_20px_rgba(255,0,0,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isRegistering ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>CREATING ACCOUNT...</span>
                    </>
                  ) : (
                    <>
                      <span>CREATE ACCOUNT</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Back to Login */}
              <div className="mt-5 pt-4 border-t border-white/10 text-center text-xs text-gray-400">
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => setStep('LOGIN')}
                  className="font-black text-[#FF0000] hover:text-white underline underline-offset-4 decoration-[#FF0000]/60 hover:decoration-white transition cursor-pointer"
                >
                  Login here
                </button>
              </div>
            </motion.div>
          )}

          {/* ========================================================================= */}
          {/* STEP 3: FORGOT PASSWORD */}
          {/* ========================================================================= */}
          {step === 'FORGOT_PASSWORD' && (
            <motion.div
              key="forgot-password-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-[#101012] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-red-950/20 text-left relative overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setStep('LOGIN')}
                className="inline-flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-white mb-3 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>

              <div className="flex items-center gap-2 text-[#FF0000] text-xs font-black uppercase tracking-wider mb-1.5">
                <KeyRound className="w-4 h-4" />
                <span>PASSWORD RECOVERY</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight leading-none mb-1">
                RESET PASSWORD
              </h2>
              <p className="text-xs text-gray-400 mb-5 leading-relaxed">
                Enter your registered email address to receive a secure password reset link.
              </p>

              {resetSentSuccess ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-gray-200 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-emerald-300">Password Reset Link Sent!</p>
                      <p className="text-[11px] text-gray-300 mt-1">
                        We sent a secure link to <strong className="text-white font-mono">{resetEmail}</strong>. Follow the instructions in the email to set a new password.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('LOGIN')}
                    className="w-full py-3.5 rounded-full bg-white hover:bg-[#FF0000] text-black font-black uppercase text-xs tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>RETURN TO LOGIN</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
                      Your Registered Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="player@gmail.com"
                        className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition"
                        required
                        autoFocus
                      />
                      <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!resetEmail.trim() || isSendingReset}
                    className="w-full py-3.5 rounded-full bg-[#FF0000] hover:bg-white disabled:opacity-40 disabled:hover:bg-[#FF0000] text-black font-black uppercase text-xs tracking-wider transition shadow-[0_0_20px_rgba(255,0,0,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSendingReset ? (
                      <>
                        <RotateCw className="w-4 h-4 animate-spin" />
                        <span>SENDING RESET LINK...</span>
                      </>
                    ) : (
                      <>
                        <span>SEND PASSWORD RESET LINK</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          )}

          {/* ========================================================================= */}
          {/* STEP 4: CREATE YOUR PROFILE (NEW WARRIORS) */}
          {/* ========================================================================= */}
          {step === 'PROFILE' && (
            <motion.div
              key="profile-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="bg-[#101012] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-red-950/20 text-left relative overflow-hidden"
            >
              <div className="flex items-center gap-2 text-[#FF0000] text-xs font-black uppercase tracking-wider mb-1.5">
                <User className="w-4 h-4" />
                <span>Warrior Profile Setup</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight leading-none mb-1">
                CREATE YOUR PROFILE
              </h2>
              <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                Setup your gaming identity. Free Fire UID will be verified and locked to ensure fair play in custom rooms.
              </p>

              <form onSubmit={handleCreateProfile} className="space-y-3.5">
                {/* Profile Photo Avatar with Change button */}
                <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/5">
                  <div className="relative w-16 h-16 rounded-full border-2 border-[#FF0000] overflow-hidden bg-black shrink-0">
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setIsPhotoModalOpen(true)}
                      className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white opacity-0 hover:opacity-100 transition cursor-pointer"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white uppercase tracking-wider">Profile Photo</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, or avatar snapshot</p>
                    <button
                      type="button"
                      onClick={() => setIsPhotoModalOpen(true)}
                      className="mt-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-black uppercase tracking-wider text-white transition cursor-pointer flex items-center gap-1"
                    >
                      <Camera className="w-3 h-3 text-[#F27D26]" />
                      <span>Change Photo</span>
                    </button>
                  </div>
                </div>

                {/* Username Input */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Warrior Username (IGN)
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toUpperCase())}
                    placeholder="e.g. SNIPER_GOD"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl px-4 py-2.5 text-xs font-bold uppercase text-white placeholder-gray-600 focus:outline-none font-mono"
                    required
                    autoFocus
                  />
                </div>

                {/* Free Fire UID Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Free Fire UID (8-12 Numeric Digits)
                    </label>
                    <span className="text-[9px] text-[#F27D26] font-mono flex items-center gap-0.5">
                      <Lock className="w-2.5 h-2.5" /> Locked on Save
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={12}
                    value={freeFireUid}
                    onChange={(e) => setFreeFireUid(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 582910481"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl px-4 py-2.5 text-xs font-mono font-bold text-white placeholder-gray-600 focus:outline-none"
                    required
                  />
                </div>

                {/* Bio / Battle Motto */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    Bio / Battle Motto
                  </label>
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Dum hai toh 1v1 me aao. 🎯"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none"
                  />
                </div>

                {/* Protected Role Notice */}
                <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-2 text-[11px] text-gray-400">
                  <ShieldCheck className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                  <p>
                    Your initial ELO is <strong>1500</strong> with standard <strong>Player</strong> standing. Role and verified UID cannot be modified after registration.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={!username.trim() || freeFireUid.length < 8 || isSubmittingProfile}
                  className="w-full py-3.5 rounded-full bg-[#FF0000] hover:bg-white disabled:opacity-40 text-black font-black uppercase text-xs tracking-wider transition shadow-[0_0_20px_rgba(255,0,0,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmittingProfile ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>CREATING PROFILE...</span>
                    </>
                  ) : (
                    <>
                      <span>CONTINUE TO ARENA</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          )}

          {/* ========================================================================= */}
          {/* STEP 5: SEPARATE ADMIN LOGIN PORTAL */}
          {/* ========================================================================= */}
          {step === 'ADMIN_LOGIN' && (
            <AdminLogin
              onBackToPlayerLogin={() => setStep('LOGIN')}
              onSuccess={onSuccess}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Footer Watermark */}
      <div className="w-full max-w-md mx-auto text-center z-10">
        <p className="text-[11px] text-gray-500 font-mono">
          CLASH ARENA ESPORTS • BAATO SE NAHI, GAMEPLAY SE PROVE KAR.
        </p>
      </div>

      {/* Change Photo Modal for profile setup */}
      <ChangePhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        currentAvatarUrl={avatarUrl}
        onPhotoUpdated={(newUrl) => {
          setAvatarUrl(newUrl);
          setIsPhotoModalOpen(false);
          return true;
        }}
        onShowToast={(msg, type) => showToast(msg, type)}
      />
    </div>
  );
};
