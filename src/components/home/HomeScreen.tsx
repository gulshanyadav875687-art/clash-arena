import React from 'react';
import { motion } from 'motion/react';
import { Swords, Flame, Crown, Eye, Trophy, ArrowRight, ShieldCheck, Clock, Users, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MatchMode, CustomMatch } from '../../types';

export const HomeScreen: React.FC = () => {
  const {
    matches,
    rankings,
    currentUser,
    setActiveTab,
    setSelectedMode,
    openMatchDetails,
    openSpectator,
    joinMatch,
    setActiveModal,
  } = useApp();

  const liveMatches = matches.filter((m) => m.status === 'LIVE');
  const featuredLiveMatch = liveMatches[0] || matches[0];
  const upcomingMatches = matches.filter(
    (m) => m.status === 'REGISTRATION_OPEN' || m.status === 'FULL' || m.status === 'READY'
  );

  const topRankedPlayers = [...rankings].sort((a, b) => b.rating - a.rating).slice(0, 3);

  const handleModeClick = (mode: MatchMode) => {
    setSelectedMode(mode);
    setActiveTab('battles');
  };

  const handleChallengeNow = () => {
    setSelectedMode('ALL');
    setActiveTab('battles');
  };

  const p1 = featuredLiveMatch?.joinedPlayers?.find((p) => p.teamIndex === 0) || featuredLiveMatch?.joinedPlayers?.[0];
  const p2 = featuredLiveMatch?.joinedPlayers?.find((p) => p.teamIndex === 1) || featuredLiveMatch?.joinedPlayers?.[1];

  return (
    <div className="space-y-4 pb-20 pt-1">
      {/* Bento Grid System Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* 1. Hero Bento Tile (7 cols on desktop) */}
        <div className="md:col-span-7 bg-gradient-to-br from-[#141414] to-[#0A0A0A] rounded-3xl p-6 sm:p-8 border border-white/5 relative flex flex-col justify-between overflow-hidden shadow-2xl shadow-red-950/20 min-h-[260px]">
          {/* Ambient red glow */}
          <div className="absolute -right-10 -top-10 w-72 h-72 bg-red-600/10 blur-[100px] pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-orange-600/10 blur-[90px] pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#F27D26] text-[10px] font-black uppercase tracking-wider mb-3">
              <Flame className="w-3.5 h-3.5 fill-[#F27D26] text-[#F27D26]" />
              <span>Admin Free Fire Custom Room Arena</span>
            </div>

            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter italic leading-none text-white mb-2">
              DUM HAI <br />
              <span className="text-[#FF0000]">TOH AA.</span>
            </h2>

            <p className="text-gray-400 text-xs sm:text-sm max-w-sm mt-2 font-medium">
              Pure competitive custom matches. 100% free entry. Admin verified rooms and instant Elo leaderboard updates.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 relative z-10">
            <button
              onClick={handleChallengeNow}
              className="px-6 sm:px-8 py-3 bg-[#FF0000] text-black font-black uppercase text-xs sm:text-sm rounded-full hover:bg-white transition-all shadow-[0_0_20px_rgba(255,0,0,0.5)] active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <span>Challenge Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveModal('RULES')}
              className="px-6 py-3 border border-white/20 text-white font-bold uppercase text-xs sm:text-sm rounded-full hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
              <span>Fair Play Rules</span>
            </button>
          </div>
        </div>

        {/* 2. Top Rankings Bento Tile (5 cols on desktop) */}
        <div className="md:col-span-5 bg-[#121212] rounded-3xl p-5 sm:p-6 border border-white/5 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 text-white">
              <span className="w-2 h-2 bg-[#F27D26] rounded-full animate-pulse"></span>
              Top Rankings
            </h3>
            <button
              onClick={() => setActiveTab('rankings')}
              className="text-[10px] font-black tracking-widest text-gray-500 hover:text-white uppercase transition cursor-pointer"
            >
              VIEW ALL →
            </button>
          </div>

          {/* Ranking list items */}
          {topRankedPlayers.length > 0 ? (
            <div className="space-y-2.5">
              {topRankedPlayers.map((player, idx) => (
                <div
                  key={player.userId}
                  onClick={() => setActiveTab('rankings')}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/8 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-black text-sm w-4 text-center ${
                        idx === 0 ? 'text-[#F27D26]' : 'text-gray-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <img
                      src={player.avatarUrl}
                      alt={player.username}
                      className="w-8 h-8 rounded-full object-cover border border-white/10"
                    />
                    <div>
                      <p className="font-bold text-xs uppercase tracking-tight text-white leading-tight">
                        {player.username}
                      </p>
                      <p className="text-[10px] text-gray-500 font-mono">⭐ {player.rating} ELO</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-[#FF0000]">
                      {player.winRate}% WR
                    </span>
                    <p className="text-[9px] text-gray-500 font-mono">{player.wins} Wins</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-gray-500">
              <p className="font-bold uppercase text-gray-400">No ranked players yet</p>
              <p className="text-[10px] mt-1 text-gray-600">Register to be the first on the leaderboard</p>
            </div>
          )}
        </div>

        {/* 3. Current Battle / Live Match Bento Tile (4 cols on desktop) */}
        <div className="md:col-span-4 bg-[#121212] rounded-3xl p-5 sm:p-6 border border-[#FF0000]/30 flex flex-col justify-between relative overflow-hidden shadow-xl shadow-red-950/10">
          <div className="absolute top-4 right-4 bg-[#FF0000] text-black px-2 py-0.5 rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
            {featuredLiveMatch ? (featuredLiveMatch.status === 'LIVE' ? 'LIVE' : 'UPCOMING') : 'WAITING'}
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-4">
              Featured Match
            </h3>

            {featuredLiveMatch ? (
              /* Duel Players */
              <div className="flex items-center justify-around my-2 py-2">
                {/* Player 1 */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-full border-2 border-[#FF0000] p-0.5 overflow-hidden bg-black">
                    <img
                      src={p1?.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=slot1'}
                      alt="Player 1"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <span className="font-bold text-xs text-white uppercase mt-1.5 truncate max-w-[80px]">
                    {p1?.username || 'Team 1'}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">⭐ {p1?.rating || 1500}</span>
                </div>

                {/* VS */}
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-black italic text-[#FF0000] tracking-tighter">
                    VS
                  </span>
                  <span className="text-[10px] font-bold text-[#F27D26] uppercase mt-0.5">
                    {featuredLiveMatch.mode}
                  </span>
                </div>

                {/* Player 2 */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-full border-2 border-[#FF0000] p-0.5 overflow-hidden bg-black">
                    <img
                      src={p2?.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=slot2'}
                      alt="Player 2"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <span className="font-bold text-xs text-white uppercase mt-1.5 truncate max-w-[80px]">
                    {p2?.username || 'Team 2'}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">⭐ {p2?.rating || 1500}</span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-gray-500">
                <p className="font-bold uppercase text-gray-400">No active matches</p>
                <p className="text-[10px] mt-1 text-gray-600">Admin will schedule new custom matches soon</p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 mt-4">
            {featuredLiveMatch ? (
              <>
                <div className="bg-white/5 w-full rounded-2xl p-2.5 text-center text-xs font-mono text-gray-400 flex items-center justify-center gap-1.5 border border-white/5">
                  <Eye className="w-3.5 h-3.5 text-[#F27D26]" />
                  <span>{featuredLiveMatch.watchingCount || 0} Watching Stream</span>
                </div>

                <button
                  onClick={() => openSpectator(featuredLiveMatch)}
                  className="w-full py-3 bg-white text-black font-black uppercase text-xs tracking-wider rounded-2xl hover:bg-[#FF0000] hover:text-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Enter Spectator</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setSelectedMode('ALL');
                  setActiveTab('battles');
                }}
                className="w-full py-3 bg-[#FF0000] text-black font-black uppercase text-xs tracking-wider rounded-2xl hover:bg-white transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
              >
                <span>View All Battles</span>
              </button>
            )}
          </div>
        </div>

        {/* 4. Battle Modes Bento Tile (3 cols on desktop) */}
        <div className="md:col-span-3 bg-[#121212] rounded-3xl p-5 sm:p-6 border border-white/5 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-white">
              Battle Modes
            </h3>
            <button
              onClick={() => setActiveModal('MODE_SELECT')}
              className="text-[10px] text-gray-500 hover:text-white uppercase font-bold"
            >
              ALL
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 flex-1">
            <div
              onClick={() => handleModeClick('1V1')}
              className="bg-red-950/20 border border-red-600/30 rounded-2xl p-3 flex flex-col items-center justify-center group cursor-pointer hover:bg-red-600/20 transition-all text-center"
            >
              <span className="text-2xl font-black italic text-[#FF0000]">1v1</span>
              <span className="text-[10px] uppercase font-bold text-gray-400 mt-0.5">Duel</span>
            </div>

            <div
              onClick={() => handleModeClick('2V2')}
              className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col items-center justify-center group cursor-pointer hover:bg-white/10 transition-all text-center"
            >
              <span className="text-2xl font-black italic text-white group-hover:text-[#F27D26] transition-colors">
                2v2
              </span>
              <span className="text-[10px] uppercase font-bold text-gray-400 mt-0.5">Duo</span>
            </div>

            <div
              onClick={() => handleModeClick('3V3')}
              className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col items-center justify-center group cursor-pointer hover:bg-white/10 transition-all text-center"
            >
              <span className="text-2xl font-black italic text-white group-hover:text-purple-400 transition-colors">
                3v3
              </span>
              <span className="text-[10px] uppercase font-bold text-gray-400 mt-0.5">Trio</span>
            </div>

            <div
              onClick={() => handleModeClick('4V4')}
              className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col items-center justify-center group cursor-pointer hover:bg-white/10 transition-all text-center"
            >
              <span className="text-2xl font-black italic text-white group-hover:text-amber-400 transition-colors">
                4v4
              </span>
              <span className="text-[10px] uppercase font-bold text-gray-400 mt-0.5">Squad</span>
            </div>
          </div>
        </div>

        {/* 5. Upcoming Matches Bento Tile (5 cols on desktop) */}
        <div className="md:col-span-5 bg-[#121212] rounded-3xl p-5 sm:p-6 border border-white/5 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 text-white">
              <Clock className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>Upcoming Matches</span>
            </h3>
            <button
              onClick={() => {
                setSelectedMode('ALL');
                setActiveTab('battles');
              }}
              className="text-[10px] font-black tracking-widest text-gray-500 hover:text-white uppercase transition cursor-pointer"
            >
              SCHEDULE →
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingMatches.slice(0, 2).map((match) => {
              const isJoined = match.joinedPlayers.some((p) => p.userId === currentUser.id);
              const isFull = match.joinedPlayers.length >= match.maxPlayers;

              return (
                <div
                  key={match.id}
                  className="bg-white/5 rounded-2xl p-3.5 flex justify-between items-center border border-white/5 hover:border-white/10 transition"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#F27D26] uppercase font-mono">
                        {match.timeStr}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-black text-[9px] font-bold text-gray-300">
                        {match.mode}
                      </span>
                    </div>
                    <p className="font-bold text-xs text-white uppercase truncate mt-0.5">
                      {match.title}
                    </p>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                      {match.joinedPlayers.length}/{match.maxPlayers} Slots Joined
                    </p>
                  </div>

                  <div>
                    {isJoined ? (
                      <button
                        onClick={() => openMatchDetails(match)}
                        className="bg-emerald-950 border border-emerald-500/50 text-emerald-400 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        Joined
                      </button>
                    ) : isFull ? (
                      <span className="text-gray-500 text-[10px] font-bold uppercase font-mono">
                        Full
                      </span>
                    ) : (
                      <button
                        onClick={() => joinMatch(match.id)}
                        className="bg-[#FF0000] hover:bg-white text-black text-[10px] font-black uppercase px-4 py-2 rounded-xl transition-colors cursor-pointer shadow-[0_0_10px_rgba(255,0,0,0.4)]"
                      >
                        Join
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
