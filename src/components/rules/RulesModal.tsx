import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, X, AlertTriangle, CheckCircle2, Flame, Ban, Scale } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const RulesModal: React.FC = () => {
  const { setActiveModal } = useApp();

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto text-left"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-red-500" />
            <div>
              <h2 className="font-teko text-2xl font-bold uppercase tracking-wider text-white leading-none">
                CLASH ARENA FAIR PLAY RULES
              </h2>
              <p className="text-[11px] text-neutral-400 font-mono">DUM HAI TOH AA • OFFICIAL RULEBOOK</p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 my-4 text-xs text-neutral-300">
          {/* Zero Tolerance & Free Entry Guarantee */}
          <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-1">
            <span className="font-teko text-lg font-bold text-emerald-400 uppercase tracking-wider block">
              100% FREE ENTRY & PURE SKILL
            </span>
            <p className="text-neutral-300">
              Clash Arena is strictly a skill-based competitive gaming community. There is NO entry fee, NO betting, and NO gambling. Custom rooms are 100% free to join.
            </p>
          </div>

          {/* Section 1: Custom Room Entry & Timings */}
          <div className="p-3.5 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-2">
            <span className="font-teko text-lg font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>1. ROOM JOINING & TIMINGS</span>
            </span>
            <ul className="space-y-1 text-neutral-300 list-disc pl-4">
              <li>Admins generate and post Room ID & Password 10–15 minutes before match time.</li>
              <li>Registered players must enter the Free Fire custom room within 5 minutes of room opening.</li>
              <li>If a player fails to join in time, the Admin arbiter may award slot to an on-deck challenger.</li>
            </ul>
          </div>

          {/* Section 2: In-Game Combat Regulations */}
          <div className="p-3.5 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-2">
            <span className="font-teko text-lg font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-red-500" />
              <span>2. IN-GAME COMBAT REGULATIONS</span>
            </span>
            <ul className="space-y-1 text-neutral-300 list-disc pl-4">
              <li><strong>Gun Property:</strong> Always OFF in competitive clash squad matches.</li>
              <li><strong>Character Skills:</strong> Default allowed unless match instructions state otherwise.</li>
              <li><strong>Grenade & Smoke Abuse:</strong> Grenade throwing during 1v1 gun duels is strictly forbidden.</li>
              <li><strong>Roof / High-Ground Glitching:</strong> Climbing inaccessible roofs or out-of-bounds terrain leads to immediate round forfeiture.</li>
            </ul>
          </div>

          {/* Section 3: Anti-Cheat & Penalties */}
          <div className="p-3.5 rounded-2xl bg-red-950/30 border border-red-900/60 space-y-2">
            <span className="font-teko text-lg font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <Ban className="w-4 h-4 text-red-500" />
              <span>3. ZERO TOLERANCE ANTI-CHEAT & MISCONDUCT</span>
            </span>
            <ul className="space-y-1 text-neutral-300 list-disc pl-4">
              <li>Use of third-party injection tools, auto-headshot scripts, or emulator bypass results in a permanent community ban.</li>
              <li>Toxic behavior, verbal abuse, or match griefing results in rating penalty and match suspension.</li>
            </ul>
          </div>

          {/* Section 4: Result Verification */}
          <div className="p-3.5 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-2">
            <span className="font-teko text-lg font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>4. RESULT SUBMISSION & VERIFICATION</span>
            </span>
            <ul className="space-y-1 text-neutral-300 list-disc pl-4">
              <li>Both combatants must capture a full-screen endgame victory/defeat scoreboard screenshot.</li>
              <li>Submit screenshot proof immediately in the match result tab.</li>
              <li>Admin arbiters verify scoreboard proof before final Elo rating updates are applied.</li>
            </ul>
          </div>
        </div>

        <button
          onClick={() => setActiveModal(null)}
          className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-teko text-xl font-bold uppercase tracking-wider cursor-pointer"
        >
          I Understand & Agree to Fair Play
        </button>
      </motion.div>
    </div>
  );
};
