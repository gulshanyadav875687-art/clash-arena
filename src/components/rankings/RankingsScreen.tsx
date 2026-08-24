import React, { useState } from 'react';
import { Trophy, Crown, Flame, Medal, Award, MapPin, Globe, Search, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MatchMode } from '../../types';
import { BackButton } from '../common/BackButton';

export const RankingsScreen: React.FC = () => {
  const { rankings, selectedMode, setSelectedMode, currentUser, switchUser, setActiveTab, openPlayerProfile } = useApp();

  const [regionFilter, setRegionFilter] = useState<'GLOBAL' | 'STATE' | 'CITY'>('GLOBAL');
  const [searchQuery, setSearchQuery] = useState('');

  const currentMode: MatchMode = selectedMode === 'ALL' ? '1V1' : selectedMode;

  const modes: MatchMode[] = ['1V1', '2V2', '3V3', '4V4'];

  const filteredRankings = rankings
    .filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return p.username.toLowerCase().includes(q) || p.freeFireUid.includes(q);
      }
      if (regionFilter === 'STATE' && currentUser.state) {
        return p.state === currentUser.state;
      }
      if (regionFilter === 'CITY' && currentUser.city) {
        return p.city === currentUser.city;
      }
      return true;
    })
    .sort((a, b) => b.rating - a.rating);

  const currentUserStanding = rankings.find((r) => r.userId === currentUser.id);

  return (
    <div className="space-y-4 pb-24 pt-1">
      {/* Top Navigation Bar with Back Button */}
      <div className="flex items-center justify-between">
        <BackButton label="Back" />
        <div className="text-[11px] font-black uppercase tracking-widest text-neutral-400">
          Rankings & Leaderboard
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tighter text-white italic leading-none">
            LEADERBOARD <span className="text-[#FF0000]">RANKINGS</span>
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-1">
            Verified Free Fire Elo rankings based on admin custom match outcomes
          </p>
        </div>

        <div className="p-2.5 rounded-2xl bg-[#121212] border border-white/10 text-[#F27D26] shadow-lg">
          <Trophy className="w-5 h-5" />
        </div>
      </div>

      {/* Mode Tabs in Bento pill style */}
      <div className="flex justify-center p-1 rounded-full bg-[#121212] border border-white/10 max-w-md mx-auto">
        {modes.map((mode) => (
          <button
            key={mode}
            onClick={() => setSelectedMode(mode)}
            className={`flex-1 py-2 rounded-full text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              currentMode === mode
                ? 'bg-[#FF0000] text-black shadow-[0_0_15px_rgba(255,0,0,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Region Sub-filters: GLOBAL | STATE | CITY */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex p-1 rounded-full bg-white/5 border border-white/10 flex-1 max-w-xs">
          {(['GLOBAL', 'STATE', 'CITY'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRegionFilter(r)}
              className={`flex-1 py-1.5 rounded-full text-[10px] font-black uppercase transition cursor-pointer ${
                regionFilter === r
                  ? 'bg-white text-black shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Search by UID/Username */}
        <div className="relative max-w-[150px] sm:max-w-[200px]">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search UID..."
            className="w-full bg-[#121212] border border-white/10 rounded-full pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
          />
        </div>
      </div>

      {/* Top 3 Podium Highlights Bento Cards */}
      {!searchQuery && regionFilter === 'GLOBAL' && filteredRankings.length >= 3 && (
        <div className="grid grid-cols-3 gap-3 pt-2 pb-1">
          {/* #2 Silver Podium */}
          <div
            onClick={() => openPlayerProfile(filteredRankings[1].userId)}
            className="flex flex-col items-center p-4 rounded-3xl bg-[#121212] border border-white/5 hover:border-white/20 active:scale-98 transition cursor-pointer relative"
          >
            <div className="relative">
              <img
                src={filteredRankings[1].avatarUrl}
                alt={filteredRankings[1].username}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-400"
              />
              <span className="absolute -bottom-1 -right-1 bg-slate-300 text-black text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow">
                2
              </span>
            </div>
            <p className="text-xs font-black uppercase text-white mt-2 truncate w-full text-center">
              {filteredRankings[1].username}
            </p>
            <p className="text-xs font-mono text-[#F27D26] font-bold">
              {filteredRankings[1].rating} ELO
            </p>
            <span className="text-[10px] text-gray-500 mt-0.5">{filteredRankings[1].winRate}% Win</span>
          </div>

          {/* #1 Gold Podium (Higher & glowing) */}
          <div
            onClick={() => openPlayerProfile(filteredRankings[0].userId)}
            className="flex flex-col items-center p-4 rounded-3xl bg-gradient-to-b from-[#1c1410] to-[#121212] border border-[#F27D26]/60 hover:border-[#F27D26] active:scale-98 transition -mt-2 shadow-2xl shadow-orange-950/20 cursor-pointer relative"
          >
            <Crown className="w-5 h-5 text-[#F27D26] fill-[#F27D26] absolute -top-3 animate-pulse" />
            <div className="relative mt-1">
              <img
                src={filteredRankings[0].avatarUrl}
                alt={filteredRankings[0].username}
                className="w-14 h-14 rounded-full object-cover border-2 border-[#F27D26] shadow-md"
              />
              <span className="absolute -bottom-1 -right-1 bg-[#F27D26] text-black text-xs font-black w-5 h-5 rounded-full flex items-center justify-center shadow">
                1
              </span>
            </div>
            <p className="text-sm font-black uppercase text-white mt-2 truncate w-full text-center">
              {filteredRankings[0].username}
            </p>
            <p className="text-xs font-mono text-[#F27D26] font-black">
              {filteredRankings[0].rating} ELO
            </p>
            <span className="text-[10px] text-gray-400 mt-0.5">{filteredRankings[0].winRate}% Win</span>
          </div>

          {/* #3 Bronze Podium */}
          <div
            onClick={() => openPlayerProfile(filteredRankings[2].userId)}
            className="flex flex-col items-center p-4 rounded-3xl bg-[#121212] border border-white/5 hover:border-white/20 active:scale-98 transition cursor-pointer relative"
          >
            <div className="relative">
              <img
                src={filteredRankings[2].avatarUrl}
                alt={filteredRankings[2].username}
                className="w-12 h-12 rounded-full object-cover border-2 border-amber-700"
              />
              <span className="absolute -bottom-1 -right-1 bg-amber-700 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow">
                3
              </span>
            </div>
            <p className="text-xs font-black uppercase text-white mt-2 truncate w-full text-center">
              {filteredRankings[2].username}
            </p>
            <p className="text-xs font-mono text-[#F27D26] font-bold">
              {filteredRankings[2].rating} ELO
            </p>
            <span className="text-[10px] text-gray-500 mt-0.5">{filteredRankings[2].winRate}% Win</span>
          </div>
        </div>
      )}

      {/* Leaderboard Table List in Bento format */}
      {filteredRankings.length > 0 ? (
        <div className="space-y-2">
          {filteredRankings.map((player, idx) => {
            const isCurrentUser = player.userId === currentUser.id;
            const rank = idx + 1;

            return (
              <div
                key={player.userId}
                onClick={() => openPlayerProfile(player.userId)}
                className={`p-3.5 rounded-2xl transition flex items-center justify-between cursor-pointer active:scale-99 ${
                  isCurrentUser
                    ? 'bg-[#181818] border border-[#FF0000]/60 shadow-[0_0_15px_rgba(255,0,0,0.2)] hover:border-[#FF0000]'
                    : 'bg-[#121212] border border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rank number badge */}
                  <div className="w-7 text-center font-black text-sm">
                    {rank === 1 ? (
                      <span className="text-[#F27D26]">#1</span>
                    ) : rank === 2 ? (
                      <span className="text-slate-300">#2</span>
                    ) : rank === 3 ? (
                      <span className="text-amber-600">#3</span>
                    ) : (
                      <span className="text-gray-500">#{rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <img
                    src={player.avatarUrl}
                    alt={player.username}
                    className="w-10 h-10 rounded-full object-cover border border-white/10"
                  />

                  {/* Name and UID */}
                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs uppercase text-white truncate leading-none">
                        {player.username}
                      </span>
                      {isCurrentUser && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#FF0000] text-black text-[9px] font-black uppercase">
                          YOU
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                      UID: {player.freeFireUid}
                    </p>
                  </div>
                </div>

                {/* Rating and Win stats */}
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-black text-[#F27D26] leading-none">
                    {player.rating}
                  </p>
                  <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                    {player.wins}W / {player.losses}L ({player.winRate}%)
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 rounded-3xl bg-[#121212] border border-white/5 text-center space-y-2.5 my-2">
          <User className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-sm font-bold uppercase text-white">No players found</h3>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            {searchQuery
              ? `No registered warrior matched "${searchQuery}".`
              : 'No players found on the leaderboard yet. Register and complete matches to claim rank #1.'}
          </p>
        </div>
      )}

      {/* Sticky Bottom User Rank Card */}
      {currentUserStanding && (
        <div className="sticky bottom-16 z-30 p-3.5 rounded-2xl bg-black/90 backdrop-blur-md border border-[#FF0000]/40 shadow-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-black text-sm text-[#FF0000]">
              #{currentUserStanding.rank}
            </span>
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.username}
              className="w-8 h-8 rounded-full object-cover border border-[#FF0000]"
            />
            <div>
              <p className="text-xs font-bold uppercase text-white leading-none">
                {currentUser.username} (YOUR STANDING)
              </p>
              <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                {currentUser.wins} Wins • {currentUser.winRate}% Win Rate
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="font-mono text-sm font-black text-[#F27D26] leading-none">
              ⭐ {currentUser.rating}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
