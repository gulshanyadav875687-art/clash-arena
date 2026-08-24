import React, { useState } from 'react';
import {
  CheckCircle2,
  Trophy,
  Swords,
  Users,
  Image as ImageIcon,
  Flame,
  ShieldCheck,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch } from '../../types';

export const AdminResultsTab: React.FC = () => {
  const { matches, adminVerifyResult, openResultModal, showToast } = useApp();

  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const verificationMatches = matches.filter((m) => {
    if (filter === 'PENDING') return m.status === 'LIVE' || (m.status as string) === 'PENDING_RESULT';
    if (filter === 'COMPLETED') return m.status === 'COMPLETED';
    return m.status === 'LIVE' || m.status === 'COMPLETED' || (m.status as string) === 'PENDING_RESULT';
  });

  const handleQuickVerify = (matchId: string, winnerTeamIndex: 0 | 1) => {
    adminVerifyResult(matchId, winnerTeamIndex);
  };

  return (
    <div className="space-y-4 text-left">
      {/* Header & Filter Bento */}
      <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black uppercase text-white tracking-tight flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F27D26]" />
            <span>RESULT VERIFICATION & RATING ARBITRATION</span>
          </h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Verify endgame scoreboard screenshot proofs. Declaring winner awards +25 ELO and updates rankings.
          </p>
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filter === 'ALL' ? 'bg-white text-black shadow' : 'bg-white/5 text-gray-400'
            }`}
          >
            All ({verificationMatches.length})
          </button>
          <button
            onClick={() => setFilter('PENDING')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filter === 'PENDING' ? 'bg-[#FF0000] text-black shadow' : 'bg-white/5 text-gray-400'
            }`}
          >
            Pending / Live ({matches.filter((m) => m.status === 'LIVE').length})
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filter === 'COMPLETED' ? 'bg-white text-black shadow' : 'bg-white/5 text-gray-400'
            }`}
          >
            Completed ({matches.filter((m) => m.status === 'COMPLETED').length})
          </button>
        </div>
      </div>

      {/* List of matches to verify */}
      {verificationMatches.length > 0 ? (
        <div className="space-y-4">
          {verificationMatches.map((m) => {
            const isLive = m.status === 'LIVE';
            const isCompleted = m.status === 'COMPLETED';
            const teamA = m.joinedPlayers.filter((p) => p.teamIndex === 0);
            const teamB = m.joinedPlayers.filter((p) => p.teamIndex === 1);
            const submission = m.result?.submission;

            return (
              <div
                key={m.id}
                className="p-5 rounded-3xl bg-[#121212] border border-white/5 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF0000]/20 text-[#FF0000] text-xs font-black uppercase">
                      {m.mode}
                    </span>
                    <h3 className="text-base font-black text-white uppercase">{m.title}</h3>
                  </div>

                  <span
                    className={`px-3 py-0.5 rounded-full text-[10px] uppercase font-black ${
                      isLive
                        ? 'bg-[#FF0000] text-black animate-pulse'
                        : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-white/10 text-gray-300'
                    }`}
                  >
                    {isLive ? 'LIVE IN ARENA' : isCompleted ? 'VERIFIED & COMPLETED' : m.status}
                  </span>
                </div>

                {/* Team Rosters Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Team A */}
                  <div
                    className={`p-3.5 rounded-2xl border transition ${
                      m.result?.winnerTeamIndex === 0
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : 'bg-black/40 border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black uppercase text-[#FF0000]">
                        TEAM A (ALPHA)
                      </span>
                      {m.result?.winnerTeamIndex === 0 && (
                        <span className="text-[10px] bg-emerald-500 text-black font-black px-2 py-0.2 rounded-full uppercase flex items-center gap-1">
                          <Trophy className="w-3 h-3 fill-black" /> WINNER (+25)
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {teamA.map((p) => (
                        <div key={p.userId} className="text-xs text-white font-mono flex items-center justify-between bg-white/5 p-2 rounded-xl">
                          <span>{p.username}</span>
                          <span className="text-[10px] text-gray-400">UID: {p.freeFireUid}</span>
                        </div>
                      ))}
                      {teamA.length === 0 && (
                        <p className="text-[10px] text-gray-500 italic">No players registered</p>
                      )}
                    </div>
                  </div>

                  {/* Team B */}
                  <div
                    className={`p-3.5 rounded-2xl border transition ${
                      m.result?.winnerTeamIndex === 1
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : 'bg-black/40 border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black uppercase text-[#F27D26]">
                        TEAM B (BRAVO)
                      </span>
                      {m.result?.winnerTeamIndex === 1 && (
                        <span className="text-[10px] bg-emerald-500 text-black font-black px-2 py-0.2 rounded-full uppercase flex items-center gap-1">
                          <Trophy className="w-3 h-3 fill-black" /> WINNER (+25)
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {teamB.map((p) => (
                        <div key={p.userId} className="text-xs text-white font-mono flex items-center justify-between bg-white/5 p-2 rounded-xl">
                          <span>{p.username}</span>
                          <span className="text-[10px] text-gray-400">UID: {p.freeFireUid}</span>
                        </div>
                      ))}
                      {teamB.length === 0 && (
                        <p className="text-[10px] text-gray-500 italic">No players registered</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Scoreboard Proof Image if submitted */}
                {submission && (
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-white flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#F27D26]" />
                        <span>Submitted Victory Screenshot Proof (by {submission.submittedByName})</span>
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        Claimed Team {submission.claimedWinnerTeamIndex === 0 ? 'A' : 'B'} Victory
                      </span>
                    </div>

                    {submission.screenshotUrl && (
                      <div className="relative rounded-xl overflow-hidden border border-white/10 max-h-48">
                        <img
                          src={submission.screenshotUrl}
                          alt="Endgame Screenshot"
                          className="w-full h-48 object-cover cursor-pointer hover:opacity-90 transition"
                          onClick={() => setZoomedImage(submission.screenshotUrl)}
                        />
                        <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded-md text-[10px] text-white font-mono flex items-center gap-1">
                          <Eye className="w-3 h-3" /> Click to Zoom
                        </span>
                      </div>
                    )}
                    {submission.notes && (
                      <p className="text-xs text-gray-300 italic font-mono">
                        Notes: "{submission.notes}"
                      </p>
                    )}
                  </div>
                )}

                {/* Verification Decision Buttons */}
                {!isCompleted ? (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/5">
                    <span className="text-xs text-gray-400 font-sans">
                      Select official winner to commit rating changes:
                    </span>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => handleQuickVerify(m.id, 0)}
                        className="flex-1 sm:flex-initial px-4 py-2 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md"
                      >
                        Declare Team A Winner (+25)
                      </button>

                      <button
                        onClick={() => handleQuickVerify(m.id, 1)}
                        className="flex-1 sm:flex-initial px-4 py-2 rounded-full bg-[#F27D26] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md"
                      >
                        Declare Team B Winner (+25)
                      </button>

                      <button
                        onClick={() => openResultModal(m)}
                        className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs font-bold uppercase transition cursor-pointer"
                      >
                        Detailed Dialog
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-400">
                    <span>
                      ✓ Arbiter verification verified. Rating changes (+25 winner / -20 loser) synced.
                    </span>
                    <button
                      onClick={() => openResultModal(m)}
                      className="text-xs font-bold text-white underline hover:text-emerald-300 cursor-pointer"
                    >
                      View Breakdown
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl bg-[#121212] border border-white/5 text-gray-400 text-xs">
          No matches awaiting result verification at this moment.
        </div>
      )}

      {/* Zoom Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div className="max-w-3xl w-full max-h-[85vh] rounded-3xl overflow-hidden border border-white/20">
            <img src={zoomedImage} alt="Zoomed Screenshot Proof" className="w-full h-auto object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
