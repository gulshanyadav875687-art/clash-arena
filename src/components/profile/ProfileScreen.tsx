import React, { useState } from 'react';
import {
  User,
  Trophy,
  Flame,
  ShieldCheck,
  Edit3,
  Award,
  CheckCircle2,
  Clock,
  Swords,
  MapPin,
  ExternalLink,
  Lock,
  Camera,
  UploadCloud,
  Check,
  Trash2,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChangePhotoModal } from './ChangePhotoModal';
import { BackButton } from '../common/BackButton';

export const ProfileScreen: React.FC = () => {
  const { currentUser, matches, updateProfile, showToast, logout } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [newUsername, setNewUsername] = useState(currentUser.username);
  const [newBio, setNewBio] = useState(currentUser.bio || '');

  const userMatches = matches.filter((m) =>
    m.joinedPlayers.some((p) => p.userId === currentUser.id)
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) {
      showToast('Username cannot be empty', 'error');
      return;
    }
    const success = updateProfile({
      username: newUsername.trim(),
      bio: newBio.trim(),
    });
    if (success) {
      setIsEditing(false);
      showToast('Warrior profile updated successfully!', 'success');
    }
  };

  const handlePhotoUpdated = async (newAvatarUrl: string): Promise<boolean> => {
    const success = updateProfile({ avatarUrl: newAvatarUrl });
    return success;
  };

  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <div className="space-y-4 pb-24 pt-1">
      {/* Top Navigation Bar with Back Button */}
      <div className="flex items-center justify-between">
        <BackButton label="Back" />
        <div className="text-[11px] font-black uppercase tracking-widest text-neutral-400">
          Player Profile
        </div>
      </div>

      {/* Profile Header Bento Card */}
      <div className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF0000]/10 blur-3xl rounded-full pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 relative z-10">
          {/* Avatar with Camera Trigger Overlay */}
          <div className="relative group cursor-pointer" onClick={() => setIsPhotoModalOpen(true)}>
            <div className="relative">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.username}
                className="w-22 h-22 sm:w-26 sm:h-26 rounded-full object-cover border-2 border-[#FF0000] shadow-[0_0_20px_rgba(255,0,0,0.3)] transition-transform group-hover:scale-102"
              />
              {/* Hover / Tap Camera Overlay */}
              <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-200">
                <Camera className="w-6 h-6 text-[#FF0000]" />
                <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Change</span>
              </div>
            </div>

            {/* Quick Badge / Camera Pill */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsPhotoModalOpen(true);
              }}
              title="Change Profile Photo"
              className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-[#FF0000] hover:bg-white text-black shadow-lg transition-all cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Info & Actions */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white leading-none">
                    {currentUser.username}
                  </h1>
                  {isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FF0000] text-black text-[10px] uppercase font-black">
                      ADMIN ARBITER
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-2 mt-1.5 flex-wrap">
                  <div className="text-xs text-gray-300 font-mono flex items-center gap-1.5 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                    <Lock className="w-3 h-3 text-[#F27D26]" />
                    <span>FF UID: <strong className="text-[#F27D26]">{currentUser.freeFireUid}</strong></span>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-400 font-black px-1.5 py-0.2 rounded-full uppercase">Verified & Locked</span>
                  </div>
                </div>

                {currentUser.bio && (
                  <p className="text-xs text-gray-400 mt-2 italic font-sans max-w-md">
                    "{currentUser.bio}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center sm:justify-end gap-2 flex-wrap">
                <button
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-xs font-bold text-gray-300 hover:text-white transition cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#FF0000]" />
                  <span>Change Photo</span>
                </button>

                <button
                  onClick={() => {
                    setIsEditing(!isEditing);
                    setNewUsername(currentUser.username);
                    setNewBio(currentUser.bio || '');
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-xs font-bold text-gray-300 hover:text-white transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
                </button>
              </div>
            </div>

            {/* Quick Badges */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3.5">
              <span className="px-3 py-1 rounded-full bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] text-xs font-mono font-bold flex items-center gap-1">
                ⭐ {currentUser.rating} ELO Rating
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-emerald-400" />
                {currentUser.winStreak} Win Streak
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 text-xs font-mono">
                {currentUser.winRate}% Win Rate
              </span>
            </div>
          </div>
        </div>

        {/* Edit Form Drawer */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-5 pt-4 border-t border-white/5 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-[#FF0000]" />
                <span>Edit Profile Details</span>
              </span>

              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(true)}
                className="text-xs text-[#FF0000] hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Change Photo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                  Warrior Username
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-[#FF0000]"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1 flex items-center justify-between">
                  <span>Free Fire UID</span>
                  <span className="text-[9px] text-[#F27D26] font-mono flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> Non-editable (Verified)
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={currentUser.freeFireUid}
                    disabled
                    className="w-full bg-black/30 border border-white/5 rounded-xl px-3 py-2 text-xs text-gray-400 font-mono cursor-not-allowed select-none opacity-80"
                  />
                  <Lock className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-2.5" />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Bio / Battle Slogan
              </label>
              <textarea
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
                placeholder="Share your Free Fire specialties (e.g. AWM Specialist, 1v1 Rusher)"
                rows={2}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF0000] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </form>
        )}
      </div>

      {/* Stats Summary Bento Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Total Battles</p>
          <p className="text-2xl sm:text-3xl font-black text-white mt-1">{currentUser.totalMatches}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Victories</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{currentUser.wins}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Defeats</p>
          <p className="text-2xl sm:text-3xl font-black text-[#FF0000] mt-1">{currentUser.losses}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Win Rate</p>
          <p className="text-2xl sm:text-3xl font-black text-[#F27D26] mt-1">{currentUser.winRate}%</p>
        </div>
      </div>

      {/* Badges / Achievements Bento Card */}
      <div className="p-5 rounded-3xl bg-[#121212] border border-white/5">
        <h3 className="text-sm font-black uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-[#F27D26]" />
          <span>ARENA ACHIEVEMENTS</span>
        </h3>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-center">
            <span className="text-xl">🎯</span>
            <p className="text-xs font-black uppercase text-white mt-1 leading-tight">Headshot God</p>
            <p className="text-[10px] text-gray-400 font-mono">1v1 Master</p>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-center">
            <span className="text-xl">🔥</span>
            <p className="text-xs font-black uppercase text-white mt-1 leading-tight">5x Win Streak</p>
            <p className="text-[10px] text-gray-400 font-mono">Unstoppable</p>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-center">
            <span className="text-xl">🛡️</span>
            <p className="text-xs font-black uppercase text-white mt-1 leading-tight">Fair Play 100%</p>
            <p className="text-[10px] text-gray-400 font-mono">Verified Arbiter</p>
          </div>
        </div>
      </div>

      {/* Match History List */}
      <div className="space-y-3">
        <h3 className="text-sm font-black uppercase tracking-wider text-white">
          MY BATTLE HISTORY ({userMatches.length})
        </h3>

        {userMatches.length > 0 ? (
          userMatches.map((m) => (
            <div
              key={m.id}
              className="p-4 rounded-3xl bg-[#121212] border border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10">
                  <Swords className="w-4 h-4 text-[#FF0000]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-white leading-none">
                      {m.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-mono text-[#F27D26]">
                      {m.mode}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-mono mt-1">
                    {m.dateStr} • {m.timeStr}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`text-[10px] uppercase font-black px-2.5 py-1 rounded-full ${
                    m.status === 'COMPLETED'
                      ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30'
                      : m.status === 'LIVE'
                      ? 'bg-[#FF0000] text-black animate-pulse'
                      : 'bg-white/5 text-gray-300'
                  }`}
                >
                  {m.status === 'REGISTRATION_OPEN' ? 'REGISTERED' : m.status}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="p-6 rounded-3xl bg-[#121212] border border-white/5 text-center text-gray-400 text-xs">
            No registered custom matches yet. Join an upcoming room in the Battles arena!
          </div>
        )}
      </div>

      {/* Account Session & Logout */}
      <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
        <div>
          <p className="text-xs font-bold text-white">Active Session</p>
          <p className="text-[10px] text-gray-400 font-mono">
            Phone: {currentUser.phoneNumber || '+91 98765 43210'} • Role: <strong className="text-[#FF0000] uppercase font-black">{currentUser.role}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-950/30 hover:bg-red-900/50 border border-red-900/40 text-xs font-bold text-red-300 hover:text-white transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Change Profile Photo Modal */}
      <ChangePhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        currentAvatarUrl={currentUser.avatarUrl}
        onPhotoUpdated={handlePhotoUpdated}
        onShowToast={showToast}
      />
    </div>
  );
};
