import React, { useState } from 'react';
import { Bell, Shield, Smartphone, Monitor, UserCheck, HelpCircle, Flame, Crown, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../common/BrandLogo';

export const AppHeader: React.FC = () => {
  const {
    currentUser,
    notifications,
    setActiveTab,
    activeTab,
    setActiveModal,
    isMobileFrame,
    setIsMobileFrame,
    switchUser,
    allUsers,
  } = useApp();

  const [showUserMenu, setShowUserMenu] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-xl border-b border-white/10 px-4 py-3 transition-all">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Brand Identity matching Bento Theme */}
        <div
          onClick={() => setActiveTab('home')}
          className="flex flex-col cursor-pointer group select-none text-left"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tighter text-[#FF0000] italic leading-none group-hover:opacity-90 transition">
              CLASH ARENA
            </h1>
            {isAdmin && (
              <span className="px-2 py-0.5 rounded-full bg-[#FF0000] text-black font-black text-[10px] uppercase tracking-wider">
                ADMIN
              </span>
            )}
          </div>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.4em] font-bold text-[#F27D26] mt-0.5">
            Baato se nahi, gameplay se prove kar.
          </p>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Documentation & Architecture Guide */}
          <button
            onClick={() => setActiveModal('SETUP_GUIDE')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-gray-300 hover:text-white transition"
            title="View Firebase setup & Android APK docs"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#F27D26]" />
            <span className="hidden md:inline">Docs</span>
          </button>

          {/* Quick Role / User Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 hover:border-[#FF0000]/60 transition cursor-pointer text-left"
            >
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-mono text-gray-500 leading-none">
                  UID: {currentUser.freeFireUid}
                </span>
                <span className="font-bold text-xs text-white leading-tight">
                  {currentUser.username}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-[#FF0000] bg-[#121212] overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.username}
                  className="w-full h-full object-cover"
                />
              </div>
            </button>

            {/* User switch popup */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-3xl bg-[#121212] border border-white/10 shadow-2xl p-3 z-50 animate-in fade-in zoom-95">
                <div className="px-2 py-1.5 border-b border-white/10 mb-2">
                  <p className="text-[10px] uppercase font-black tracking-widest text-[#F27D26]">
                    Switch Active Persona (Demo)
                  </p>
                </div>
                <div className="max-h-60 overflow-y-auto flex flex-col gap-1.5">
                  {allUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u.id);
                        setShowUserMenu(false);
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-2xl text-left transition ${
                        u.id === currentUser.id
                          ? 'bg-[#FF0000]/15 border border-[#FF0000]/50 text-white'
                          : 'bg-white/5 border border-white/5 hover:bg-white/10 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <img src={u.avatarUrl} alt={u.username} className="w-7 h-7 rounded-full object-cover border border-white/20" />
                        <div className="truncate">
                          <p className="text-xs font-black uppercase tracking-tight truncate leading-tight text-white">{u.username}</p>
                          <p className="text-[10px] text-gray-400 font-mono">UID: {u.freeFireUid}</p>
                        </div>
                      </div>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ${
                          u.role === 'ADMIN'
                            ? 'bg-[#FF0000] text-black'
                            : 'bg-white/10 text-[#F27D26]'
                        }`}
                      >
                        {u.role === 'ADMIN' ? 'ADMIN' : `⭐ ${u.rating}`}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-2 mt-2 border-t border-white/10 flex justify-between">
                  <button
                    onClick={() => {
                      setActiveModal('AUTH');
                      setShowUserMenu(false);
                    }}
                    className="text-[11px] text-[#FF0000] hover:text-white font-bold px-2 py-1 transition"
                  >
                    + Register New Player
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <button
            onClick={() => setActiveModal('NOTIFICATIONS')}
            className="relative p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF0000] text-black text-[10px] font-black rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Rules icon */}
          <button
            onClick={() => setActiveModal('RULES')}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer hidden xs:flex"
            title="Custom Room Fair Play Rules"
          >
            <Shield className="w-4 h-4 text-gray-400" />
          </button>

          {/* Mobile Shell Frame Toggle */}
          <button
            onClick={() => setIsMobileFrame(!isMobileFrame)}
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer"
            title="Toggle Device Frame view"
          >
            {isMobileFrame ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5 text-[#FF0000]" />}
            <span>{isMobileFrame ? 'Expand' : 'Mobile'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
