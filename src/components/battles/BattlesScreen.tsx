import React, { useState } from 'react';
import { Swords, Flame, Eye, Clock, Users, ShieldCheck, CheckCircle2, Play, Sparkles, Crown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch, MatchMode } from '../../types';
import { BackButton } from '../common/BackButton';

export const BattlesScreen: React.FC = () => {
  const {
    matches,
    currentUser,
    selectedMode,
    setSelectedMode,
    openMatchDetails,
    openSpectator,
    joinMatch,
    openResultModal,
  } = useApp();

  const [subTab, setSubTab] = useState<'UPCOMING' | 'LIVE' | 'MY_MATCHES'>('UPCOMING');

  const modes: (MatchMode | 'ALL')[] = ['ALL', '1V1', '2V2', '3V3', '4V4'];

  // Filter matches based on tab & mode
  const filteredMatches = matches.filter((m) => {
    // Mode filter
    if (selectedMode !== 'ALL' && m.mode !== selectedMode) return false;

    // Sub-tab filter
    if (subTab === 'LIVE') {
      return m.status === 'LIVE';
    }
    if (subTab === 'UPCOMING') {
      return m.status === 'REGISTRATION_OPEN' || m.status === 'FULL' || m.status === 'READY';
    }
    if (subTab === 'MY_MATCHES') {
      return m.joinedPlayers.some((p) => p.userId === currentUser.id);
    }
    return true;
  });

  return (
    <div className="space-y-4 pb-20 pt-1">
      {/* Top Navigation Bar with Back Button */}
      <div className="flex items-center justify-between">
        <BackButton label="Back" />
        <div className="text-[11px] font-black uppercase tracking-widest text-neutral-400">
          Match Rooms
        </div>
      </div>

      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-teko text-3xl sm:text-4xl font-bold uppercase tracking-wider text-white leading-none">
            BATTLES <span className="text-red-500">ARENA</span>
          </h1>
          <p className="text-xs text-neutral-400 font-sans mt-0.5">
            Admin-curated competitive Free Fire custom rooms
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-red-600/20 border border-red-600/40 text-red-400 text-xs font-teko uppercase font-bold tracking-wider">
          {filteredMatches.length} Matches Found
        </span>
      </div>

      {/* Main Tabs: LIVE | UPCOMING | MY MATCHES in Bento Pill style */}
      <div className="flex justify-center p-1 rounded-full bg-[#121212] border border-white/10 max-w-md mx-auto">
        <button
          onClick={() => setSubTab('LIVE')}
          className={`flex-1 py-2 rounded-full text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'LIVE'
              ? 'bg-[#FF0000] text-black shadow-[0_0_15px_rgba(255,0,0,0.5)]'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          <span>LIVE</span>
        </button>

        <button
          onClick={() => setSubTab('UPCOMING')}
          className={`flex-1 py-2 rounded-full text-xs font-black uppercase tracking-wider transition cursor-pointer ${
            subTab === 'UPCOMING'
              ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.4)]'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          UPCOMING
        </button>

        <button
          onClick={() => setSubTab('MY_MATCHES')}
          className={`flex-1 py-2 rounded-full text-xs font-black uppercase tracking-wider transition cursor-pointer ${
            subTab === 'MY_MATCHES'
              ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.4)]'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          MY MATCHES
        </button>
      </div>

      {/* Mode Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar justify-center">
        {modes.map((mode) => {
          const isSel = selectedMode === mode;
          return (
            <button
              key={mode}
              onClick={() => setSelectedMode(mode)}
              className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer border ${
                isSel
                  ? 'bg-white/10 text-[#FF0000] border-[#FF0000]/60 shadow-[0_0_10px_rgba(255,0,0,0.3)]'
                  : 'bg-[#121212] text-gray-400 border-white/5 hover:border-white/20'
              }`}
            >
              {mode === 'ALL' ? 'ALL MODES' : mode}
            </button>
          );
        })}
      </div>

      {/* Match Cards List in Bento format */}
      <div className="space-y-3 pt-1">
        {filteredMatches.length > 0 ? (
          filteredMatches.map((match) => {
            const isJoined = match.joinedPlayers.some((p) => p.userId === currentUser.id);
            const isFull = match.joinedPlayers.length >= match.maxPlayers;
            const progressPercent = Math.min(
              100,
              Math.round((match.joinedPlayers.length / match.maxPlayers) * 100)
            );

            if (match.status === 'LIVE') {
              const playerA = match.joinedPlayers.find((p) => p.teamIndex === 0) || match.joinedPlayers[0];
              const playerB = match.joinedPlayers.find((p) => p.teamIndex === 1) || match.joinedPlayers[1];

              return (
                <div
                  key={match.id}
                  className="rounded-3xl bg-[#121212] border border-[#FF0000]/30 p-5 shadow-2xl shadow-red-950/20 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-[#FF0000] text-black text-[10px] font-black uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                        LIVE NOW
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#F27D26] text-[10px] font-bold uppercase">
                        {match.mode}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400 text-xs font-mono">
                      <Eye className="w-3.5 h-3.5 text-[#F27D26]" />
                      <span>{match.watchingCount} Watching</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between my-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-11 h-11 rounded-full border-2 border-[#FF0000] p-0.5 bg-black shrink-0">
                        <img
                          src={playerA?.avatarUrl || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100'}
                          alt="P1"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-black uppercase text-white truncate leading-tight">
                          {playerA?.username || 'Team 1'}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">⭐ {playerA?.rating || 1850}</p>
                      </div>
                    </div>

                    <span className="text-2xl font-black italic text-[#FF0000] px-3">VS</span>

                    <div className="flex items-center gap-3 flex-1 min-w-0 justify-end text-right">
                      <div className="truncate">
                        <p className="text-sm font-black uppercase text-white truncate leading-tight">
                          {playerB?.username || 'Team 2'}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">⭐ {playerB?.rating || 1765}</p>
                      </div>
                      <div className="w-11 h-11 rounded-full border-2 border-[#FF0000] p-0.5 bg-black shrink-0">
                        <img
                          src={playerB?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt="P2"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs text-gray-400 truncate max-w-[55%]">
                      {match.title}
                    </span>
                    <div className="flex items-center gap-2">
                      {isJoined && (
                        <button
                          onClick={() => openResultModal(match)}
                          className="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold uppercase hover:bg-amber-500/30 transition cursor-pointer"
                        >
                          Submit Proof
                        </button>
                      )}
                      <button
                        onClick={() => openSpectator(match)}
                        className="px-4 py-2 rounded-full bg-white hover:bg-[#FF0000] text-black font-black text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-lg active:scale-95 transition cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-black" />
                        <span>Watch</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={match.id}
                className="rounded-3xl bg-[#121212] border border-white/5 p-5 hover:border-white/15 transition"
              >
                {/* Header info */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#F27D26] text-xs font-black uppercase">
                      {match.mode}
                    </span>
                    <h3 className="text-sm font-black uppercase text-white truncate max-w-xs">
                      {match.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                      FREE ENTRY
                    </span>
                    <div className="flex items-center gap-1 text-xs text-gray-400 font-mono">
                      <Clock className="w-3.5 h-3.5 text-[#F27D26]" />
                      <span>{match.timeStr}</span>
                    </div>
                  </div>
                </div>

                {/* Slots info & Bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                    <span className="text-gray-400 flex items-center gap-1 text-[11px]">
                      <Users className="w-3.5 h-3.5 text-[#F27D26]" />
                      {match.joinedPlayers.length}/{match.maxPlayers} JOINED
                    </span>
                    <span className={isFull ? 'text-amber-400 font-bold text-[11px]' : 'text-gray-400 font-mono text-[11px]'}>
                      {isFull ? 'MATCH FULL' : `${match.maxPlayers - match.joinedPlayers.length} SLOTS OPEN`}
                    </span>
                  </div>

                  <div className="w-full h-2 bg-black rounded-full overflow-hidden border border-white/5">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFull ? 'bg-amber-500' : 'bg-gradient-to-r from-[#FF0000] to-[#F27D26]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="flex -space-x-2 overflow-hidden">
                    {match.joinedPlayers.map((p) => (
                      <img
                        key={p.userId}
                        src={p.avatarUrl}
                        alt={p.username}
                        className="inline-block h-6 w-6 rounded-full ring-2 ring-black object-cover"
                        title={p.username}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openMatchDetails(match)}
                      className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-300 hover:text-white uppercase transition cursor-pointer"
                    >
                      DETAILS
                    </button>

                    {match.status === 'COMPLETED' ? (
                      <button
                        onClick={() => openResultModal(match)}
                        className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-amber-400 text-xs font-black uppercase cursor-pointer"
                      >
                        VIEW RESULT
                      </button>
                    ) : isJoined ? (
                      <button
                        onClick={() => openMatchDetails(match)}
                        className="px-4 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 text-xs font-black uppercase flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>JOINED</span>
                      </button>
                    ) : isFull ? (
                      <button
                        disabled
                        className="px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-gray-500 text-xs font-bold uppercase cursor-not-allowed"
                      >
                        MATCH FULL
                      </button>
                    ) : (
                      <button
                        onClick={() => joinMatch(match.id)}
                        className="px-5 py-1.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black tracking-wider uppercase shadow-[0_0_15px_rgba(255,0,0,0.4)] active:scale-95 transition cursor-pointer"
                      >
                        JOIN NOW
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-3xl bg-[#121212] border border-white/5 p-8 text-center text-gray-400">
            <Swords className="w-10 h-10 text-gray-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-white">No matches found in this category.</p>
            <p className="text-xs text-gray-500 mt-1">
              Admin will schedule new {selectedMode !== 'ALL' ? selectedMode : ''} custom rooms shortly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
