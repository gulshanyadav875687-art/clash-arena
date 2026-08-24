import React, { useState } from 'react';
import {
  Swords,
  Play,
  CheckCircle2,
  XCircle,
  Key,
  Users,
  Clock,
  Radio,
  Trash2,
  Edit,
  Eye,
  Search,
  UserX,
  Lock,
  PlusCircle,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch, MatchMode, MatchStatus } from '../../types';

interface Props {
  onCreateClick: () => void;
  onEditCredentials: (match: CustomMatch) => void;
  onEditMatch: (match: CustomMatch) => void;
}

export const AdminMatchesTab: React.FC<Props> = ({
  onCreateClick,
  onEditCredentials,
  onEditMatch,
}) => {
  const {
    matches,
    adminUpdateMatchStatus,
    adminRemovePlayer,
    adminCancelMatch,
    adminDeleteMatch,
    openSpectator,
    openResultModal,
    showToast,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const filteredMatches = matches.filter((m) => {
    if (statusFilter !== 'ALL' && m.status !== statusFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = m.title.toLowerCase().includes(q);
      const matchMode = m.mode.toLowerCase().includes(q);
      const matchRoom = (m.customRoomId || '').includes(q);
      const hasPlayer = m.joinedPlayers.some((p) => p.username.toLowerCase().includes(q) || p.freeFireUid.includes(q));
      if (!matchTitle && !matchMode && !matchRoom && !hasPlayer) return false;
    }
    return true;
  });

  const getStatusBadge = (status: MatchStatus) => {
    switch (status) {
      case 'LIVE':
        return 'bg-[#FF0000] text-black font-black animate-pulse';
      case 'REGISTRATION_OPEN':
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
      case 'FULL':
        return 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40';
      case 'READY':
        return 'bg-amber-500/20 text-amber-300 border border-amber-500/40';
      case 'COMPLETED':
        return 'bg-white/10 text-gray-300';
      case 'CANCELLED':
        return 'bg-red-950/60 text-red-400 border border-red-900/60';
      case 'DRAFT':
        return 'bg-gray-800 text-gray-400';
      default:
        return 'bg-white/5 text-gray-300';
    }
  };

  return (
    <div className="space-y-4 text-left">
      {/* Filter & Search Bar Bento */}
      <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, mode, UID, room..."
              className="w-full bg-black/60 border border-white/10 rounded-2xl pl-10 pr-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <button
            onClick={onCreateClick}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Create Custom Match</span>
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'ALL', label: `All (${matches.length})` },
            { id: 'LIVE', label: `Live (${matches.filter((m) => m.status === 'LIVE').length})` },
            { id: 'REGISTRATION_OPEN', label: `Open (${matches.filter((m) => m.status === 'REGISTRATION_OPEN').length})` },
            { id: 'FULL', label: `Full (${matches.filter((m) => m.status === 'FULL').length})` },
            { id: 'READY', label: `Ready (${matches.filter((m) => m.status === 'READY').length})` },
            { id: 'COMPLETED', label: `Completed (${matches.filter((m) => m.status === 'COMPLETED').length})` },
            { id: 'DRAFT', label: `Draft (${matches.filter((m) => m.status === 'DRAFT').length})` },
            { id: 'CANCELLED', label: `Cancelled (${matches.filter((m) => m.status === 'CANCELLED').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-white text-black shadow'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Match Cards List */}
      {filteredMatches.length > 0 ? (
        <div className="space-y-3.5">
          {filteredMatches.map((m) => {
            const isLive = m.status === 'LIVE';
            const isCompleted = m.status === 'COMPLETED';
            const isCancelled = m.status === 'CANCELLED';
            const isExpanded = expandedMatchId === m.id;

            const teamA = m.joinedPlayers.filter((p) => p.teamIndex === 0);
            const teamB = m.joinedPlayers.filter((p) => p.teamIndex === 1);

            return (
              <div
                key={m.id}
                className="p-5 rounded-3xl bg-[#121212] border border-white/5 hover:border-white/10 transition space-y-3.5"
              >
                {/* Top Row: Title + Mode + Status */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF0000]/20 border border-[#FF0000]/40 text-[#FF0000] text-xs font-black uppercase">
                      {m.mode}
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-tight">
                      {m.title}
                    </h3>
                  </div>

                  <span className={`px-3 py-0.5 rounded-full text-[10px] uppercase font-black ${getStatusBadge(m.status)}`}>
                    {m.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Meta details Bento Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">Slots</span>
                    <span className="font-bold text-white">
                      {m.joinedPlayers.length} / {m.maxPlayers} Joined
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">Schedule</span>
                    <span className="text-gray-300">
                      {m.dateStr} • {m.timeStr}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">FF Room ID</span>
                    <span className="text-[#F27D26] font-bold">
                      {m.customRoomId || 'Not Configured'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">Password</span>
                    <span className="text-gray-300">{m.customRoomPassword || 'clash'}</span>
                  </div>
                </div>

                {/* Expand Players & Rosters Toggle */}
                <div>
                  <button
                    onClick={() => setExpandedMatchId(isExpanded ? null : m.id)}
                    className="text-xs font-bold text-gray-400 hover:text-white flex items-center gap-1.5 cursor-pointer py-1"
                  >
                    <Users className="w-3.5 h-3.5 text-[#F27D26]" />
                    <span>
                      Rosters ({m.joinedPlayers.length} / {m.maxPlayers} Players)
                    </span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {isExpanded && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-white/5">
                      {/* Team A */}
                      <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <div className="flex items-center justify-between text-xs font-black text-[#FF0000] uppercase">
                          <span>Team A ({teamA.length} / {m.maxPlayers / 2})</span>
                        </div>
                        {teamA.length > 0 ? (
                          teamA.map((p) => (
                            <div
                              key={p.userId}
                              className="p-2 rounded-xl bg-white/5 flex items-center justify-between text-xs text-white font-mono"
                            >
                              <div>
                                <span className="font-bold text-white block">{p.username}</span>
                                <span className="text-[10px] text-gray-400">UID: {p.freeFireUid} • Rating: {p.rating}</span>
                              </div>
                              {!isCompleted && (
                                <button
                                  onClick={() => adminRemovePlayer(m.id, p.userId)}
                                  className="p-1 rounded-lg text-gray-400 hover:text-[#FF0000] hover:bg-white/5 transition cursor-pointer"
                                  title="Kick Player"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-[10px] text-gray-500 italic">No players joined Team A yet</p>
                        )}
                      </div>

                      {/* Team B */}
                      <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <div className="flex items-center justify-between text-xs font-black text-[#F27D26] uppercase">
                          <span>Team B ({teamB.length} / {m.maxPlayers / 2})</span>
                        </div>
                        {teamB.length > 0 ? (
                          teamB.map((p) => (
                            <div
                              key={p.userId}
                              className="p-2 rounded-xl bg-white/5 flex items-center justify-between text-xs text-white font-mono"
                            >
                              <div>
                                <span className="font-bold text-white block">{p.username}</span>
                                <span className="text-[10px] text-gray-400">UID: {p.freeFireUid} • Rating: {p.rating}</span>
                              </div>
                              {!isCompleted && (
                                <button
                                  onClick={() => adminRemovePlayer(m.id, p.userId)}
                                  className="p-1 rounded-lg text-gray-400 hover:text-[#FF0000] hover:bg-white/5 transition cursor-pointer"
                                  title="Kick Player"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-[10px] text-gray-500 italic">No players joined Team B yet</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Admin Lifecycle Action Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Set Room Credentials */}
                    <button
                      onClick={() => onEditCredentials(m)}
                      className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-300 hover:text-white flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Key className="w-3.5 h-3.5 text-[#F27D26]" />
                      <span>{m.customRoomId ? 'Edit Room ID' : '+ Set Room ID'}</span>
                    </button>

                    {/* Edit Match */}
                    <button
                      onClick={() => onEditMatch(m)}
                      className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-300 hover:text-white flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Edit className="w-3.5 h-3.5 text-gray-400" />
                      <span>Edit</span>
                    </button>

                    {isLive && (
                      <button
                        onClick={() => openSpectator(m)}
                        className="px-3 py-1.5 rounded-full bg-red-950/60 border border-red-600/40 text-xs font-bold text-[#FF0000] flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Spectate</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Publish / Open Reg */}
                    {m.status === 'DRAFT' && (
                      <button
                        onClick={() => adminUpdateMatchStatus(m.id, 'REGISTRATION_OPEN')}
                        className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md"
                      >
                        Open Registration
                      </button>
                    )}

                    {/* Close Reg / Ready */}
                    {m.status === 'REGISTRATION_OPEN' && (
                      <button
                        onClick={() => adminUpdateMatchStatus(m.id, 'READY')}
                        className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs font-bold uppercase transition cursor-pointer"
                      >
                        Set Ready
                      </button>
                    )}

                    {/* Start Match / Set LIVE */}
                    {!isLive && !isCompleted && !isCancelled && (
                      <button
                        onClick={() => {
                          if (!m.customRoomId) {
                            showToast('Tip: Ensure Room ID is configured before starting', 'info');
                          }
                          adminUpdateMatchStatus(m.id, 'LIVE');
                        }}
                        className="px-4 py-1.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shadow-[0_0_12px_rgba(255,0,0,0.4)]"
                      >
                        <Play className="w-3.5 h-3.5 fill-black" />
                        <span>Start LIVE</span>
                      </button>
                    )}

                    {/* Verify Result */}
                    {isLive && (
                      <button
                        onClick={() => openResultModal(m)}
                        className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-white text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shadow-md"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify Result</span>
                      </button>
                    )}

                    {/* Cancel Match */}
                    {!isCompleted && !isCancelled && (
                      <button
                        onClick={() => {
                          if (confirm(`Cancel match "${m.title}"? Joined players will be notified.`)) {
                            adminCancelMatch(m.id);
                          }
                        }}
                        className="p-1.5 rounded-full bg-white/5 hover:bg-red-950/80 border border-white/5 text-gray-400 hover:text-[#FF0000] transition cursor-pointer"
                        title="Cancel Match"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}

                    {/* Delete Match */}
                    <button
                      onClick={() => {
                        if (confirm(`Permanently delete match "${m.title}"?`)) {
                          adminDeleteMatch(m.id);
                        }
                      }}
                      className="p-1.5 rounded-full bg-white/5 hover:bg-red-950/80 border border-white/5 text-gray-400 hover:text-[#FF0000] transition cursor-pointer"
                      title="Delete Match"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl bg-[#121212] border border-white/5 text-gray-400 text-xs">
          No matches found matching the criteria. Click "+ Create Custom Match" to publish a new room.
        </div>
      )}
    </div>
  );
};
