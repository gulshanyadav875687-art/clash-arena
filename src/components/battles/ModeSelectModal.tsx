import React from 'react';
import { motion } from 'motion/react';
import { Swords, Flame, Sparkles, Crown, X, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MatchMode } from '../../types';

export const ModeSelectModal: React.FC = () => {
  const { setActiveModal, setSelectedMode, setActiveTab } = useApp();

  const modes: { mode: MatchMode; title: string; subtitle: string; description: string; icon: React.ComponentType<{ className?: string }>; color: string; border: string; glow: string }[] = [
    {
      mode: '1V1',
      title: '1V1',
      subtitle: 'You vs 1 Player',
      description: 'Pure solo duel. Headshot mastery, movement, and individual supremacy.',
      icon: Swords,
      color: 'from-red-600 to-rose-700',
      border: 'border-red-600/60',
      glow: 'shadow-[0_0_25px_rgba(239,68,68,0.35)]',
    },
    {
      mode: '2V2',
      title: '2V2',
      subtitle: 'Two vs Two',
      description: 'Duo tactical warfare. Cover fire, revival timing, and coordinated rush.',
      icon: Flame,
      color: 'from-cyan-500 to-blue-600',
      border: 'border-cyan-500/60',
      glow: 'shadow-[0_0_25px_rgba(6,182,212,0.35)]',
    },
    {
      mode: '3V3',
      title: '3V3',
      subtitle: 'Three vs Three',
      description: 'Trio carnage. Flank control and fast-paced high ground dominance.',
      icon: Sparkles,
      color: 'from-purple-600 to-indigo-700',
      border: 'border-purple-600/60',
      glow: 'shadow-[0_0_25px_rgba(168,85,247,0.35)]',
    },
    {
      mode: '4V4',
      title: '4V4',
      subtitle: 'Four vs Four',
      description: 'Full competitive squad battle. Complete esports clash squad format.',
      icon: Crown,
      color: 'from-amber-500 to-yellow-600',
      border: 'border-amber-500/60',
      glow: 'shadow-[0_0_25px_rgba(245,158,11,0.35)]',
    },
  ];

  const handleSelect = (mode: MatchMode) => {
    setSelectedMode(mode);
    setActiveTab('battles');
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          onClick={() => setActiveModal(null)}
          className="absolute top-5 right-5 p-2 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="font-teko text-3xl sm:text-4xl font-bold uppercase tracking-wider text-white">
            SELECT BATTLE MODE
          </h2>
          <p className="text-xs text-neutral-400 font-sans">
            Choose your battle discipline & join available custom rooms
          </p>
        </div>

        {/* Mode List */}
        <div className="space-y-3">
          {modes.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.mode}
                onClick={() => handleSelect(item.mode)}
                className={`w-full p-4 rounded-2xl bg-neutral-900/90 border ${item.border} ${item.glow} hover:scale-[1.02] active:scale-[0.98] transition text-left flex items-center justify-between cursor-pointer group`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} text-white shadow-md`}>
                    <Icon className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="font-teko text-2xl font-black uppercase text-white leading-none">
                      {item.title}
                    </h3>
                    <p className="text-xs font-bold text-amber-400">{item.subtitle}</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-1">{item.description}</p>
                  </div>
                </div>

                <div className="p-2 rounded-full bg-neutral-800 group-hover:bg-red-600 text-neutral-400 group-hover:text-white transition">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
