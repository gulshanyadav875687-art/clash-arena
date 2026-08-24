import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Share2,
  Clock,
  ShieldAlert,
  Users,
  Copy,
  Check,
  Play,
  Key,
  ShieldCheck,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch } from '../../types';

export const MatchDetailsModal: React.FC = () => {
  const {
    selectedMatch,
    currentUser,
    setActiveModal,
    joinMatch,
    leaveMatch,
    openSpectator,
    openResultModal,
    showToast,
  } = useApp();

  const [copiedRoom, setCopiedRoom] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 0,
    minutes: 28,
    seconds: 41,
  });

  useEffect(() => {
    if (!selectedMatch) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.max(0, selectedMatch.scheduledTimestamp - now);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, [selectedMatch]);

  if (!selectedMatch) return null;

  const match = selectedMatch;
  const isJoined = match.joinedPlayers.some((p) => p.userId === currentUser.id);
  const isFull = match.joinedPlayers.length >= match.maxPlayers;
  const isLive = match.status === 'LIVE';
  const isCompleted = match.status === 'COMPLETED';

  const playerA = match.joinedPlayers.find((p) => p.teamIndex === 0) || match.joinedPlayers[0];
  const playerB = match.joinedPlayers.find((p) => p.teamIndex === 1) || match.joinedPlayers[1];

  const handleCopy = (text: string, type: 'room' | 'pass') => {
    navigator.clipboard.writeText(text);
    if (type === 'room') {
      setCopiedRoom(true);
      setTimeout(() => setCopiedRoom(false), 2000);
    } else {
      setCopiedPass(true);
      setTimeout(() => setCopiedPass(false), 2000);
    }
    showToast(`Copied ${type === 'room' ? 'Room ID' : 'Password'} to clipboard!`, 'info');
  };

  const handleShare = () => {
    const text = `Join Clash Arena custom match: ${match.title} (${match.mode}) at ${match.timeStr}! Free Entry. DUM HAI TOH AA.`;
    navigator.clipboard.writeText(text);
    showToast('Match invite link copied to clipboard!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto"
      >
        {/* Top Header Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="font-teko text-2xl font-bold uppercase tracking-wider text-white">
            MATCH DETAILS
          </h2>

          <button
            onClick={handleShare}
            className="p-2 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
            title="Share Match"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Status Banner (Matching Screen #5 in Reference) */}
        <div className="my-4">
          <div
            className={`py-2 px-4 rounded-xl text-center font-teko text-xl font-black uppercase tracking-widest shadow-md ${
              isLive
                ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-pulse'
                : isCompleted
                ? 'bg-neutral-800 text-amber-400'
                : isJoined || isFull
                ? 'bg-gradient-to-r from-red-950 via-red-900 to-neutral-950 border border-red-600/60 text-white'
                : 'bg-neutral-900 border border-neutral-800 text-neutral-300'
            }`}
          >
            {isLive
              ? '🔥 MATCH IS LIVE NOW'
              : isCompleted
              ? 'MATCH COMPLETED'
              : isJoined
              ? 'MATCH CONFIRMED (YOU ARE REGISTERED)'
              : isFull
              ? 'SLOTS FULL • PREPARING ROOM'
              : 'REGISTRATION OPEN • 100% FREE'}
          </div>
        </div>

        {/* Player VS Player Arena Header */}
        <div className="rounded-2xl bg-neutral-900/70 border border-neutral-800/80 p-4 relative overflow-hidden">
          <div className="flex items-center justify-around">
            {/* Player / Team 1 */}
            <div className="flex flex-col items-center text-center max-w-[130px]">
              <div className="relative">
                <img
                  src={playerA?.avatarUrl || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150'}
                  alt={playerA?.username || 'Team 1'}
                  className="w-16 h-16 rounded-full object-cover ring-3 ring-red-500 shadow-lg"
                />
                <span className="absolute -bottom-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                  TEAM A
                </span>
              </div>
              <h3 className="font-teko text-xl font-bold uppercase text-white mt-2 truncate w-full">
                {playerA?.username || 'Slot 1 (Open)'}
              </h3>
              <p className="text-xs text-amber-400 font-mono">
                ⭐ {playerA?.rating || 1850}
              </p>
            </div>

            {/* VS Emblem */}
            <div className="flex flex-col items-center">
              <span className="font-teko text-4xl font-black text-red-500 italic drop-shadow-[0_0_12px_rgba(239,68,68,0.8)]">
                VS
              </span>
              <div className="flex items-center gap-1 mt-1">
                <span className="px-2 py-0.5 rounded bg-neutral-950 border border-neutral-800 text-[11px] font-teko uppercase font-bold text-neutral-300">
                  {match.mode}
                </span>
              </div>
            </div>

            {/* Player / Team 2 */}
            <div className="flex flex-col items-center text-center max-w-[130px]">
              <div className="relative">
                <img
                  src={playerB?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                  alt={playerB?.username || 'Team 2'}
                  className="w-16 h-16 rounded-full object-cover ring-3 ring-red-500 shadow-lg"
                />
                <span className="absolute -bottom-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                  TEAM B
                </span>
              </div>
              <h3 className="font-teko text-xl font-bold uppercase text-white mt-2 truncate w-full">
                {playerB?.username || 'Slot 2 (Open)'}
              </h3>
              <p className="text-xs text-amber-400 font-mono">
                ⭐ {playerB?.rating || 1765}
              </p>
            </div>
          </div>

          {/* Mode and Time tags */}
          <div className="flex items-center justify-center gap-3 mt-4 pt-3 border-t border-neutral-800/80">
            <span className="px-3 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300">
              Mode: <strong className="text-white">{match.mode}</strong>
            </span>
            <span className="px-3 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-red-500" />
              <span>{match.timeStr} ({match.dateStr})</span>
            </span>
          </div>
        </div>

        {/* Countdown timer (Matching Screen #5: 00 : 28 : 41 MATCH STARTS IN) */}
        {!isLive && !isCompleted && (
          <div className="my-4 text-center p-3 rounded-2xl bg-neutral-900/60 border border-neutral-800/60">
            <div className="font-mono text-3xl font-black tracking-widest text-red-500 text-glow-red">
              {String(timeLeft.hours).padStart(2, '0')} : {String(timeLeft.minutes).padStart(2, '0')} : {String(timeLeft.seconds).padStart(2, '0')}
            </div>
            <p className="font-teko text-sm font-bold uppercase tracking-wider text-neutral-400 mt-0.5">
              MATCH STARTS IN
            </p>
          </div>
        )}

        {/* Custom Room Credentials (Revealed to registered players when LIVE or READY) */}
        {(isJoined || currentUser.role === 'ADMIN') && match.customRoomId && (
          <div className="my-4 p-4 rounded-2xl bg-gradient-to-r from-red-950/80 via-neutral-900 to-neutral-950 border border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.25)]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-red-400 uppercase tracking-wider">
                <Key className="w-4 h-4" />
                <span>OFFICIAL FREE FIRE CUSTOM ROOM DETAILS</span>
              </div>
              <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-mono">
                VERIFIED
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="p-2.5 rounded-xl bg-black border border-neutral-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-neutral-400 uppercase font-mono">Room ID</p>
                  <p className="font-mono text-base font-bold text-white tracking-wider">{match.customRoomId}</p>
                </div>
                <button
                  onClick={() => handleCopy(match.customRoomId!, 'room')}
                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300"
                >
                  {copiedRoom ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <div className="p-2.5 rounded-xl bg-black border border-neutral-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-neutral-400 uppercase font-mono">Password</p>
                  <p className="font-mono text-base font-bold text-amber-400 tracking-wider">{match.customRoomPassword || 'clash'}</p>
                </div>
                <button
                  onClick={() => handleCopy(match.customRoomPassword || 'clash', 'pass')}
                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300"
                >
                  {copiedPass ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-neutral-300 mt-2 font-medium">
              ⚠️ Launch Free Fire → Custom Room → Search ID: <span className="text-white font-mono">{match.customRoomId}</span> → Enter password to join lobby.
            </p>
          </div>
        )}

        {/* All Joined Players Roster */}
        <div className="my-4">
          <h4 className="font-teko text-lg font-bold uppercase tracking-wider text-neutral-300 mb-2 flex items-center justify-between">
            <span>REGISTERED PLAYERS ({match.joinedPlayers.length}/{match.maxPlayers})</span>
            <span className="text-xs font-sans text-neutral-400 font-normal">
              {match.maxPlayers / 2} Players per Team
            </span>
          </h4>

          <div className="grid grid-cols-2 gap-2">
            {/* Team A Roster */}
            <div className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-800">
              <span className="text-[11px] font-bold text-red-400 uppercase font-mono">Team A Slots</span>
              <div className="space-y-1.5 mt-1.5">
                {match.joinedPlayers.filter((p) => p.teamIndex === 0).length > 0 ? (
                  match.joinedPlayers.filter((p) => p.teamIndex === 0).map((p) => (
                    <div key={p.userId} className="flex items-center gap-1.5 text-xs">
                      <img src={p.avatarUrl} alt={p.username} className="w-5 h-5 rounded-full object-cover" />
                      <span className="font-bold text-white truncate">{p.username}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-neutral-400 italic">No players registered yet</p>
                )}
              </div>
            </div>

            {/* Team B Roster */}
            <div className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-800">
              <span className="text-[11px] font-bold text-cyan-400 uppercase font-mono">Team B Slots</span>
              <div className="space-y-1.5 mt-1.5">
                {match.joinedPlayers.filter((p) => p.teamIndex === 1).length > 0 ? (
                  match.joinedPlayers.filter((p) => p.teamIndex === 1).map((p) => (
                    <div key={p.userId} className="flex items-center gap-1.5 text-xs">
                      <img src={p.avatarUrl} alt={p.username} className="w-5 h-5 rounded-full object-cover" />
                      <span className="font-bold text-white truncate">{p.username}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-neutral-400 italic">Slots open for challengers</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MATCH RULES Card (Matching Screen #5 in Reference) */}
        <div className="rounded-2xl bg-neutral-900/80 border border-neutral-800 p-4 my-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-teko text-xl font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <span>MATCH RULES</span>
            </h4>
            <button
              onClick={() => setActiveModal('RULES')}
              className="text-xs text-red-400 hover:text-red-300 font-semibold uppercase tracking-wider cursor-pointer"
            >
              VIEW RULES
            </button>
          </div>

          <ul className="space-y-1.5 text-xs text-neutral-300">
            {match.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Admin Instructions */}
        {match.adminInstructions && (
          <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400 my-3">
            <strong className="text-neutral-300 uppercase font-mono">Arbiter Instructions: </strong>
            {match.adminInstructions}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col gap-2">
          {isLive ? (
            <div className="flex gap-2">
              <button
                onClick={() => openSpectator(match)}
                className="flex-1 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-teko text-2xl font-bold tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.5)] active:scale-98 transition cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>WATCH LIVE ARENA</span>
              </button>
              {isJoined && (
                <button
                  onClick={() => openResultModal(match)}
                  className="py-3 px-4 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-teko text-xl font-bold uppercase cursor-pointer"
                >
                  Submit Result
                </button>
              )}
            </div>
          ) : isCompleted ? (
            <button
              onClick={() => openResultModal(match)}
              className="w-full py-3.5 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-teko text-2xl font-bold tracking-wider uppercase cursor-pointer"
            >
              VIEW MATCH RESULT & RATINGS
            </button>
          ) : isJoined ? (
            <div className="flex gap-2">
              <div className="flex-1 py-3 rounded-2xl bg-emerald-950/80 border border-emerald-600/60 text-emerald-400 font-teko text-xl font-bold uppercase flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-5 h-5" />
                <span>YOU ARE REGISTERED</span>
              </div>
              <button
                onClick={() => leaveMatch(match.id)}
                className="px-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-red-600 text-red-400 font-teko text-lg font-bold uppercase transition cursor-pointer"
              >
                Leave Match
              </button>
            </div>
          ) : isFull ? (
            <button
              disabled
              className="w-full py-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-400 font-teko text-2xl font-bold uppercase cursor-not-allowed"
            >
              MATCH SLOTS FULL
            </button>
          ) : (
            <button
              onClick={() => joinMatch(match.id)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white font-teko text-2xl font-black tracking-wider uppercase shadow-[0_0_25px_rgba(220,38,38,0.5)] active:scale-98 transition cursor-pointer"
            >
              JOIN MATCH (100% FREE ENTRY)
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
