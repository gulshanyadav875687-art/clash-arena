import React, { useState } from 'react';
import { Settings, ShieldCheck, Database, RefreshCw, KeyRound, Smartphone, Bell, CheckCircle2, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminSettingsTab: React.FC = () => {
  const { currentUser, resetDemoData, showToast, logout } = useApp();
  const [autoVerifyResults, setAutoVerifyResults] = useState(false);
  const [allowScreenshotEvidence, setAllowScreenshotEvidence] = useState(true);
  const [defaultRoomPassword, setDefaultRoomPassword] = useState('clash');
  const [fairPlayWarningNotice, setFairPlayWarningNotice] = useState('Emulators strictly prohibited. Screen recording required for disputes.');

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform configurations updated successfully.', 'success');
  };

  return (
    <div className="space-y-6 text-left max-w-3xl mx-auto">
      <div>
        <h2 className="text-xl font-black uppercase text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#FF0000]" />
          <span>Platform & Match Arbiter Settings</span>
        </h2>
        <p className="text-xs text-gray-400">
          Global system controls, custom room default security policies, and arbiter access keys.
        </p>
      </div>

      <form onSubmit={handleSaveConfig} className="space-y-4">
        {/* Arbiter Identity card */}
        <div className="p-5 rounded-3xl bg-[#121212] border border-white/5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-xs font-black uppercase text-white tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#FF0000]" />
              <span>Current Arbiter Credentials</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FF0000] text-black text-[9px] font-black uppercase">
              ADMIN ROLE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[10px] text-gray-500 font-mono block">Arbiter IGN:</span>
              <span className="font-bold text-white">{currentUser.username}</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-500 font-mono block">Admin Email / Phone:</span>
              <span className="font-bold text-white">{currentUser.phoneNumber || 'admin@clasharena.gg'}</span>
            </div>
          </div>
        </div>

        {/* Custom Room Rules & Defaults */}
        <div className="p-5 rounded-3xl bg-[#121212] border border-white/5 space-y-4">
          <span className="text-xs font-black uppercase text-white tracking-wider flex items-center gap-2 border-b border-white/5 pb-2">
            <Lock className="w-4 h-4 text-[#F27D26]" />
            <span>Room Default Policies</span>
          </span>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Default Custom Room Password
            </label>
            <input
              type="text"
              value={defaultRoomPassword}
              onChange={(e) => setDefaultRoomPassword(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Global Fair-Play Notice Banner
            </label>
            <input
              type="text"
              value={fairPlayWarningNotice}
              onChange={(e) => setFairPlayWarningNotice(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 cursor-pointer">
              <span className="text-xs font-bold text-gray-300">Allow screenshot evidence uploads in dispute reports</span>
              <input
                type="checkbox"
                checked={allowScreenshotEvidence}
                onChange={(e) => setAllowScreenshotEvidence(e.target.checked)}
                className="w-4 h-4 accent-[#FF0000]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 rounded-full bg-white text-black font-black uppercase text-xs tracking-wider hover:bg-[#FF0000] hover:text-black transition cursor-pointer"
          >
            Save Room Policies
          </button>
        </div>

        {/* Database & State Reset */}
        <div className="p-5 rounded-3xl bg-[#121212] border border-red-950/30 space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-xs font-black uppercase text-white tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-red-500" />
              <span>Database & Demo Storage State</span>
            </span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Resetting test data restores initial Clash Arena custom rooms, leaderboards, and initial mock players.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={resetDemoData}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-300 hover:text-white transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>Reset Demo State</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-950/40 hover:bg-red-900 border border-red-900/50 text-xs font-bold text-red-300 hover:text-white transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Exit Arbiter Mode (Logout)</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
