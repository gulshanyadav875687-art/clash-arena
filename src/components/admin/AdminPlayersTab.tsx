import React, { useState } from 'react';
import {
  Users,
  Search,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Flame,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserProfile } from '../../types';

export const AdminPlayersTab: React.FC = () => {
  const { allUsers, adminModerateUser, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'PLAYERS' | 'ADMINS'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'WARNED' | 'BANNED'>('ALL');

  const filteredUsers = allUsers.filter((u) => {
    if (roleFilter === 'PLAYERS' && u.role !== 'PLAYER') return false;
    if (roleFilter === 'ADMINS' && u.role !== 'ADMIN') return false;
    if (statusFilter === 'BANNED' && !u.isBanned) return false;
    if (statusFilter === 'ACTIVE' && u.isBanned) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = u.username.toLowerCase().includes(q);
      const matchUid = u.freeFireUid.toLowerCase().includes(q);
      if (!matchName && !matchUid) return false;
    }
    return true;
  });

  const handleAction = (user: UserProfile, action: 'WARN' | 'SUSPEND' | 'BAN' | 'UNBAN') => {
    const notes = prompt(`Enter arbiter notes for ${action} on @${user.username}:`, 'Rule compliance check');
    if (notes !== null) {
      adminModerateUser(user.id, action, notes);
    }
  };

  return (
    <div className="space-y-4 text-left">
      {/* Search and Filters Bento */}
      <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Username or Free Fire UID..."
              className="w-full bg-black/60 border border-white/10 rounded-2xl pl-10 pr-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setRoleFilter('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                roleFilter === 'ALL' ? 'bg-white text-black shadow' : 'bg-white/5 text-gray-400'
              }`}
            >
              All Users ({allUsers.length})
            </button>
            <button
              onClick={() => setRoleFilter('PLAYERS')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                roleFilter === 'PLAYERS' ? 'bg-white text-black shadow' : 'bg-white/5 text-gray-400'
              }`}
            >
              Players ({allUsers.filter((u) => u.role === 'PLAYER').length})
            </button>
            <button
              onClick={() => setRoleFilter('ADMINS')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                roleFilter === 'ADMINS' ? 'bg-[#FF0000] text-black shadow' : 'bg-white/5 text-gray-400'
              }`}
            >
              Admins ({allUsers.filter((u) => u.role === 'ADMIN').length})
            </button>
          </div>
        </div>
      </div>

      {/* Players List Bento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredUsers.map((user) => {
          const isUserAdmin = user.role === 'ADMIN';

          return (
            <div
              key={user.id}
              className={`p-5 rounded-3xl bg-[#121212] border transition space-y-3.5 ${
                user.isBanned
                  ? 'border-red-600/40 bg-red-950/20'
                  : 'border-white/5 hover:border-white/10'
              }`}
            >
              {/* Top info */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={user.avatarUrl}
                    alt={user.username}
                    className="w-12 h-12 rounded-full object-cover border border-white/10"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white uppercase">{user.username}</span>
                      {isUserAdmin && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#FF0000] text-black text-[9px] font-black uppercase">
                          ADMIN
                        </span>
                      )}
                      {user.isBanned && (
                        <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[9px] font-black uppercase">
                          BANNED
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono mt-0.5">
                      <Lock className="w-3 h-3 text-[#F27D26]" />
                      <span>UID: <strong className="text-white">{user.freeFireUid}</strong></span>
                      <span className="text-[9px] text-emerald-400 uppercase font-black">Verified</span>
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span className="text-xs font-black text-[#F27D26] block">⭐ {user.rating} ELO</span>
                  <span className="text-[10px] text-gray-400 block">{user.winRate}% Win Rate</span>
                </div>
              </div>

              {/* Stats Bar Bento */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono p-2 rounded-2xl bg-black/40 border border-white/5">
                <div>
                  <span className="text-[10px] text-gray-400 block">Battles</span>
                  <strong className="text-white">{user.totalMatches}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">Victories</span>
                  <strong className="text-emerald-400">{user.wins}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">Streak</span>
                  <strong className="text-white">{user.winStreak}W</strong>
                </div>
              </div>

              {/* Moderation Controls (Only for non-admin players) */}
              {!isUserAdmin && (
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                  <button
                    onClick={() => handleAction(user, 'WARN')}
                    className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-amber-500/20 text-gray-400 hover:text-amber-400 text-xs font-bold uppercase transition flex items-center gap-1 cursor-pointer"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>Warn</span>
                  </button>

                  {user.isBanned ? (
                    <button
                      onClick={() => handleAction(user, 'UNBAN')}
                      className="px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-white text-black text-xs font-black uppercase transition cursor-pointer"
                    >
                      Unban Player
                    </button>
                  ) : (
                    <button
                      onClick={() => handleAction(user, 'BAN')}
                      className="px-3.5 py-1.5 rounded-full bg-red-600/20 hover:bg-red-600 border border-red-600/40 text-red-400 hover:text-white text-xs font-black uppercase transition flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3 h-3" />
                      <span>Ban</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
