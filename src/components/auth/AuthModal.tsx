import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserPlus, X, ShieldCheck, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AuthModal: React.FC = () => {
  const { setActiveModal, registerUser, showToast } = useApp();

  const [username, setUsername] = useState('');
  const [freeFireUid, setFreeFireUid] = useState('');
  const [role, setRole] = useState<'PLAYER' | 'ADMIN'>('PLAYER');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !freeFireUid.trim()) {
      showToast('Username and Free Fire UID are required', 'error');
      return;
    }

    registerUser(username.trim(), freeFireUid.trim(), 'PLAYER');
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-2xl relative text-left"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#FF0000]" />
            <h2 className="text-xl font-black uppercase tracking-tight text-white">
              REGISTER NEW WARRIOR
            </h2>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-full bg-white/5 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 my-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Player In-Game Name (IGN)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. THUNDER_BOY"
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Free Fire UID (Numeric ID - Verified & Locked)
            </label>
            <input
              type="text"
              value={freeFireUid}
              onChange={(e) => setFreeFireUid(e.target.value)}
              placeholder="e.g. 582910481"
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white font-mono placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Account Standing
            </label>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
              <span className="font-bold text-white">PLAYER (Challenger)</span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-500/30">Verified Free Entry</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-[11px] text-gray-400 font-mono">
            🔒 Starting ELO rating for new challengers is 1500 with 100% Fair Play standing. Free Fire UID will be locked once registered.
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition shadow-lg cursor-pointer"
          >
            CREATE WARRIOR PROFILE
          </button>
        </form>
      </motion.div>
    </div>
  );
};
