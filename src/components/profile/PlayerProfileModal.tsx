import React from 'react';
import { motion } from 'motion/react';
import {
  Trophy,
  Flame,
  Swords,
  ShieldCheck,
  MapPin,
  Clock,
  Award,
  CheckCircle2,
  Copy,
  ExternalLink,
  Crown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BackButton } from '../common/BackButton';

export const PlayerProfileModal: React.FC = () => {
  const { viewingPlayer, closePlayerProfile, matches, showToast } = useApp();

  if (!viewingPlayer) return null;

  const player = viewingPlayer;
  const playerMatches = matches.filter((m) =>
    m.joinedPlayers.some((p) => p.userId === player.id)
  );

  const handleCopyUid = () => {
    navigator.clipboard.writeText(player.freeFireUid);
    showToast(`Copied Free Fire UID (${player.freeFireUid})!`, 'info');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto text-left"
      >
        {/* Top Navigation Bar with visible Back button */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <BackButton onClick={closePlayerProfile} label="Back" />

          <div className="text-right">
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
              PLAYER ID
            </span>
            <span className="font-mono text-xs font-bold text-neutral-200">
              #{player.id.slice(0, 8)}
            </span>
          </div>
        </div>

        {/* Player Header Banner */}
        <div className="my-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF0000]/10 blur-2xl rounded-full pointer-events-none" />

          <div className="flex items-center gap-4 relative z-10">
            <div className="relative">
              <img
                src={player.avatarUrl}
                alt={player.username}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#FF0000] shadow-[0_0_15px_rgba(255,0,0,0.3)]"
              />
              <span className="absolute -bottom-1 -right-1 bg-[#FF0000] text-black text-[10px] font-black px-1.5 py-0.5 rounded-full shadow">
                PRO
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight truncate">
                  {player.username}
                </h2>
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>

              {/* Free Fire UID with Copy */}
              <button
                type="button"
                onClick={handleCopyUid}
                className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-[#F27D26] hover:text-white transition cursor-pointer"
                title="Click to copy Free Fire UID"
              >
                <span>UID: {player.freeFireUid}</span>
                <Copy className="w-3 h-3 text-neutral-400" />
              </button>

              {player.city && player.state && (
                <p className="text-[11px] text-neutral-400 flex items-center gap-1 mt-1 font-sans">
                  <MapPin className="w-3 h-3 text-neutral-500" />
                  <span>
                    {player.city}, {player.state}
                  </span>
                </p>
              )}
            </div>
          </div>

          {player.bio && (
            <p className="text-xs text-neutral-300 italic mt-3 pt-2.5 border-t border-white/5">
              "{player.bio}"
            </p>
          )}
        </div>

        {/* Combat Stats Bento Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-3">
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
            <span className="text-[10px] text-neutral-400 font-black uppercase tracking-wider block">
              ELO RATING
            </span>
            <span className="text-xl font-black text-[#F27D26] font-mono mt-0.5 block">
              {player.rating}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
            <span className="text-[10px] text-neutral-400 font-black uppercase tracking-wider block">
              WIN RATE
            </span>
            <span className="text-xl font-black text-emerald-400 font-mono mt-0.5 block">
              {player.winRate}%
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
            <span className="text-[10px] text-neutral-400 font-black uppercase tracking-wider block">
              MATCHES
            </span>
            <span className="text-xl font-black text-white font-mono mt-0.5 block">
              {player.totalMatches}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-center">
            <span className="text-[10px] text-neutral-400 font-black uppercase tracking-wider block">
              VICTORIES
            </span>
            <span className="text-xl font-black text-[#FF0000] font-mono mt-0.5 block">
              {player.wins}
            </span>
          </div>
        </div>

        {/* Mode Breakdown */}
        <div className="my-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 p-4 space-y-3">
          <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-[#FF0000]" />
            <span>CUSTOM MODE ELO BREAKDOWN</span>
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['1V1', '2V2', '3V3', '4V4'] as const).map((mode) => {
              const stats = player.modeStats?.[mode] || {
                rating: 1500,
                matches: 0,
                wins: 0,
                winRate: 0,
              };
              return (
                <div
                  key={mode}
                  className="p-2.5 rounded-xl bg-black/40 border border-neutral-800 text-center"
                >
                  <span className="text-xs font-black text-white block">{mode}</span>
                  <span className="text-xs font-mono font-bold text-[#F27D26] block">
                    {stats.rating} ELO
                  </span>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">
                    {stats.wins}W / {stats.matches}M
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Matches */}
        <div className="my-4 space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-neutral-400 block">
            RECENT BATTLES ({playerMatches.length})
          </span>

          {playerMatches.length === 0 ? (
            <div className="p-4 rounded-2xl bg-neutral-900/40 border border-neutral-800 text-center text-xs text-neutral-400">
              No recent match history found for this player.
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {playerMatches.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#FF0000]/15 text-[#FF0000] font-black text-[10px]">
                      {m.mode}
                    </span>
                    <span className="font-bold text-white truncate max-w-[180px]">
                      {m.title}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400">{m.timeStr}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Close / Return */}
        <div className="pt-2">
          <button
            type="button"
            onClick={closePlayerProfile}
            className="w-full py-3 rounded-full bg-white/10 hover:bg-white/20 active:scale-98 text-white font-black uppercase text-xs tracking-wider transition cursor-pointer"
          >
            ← Return to Previous Screen
          </button>
        </div>
      </motion.div>
    </div>
  );
};
