import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SplashScreen } from './components/splash/SplashScreen';
import { OnboardingScreen } from './components/onboarding/OnboardingScreen';
import { PhoneAuthScreen } from './components/auth/PhoneAuthScreen';
import { AppHeader } from './components/layout/AppHeader';
import { BottomNav } from './components/layout/BottomNav';
import { HomeScreen } from './components/home/HomeScreen';
import { BattlesScreen } from './components/battles/BattlesScreen';
import { ModeSelectModal } from './components/battles/ModeSelectModal';
import { MatchDetailsModal } from './components/battles/MatchDetailsModal';
import { MatchLiveScreen } from './components/spectator/MatchLiveScreen';
import { MatchResultModal } from './components/results/MatchResultModal';
import { DisputeModal } from './components/results/DisputeModal';
import { RankingsScreen } from './components/rankings/RankingsScreen';
import { ClipsScreen } from './components/clips/ClipsScreen';
import { ProfileScreen } from './components/profile/ProfileScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { NotificationsModal } from './components/notifications/NotificationsModal';
import { RulesModal } from './components/rules/RulesModal';
import { AuthModal } from './components/auth/AuthModal';
import { SetupGuideModal } from './components/docs/SetupGuideModal';
import { PlayerProfileModal } from './components/profile/PlayerProfileModal';

const AppContent: React.FC = () => {
  const { activeTab, activeModal, viewingPlayer, toast, isMobileFrame, isAuthenticated } = useApp();
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const handleSplashFinish = () => {
    setShowSplash(false);
    const hasSeenOnboarding = localStorage.getItem('clash_arena_onboarding_seen');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  };

  const handleOnboardingFinish = () => {
    localStorage.setItem('clash_arena_onboarding_seen', 'true');
    setShowOnboarding(false);
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} onComplete={handleSplashFinish} />;
  }

  if (showOnboarding) {
    return <OnboardingScreen onFinish={handleOnboardingFinish} />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-start antialiased selection:bg-[#FF0000] selection:text-white font-sans">
      {/* Outer Shell / Device Frame Wrapper */}
      <div
        className={`w-full transition-all duration-300 ${
          isMobileFrame
            ? 'max-w-[430px] min-h-[92vh] my-4 rounded-[40px] border-[6px] border-[#222222] shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden bg-[#050505] relative'
            : 'max-w-5xl mx-auto min-h-screen bg-[#050505]'
        }`}
      >
        {/* Mobile Device Simulated Top Notch / Status Bar */}
        {isMobileFrame && (
          <div className="w-full bg-[#080808] px-6 py-2 flex items-center justify-between text-[11px] font-mono text-gray-500 select-none border-b border-white/5">
            <span>09:41</span>
            <div className="w-20 h-4 bg-[#161616] rounded-full mx-auto" />
            <div className="flex items-center gap-1.5">
              <span>5G</span>
              <div className="w-4 h-2 rounded-sm border border-gray-500 p-0.5">
                <div className="w-full h-full bg-emerald-500 rounded-xs" />
              </div>
            </div>
          </div>
        )}

        {/* Conditional Auth Gate */}
        {!isAuthenticated ? (
          <PhoneAuthScreen />
        ) : (
          <>
            {/* Global App Header */}
            <AppHeader />

            {/* Main Tab Content Viewport */}
            <main className="px-4 pt-3 pb-6">
              {activeTab === 'home' && <HomeScreen />}
              {activeTab === 'battles' && <BattlesScreen />}
              {activeTab === 'rankings' && <RankingsScreen />}
              {activeTab === 'clips' && <ClipsScreen />}
              {activeTab === 'profile' && <ProfileScreen />}
              {activeTab === 'admin' && <AdminDashboard />}
            </main>

            {/* Bottom Persistent Navigation */}
            <BottomNav />
          </>
        )}

        {/* Global Modals */}
        {activeModal === 'MODE_SELECT' && <ModeSelectModal />}
        {activeModal === 'MATCH_DETAILS' && <MatchDetailsModal />}
        {(activeModal === 'SPECTATE_MATCH' || activeModal === 'LIVE_SPECTATOR') && <MatchLiveScreen />}
        {(activeModal === 'RESULT_VERIFICATION' || activeModal === 'MATCH_RESULT') && <MatchResultModal />}
        {activeModal === 'DISPUTE_MATCH' && <DisputeModal />}
        {activeModal === 'NOTIFICATIONS' && <NotificationsModal />}
        {activeModal === 'RULES' && <RulesModal />}
        {activeModal === 'AUTH' && <AuthModal />}
        {activeModal === 'SETUP_GUIDE' && <SetupGuideModal />}
        {viewingPlayer && <PlayerProfileModal />}

        {/* Global Toast Alert Pill */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
            <div
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider shadow-2xl flex items-center gap-2 border ${
                toast.type === 'error'
                  ? 'bg-red-950/90 border-[#FF0000] text-red-200'
                  : toast.type === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
                  : 'bg-[#121212] border-white/10 text-white'
              }`}
            >
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
