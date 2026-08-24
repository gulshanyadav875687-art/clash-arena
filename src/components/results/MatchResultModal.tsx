import React, { useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  X,
  ShieldCheck,
  AlertTriangle,
  Upload,
  CheckCircle2,
  Share2,
  FileCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MatchResultModal: React.FC = () => {
  const {
    selectedMatch,
    currentUser,
    setActiveModal,
    submitResult,
    adminVerifyResult,
    showToast,
  } = useApp();

  const [selectedWinnerTeam, setSelectedWinnerTeam] = useState<0 | 1>(0);
  const [screenshotUploaded, setScreenshotUploaded] = useState(false);
  const [notes, setNotes] = useState('');

  if (!selectedMatch) return null;

  const match = selectedMatch;
  const isAdmin = currentUser.role === 'ADMIN';
  const isJoined = match.joinedPlayers.some((p) => p.userId === currentUser.id);

  const team0Players = match.joinedPlayers.filter((p) => p.teamIndex === 0);
  const team1Players = match.joinedPlayers.filter((p) => p.teamIndex === 1);

  const winnerTeamIndex = match.result?.winnerTeamIndex ?? selectedWinnerTeam;
  const isVerified = match.resultStatus === 'VERIFIED';

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ef4444', '#f59e0b', '#10b981', '#ffffff'],
    });
  };

  const handleConfirmResult = () => {
    if (isAdmin) {
      adminVerifyResult(match.id, selectedWinnerTeam);
      triggerConfetti();
    } else {
      submitResult(match.id, selectedWinnerTeam, undefined, notes);
      triggerConfetti();
    }
  };

  const handleSimulateScreenshot = () => {
    setScreenshotUploaded(true);
    showToast('Endgame scoreboard screenshot attached!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto text-center"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="font-teko text-2xl font-bold uppercase tracking-wider text-white">
            MATCH RESULT
          </h2>
          <div className="w-8" />
        </div>

        {/* Victory Headline (Matching Screen #9: VICTORY GULSHAN WON) */}
        <div className="my-5">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <span className="font-teko text-5xl sm:text-6xl font-black uppercase tracking-wider text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.7)] leading-none">
              VICTORY
            </span>
            <p className="font-teko text-xl font-bold uppercase text-white mt-1">
              {match.result?.winnerPlayerNames?.join(' & ') || (selectedWinnerTeam === 0 ? team0Players[0]?.username || 'TEAM A' : team1Players[0]?.username || 'TEAM B')} WON
            </p>
          </motion.div>

          {/* Golden Trophy Graphic with Glow */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-amber-500/20 border-2 border-amber-400/80 flex items-center justify-center shadow-[0_0_35px_rgba(245,158,11,0.5)]">
              <Trophy className="w-14 h-14 text-amber-400 fill-amber-400 drop-shadow-md animate-bounce" />
            </div>
            <Sparkles className="absolute top-0 right-1/4 w-6 h-6 text-amber-300 animate-pulse" />
          </div>
        </div>

        {/* Players Ratings Shift Breakdown (GULSHAN +25 vs RAHUL -20) */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 my-4">
          {/* Winner Side */}
          <div className="flex flex-col items-center p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/40">
            <img
              src={
                (winnerTeamIndex === 0 ? team0Players[0]?.avatarUrl : team1Players[0]?.avatarUrl) ||
                'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100'
              }
              alt="Winner"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-400"
            />
            <span className="font-teko text-lg font-bold uppercase text-white mt-1.5 truncate max-w-[120px]">
              {winnerTeamIndex === 0 ? team0Players[0]?.username || 'GULSHAN' : team1Players[0]?.username || 'RAHUL'}
            </span>
            <span className="text-[11px] font-mono text-amber-400">
              ⭐ {winnerTeamIndex === 0 ? team0Players[0]?.rating || 1850 : team1Players[0]?.rating || 1765}
            </span>
            <span className="font-teko text-2xl font-black text-emerald-400 mt-1">
              +25
            </span>
          </div>

          {/* Loser Side */}
          <div className="flex flex-col items-center p-2 rounded-xl bg-red-950/40 border border-red-500/40">
            <img
              src={
                (winnerTeamIndex === 0 ? team1Players[0]?.avatarUrl : team0Players[0]?.avatarUrl) ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
              }
              alt="Loser"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-red-400 opacity-80"
            />
            <span className="font-teko text-lg font-bold uppercase text-white mt-1.5 truncate max-w-[120px]">
              {winnerTeamIndex === 0 ? team1Players[0]?.username || 'RAHUL' : team0Players[0]?.username || 'GULSHAN'}
            </span>
            <span className="text-[11px] font-mono text-amber-400">
              ⭐ {winnerTeamIndex === 0 ? team1Players[0]?.rating || 1765 : team0Players[0]?.rating || 1850}
            </span>
            <span className="font-teko text-2xl font-black text-red-500 mt-1">
              -20
            </span>
          </div>
        </div>

        {/* Winner Selector (If pending verification or admin review) */}
        {!isVerified && (
          <div className="my-4 text-left p-3 rounded-2xl bg-neutral-900 border border-neutral-800">
            <label className="text-xs font-bold text-neutral-300 uppercase font-mono mb-2 block">
              {isAdmin ? 'Arbiter Verification: Select Final Winner' : 'Claim Winning Team'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedWinnerTeam(0)}
                className={`py-2 px-3 rounded-xl font-teko text-base font-bold uppercase border transition cursor-pointer ${
                  selectedWinnerTeam === 0
                    ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300 shadow-md'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                }`}
              >
                Team A ({team0Players[0]?.username || 'Gulshan'})
              </button>
              <button
                type="button"
                onClick={() => setSelectedWinnerTeam(1)}
                className={`py-2 px-3 rounded-xl font-teko text-base font-bold uppercase border transition cursor-pointer ${
                  selectedWinnerTeam === 1
                    ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300 shadow-md'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                }`}
              >
                Team B ({team1Players[0]?.username || 'Rahul'})
              </button>
            </div>

            {/* Screenshot Proof Upload Button */}
            <div className="mt-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={handleSimulateScreenshot}
                className="w-full py-2 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-dashed border-neutral-700 text-xs text-neutral-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                {screenshotUploaded ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Screenshot Attached (ff_match_end.png)</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-red-500" />
                    <span>Attach Endgame Scoreboard Screenshot</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Action Buttons (Matching Screen #9) */}
        <div className="space-y-2 pt-2">
          {!isVerified ? (
            <button
              onClick={handleConfirmResult}
              className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-teko text-2xl font-bold tracking-wider uppercase shadow-[0_0_20px_rgba(239,68,68,0.5)] active:scale-98 transition cursor-pointer"
            >
              {isAdmin ? 'VERIFY & UPDATE ELO RATINGS' : 'CONFIRM RESULT'}
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-600/60 text-emerald-400 font-teko text-xl font-bold uppercase flex items-center justify-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              <span>RESULT OFFICIALLY VERIFIED BY ARBITER</span>
            </div>
          )}

          <button
            onClick={() => setActiveModal('DISPUTE_MATCH')}
            className="w-full py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-teko text-lg font-bold uppercase transition cursor-pointer"
          >
            REPORT MATCH / FILE DISPUTE
          </button>
        </div>
      </motion.div>
    </div>
  );
};
