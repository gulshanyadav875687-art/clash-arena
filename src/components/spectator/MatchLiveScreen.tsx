import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Eye,
  Heart,
  Share2,
  AlertTriangle,
  Send,
  Sparkles,
  Flame,
  Swords,
  Trophy,
  ShieldAlert,
  Radio,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch } from '../../types';

export const MatchLiveScreen: React.FC = () => {
  const {
    selectedMatch,
    currentUser,
    setActiveModal,
    getLiveChat,
    sendLiveChatMessage,
    showToast,
    openResultModal,
  } = useApp();

  const [inputMessage, setInputMessage] = useState('');
  const [likesCount, setLikesCount] = useState(selectedMatch?.likesCount || 142);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; left: number }[]>([]);
  const [scoreA, setScoreA] = useState(3);
  const [scoreB, setScoreB] = useState(2);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const match = selectedMatch;

  const chatMessages = match ? getLiveChat(match.id) : [];

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  if (!match) return null;

  const playerA = match.joinedPlayers.find((p) => p.teamIndex === 0) || match.joinedPlayers[0];
  const playerB = match.joinedPlayers.find((p) => p.teamIndex === 1) || match.joinedPlayers[1];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    sendLiveChatMessage(match.id, inputMessage);
    setInputMessage('');
  };

  const handleLike = () => {
    setLikesCount((prev) => prev + 1);
    const newHeart = {
      id: Date.now() + Math.random(),
      left: Math.floor(Math.random() * 40) + 30,
    };
    setFloatingHearts((prev) => [...prev.slice(-10), newHeart]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 1500);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`Watch LIVE custom battle: ${match.title} on Clash Arena! DUM HAI TOH AA.`);
    showToast('Spectator stream link copied to clipboard!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050508] flex flex-col justify-between max-w-lg mx-auto select-none overflow-hidden">
      {/* Top Spectator Header (Matching Screen #8 in Reference) */}
      <div className="p-4 bg-neutral-950/90 border-b border-neutral-800/80 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-teko text-xl font-bold uppercase tracking-wider text-white leading-none">
              MATCH LIVE
            </h2>
            <p className="text-[11px] text-neutral-400 font-mono">{match.mode} CUSTOM ROOM</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live Badge */}
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600 text-white font-teko text-xs font-black tracking-widest uppercase shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            LIVE
          </span>

          <span className="flex items-center gap-1 text-xs text-neutral-300 font-mono bg-neutral-900 px-2.5 py-1 rounded-full border border-neutral-800">
            <Eye className="w-3.5 h-3.5 text-red-500" />
            <span>{match.watchingCount} Watching</span>
          </span>
        </div>
      </div>

      {/* Arena Stage: VS Combatant Header + Action View */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Combatants VS Scoreboard */}
        <div className="p-3 bg-gradient-to-b from-neutral-950 via-neutral-900 to-transparent border-b border-neutral-800/50 flex items-center justify-around relative z-10">
          {/* Player A */}
          <div className="flex items-center gap-2 max-w-[130px]">
            <img
              src={playerA?.avatarUrl || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100'}
              alt={playerA?.username || 'Team 1'}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-red-500"
            />
            <div className="truncate">
              <p className="font-teko text-lg font-bold uppercase truncate text-white leading-none">
                {playerA?.username || 'Gulshan'}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[10px] text-amber-400 font-mono">⭐ {playerA?.rating || 1850}</span>
                <span className="font-mono text-xs font-bold text-red-400 bg-red-950/80 px-1 rounded">
                  {scoreA}
                </span>
              </div>
            </div>
          </div>

          {/* VS Center Marker */}
          <div className="flex flex-col items-center">
            <span className="font-teko text-2xl font-black text-red-500 italic drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]">
              VS
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">BO7</span>
          </div>

          {/* Player B */}
          <div className="flex items-center gap-2 max-w-[130px] justify-end text-right">
            <div className="truncate">
              <p className="font-teko text-lg font-bold uppercase truncate text-white leading-none">
                {playerB?.username || 'Rahul'}
              </p>
              <div className="flex items-center justify-end gap-1 mt-0.5">
                <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/80 px-1 rounded">
                  {scoreB}
                </span>
                <span className="text-[10px] text-amber-400 font-mono">⭐ {playerB?.rating || 1765}</span>
              </div>
            </div>
            <img
              src={playerB?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
              alt={playerB?.username || 'Team 2'}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-cyan-500"
            />
          </div>
        </div>

        {/* Video / Esports Simulated Stream Viewport */}
        <div className="relative w-full aspect-video bg-neutral-950 overflow-hidden border-b border-neutral-800">
          <img
            src="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80"
            alt="Spectator View"
            className="w-full h-full object-cover opacity-85 scale-105 transition duration-700"
          />

          {/* Battlefield HUD Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-between p-3 pointer-events-none">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-black/70 border border-neutral-700 text-[10px] font-mono text-red-400 flex items-center gap-1">
                <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                <span>OFFICIAL ARBITER SPECTATOR FEED</span>
              </span>

              <span className="px-2 py-0.5 rounded bg-black/70 border border-neutral-700 text-[10px] font-mono text-neutral-300">
                BERMUDA • ROUND 6/7
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="px-2 py-1 rounded-lg bg-black/80 border border-neutral-800 text-[10px] text-neutral-300 font-mono">
                Room: <strong className="text-white">{match.customRoomId || '74920194'}</strong>
              </div>
              <div className="text-[10px] text-amber-400 font-mono bg-black/80 px-2 py-1 rounded-lg border border-neutral-800">
                Gun Property: OFF • Headshot Mode
              </div>
            </div>
          </div>

          {/* Floating Neon Hearts */}
          {floatingHearts.map((h) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -120, scale: 1.4 }}
              transition={{ duration: 1.4 }}
              className="absolute bottom-4 text-red-500 pointer-events-none z-30"
              style={{ left: `${h.left}%` }}
            >
              <Heart className="w-7 h-7 fill-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
            </motion.div>
          ))}
        </div>

        {/* Live Chat Section (Matching Screen #8 in Reference) */}
        <div className="flex-1 flex flex-col bg-[#08080c] min-h-0">
          <div className="px-4 py-2 border-b border-neutral-900 flex items-center justify-between">
            <span className="font-teko text-base font-bold uppercase tracking-wider text-neutral-300">
              LIVE CHAT
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">Respect Fair Play</span>
          </div>

          {/* Chat Messages Log */}
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {chatMessages.map((msg) => (
              <div key={msg.id} className="flex items-start gap-2 text-xs">
                <img
                  src={msg.avatarUrl}
                  alt={msg.username}
                  className="w-5 h-5 rounded-full object-cover shrink-0 mt-0.5"
                />
                <div className="leading-relaxed">
                  <span className="font-bold text-neutral-300 mr-1.5">{msg.username}:</span>
                  <span
                    className={
                      msg.isHighlighted ? 'text-amber-300 font-semibold' : 'text-neutral-200'
                    }
                  >
                    {msg.message}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Floating Action Buttons */}
          <div className="px-4 py-1.5 flex items-center justify-between border-t border-neutral-900/60">
            <div className="flex items-center gap-2">
              <button
                onClick={handleLike}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-red-500 text-xs font-bold transition active:scale-95 cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-red-500" />
                <span className="font-mono">{likesCount}</span>
              </button>

              <button
                onClick={handleShare}
                className="p-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition cursor-pointer"
                title="Share stream"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => openResultModal(match)}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-400 font-teko text-sm font-bold uppercase transition cursor-pointer"
              >
                Endgame Result
              </button>

              <button
                onClick={() => {
                  setActiveModal('DISPUTE_MATCH');
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-red-400 text-xs transition cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Report</span>
              </button>
            </div>
          </div>

          {/* Message Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 bg-neutral-950 border-t border-neutral-900 flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-400 focus:outline-none focus:border-red-500 font-sans"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="p-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white rounded-xl transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
