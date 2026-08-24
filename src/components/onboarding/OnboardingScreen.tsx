import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Swords, Flame, Trophy, Crown, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

interface OnboardingScreenProps {
  onFinish: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: 'DUM HAI TOH AA.',
      subtitle: 'Baato se nahi, gameplay se prove kar.',
      description: 'The elite Free Fire competitive custom match community. Admin-curated custom rooms with verified arbiters.',
      icon: Flame,
      color: 'from-red-600 to-orange-500',
      badge: 'BATTLE ARENA',
    },
    {
      title: 'CHALLENGE. PLAY. PROVE.',
      subtitle: 'Official Custom Match Management',
      description: 'Join admin-organized battles, enter custom rooms with Room ID & Password, submit proof screenshots, and climb the Leaderboard.',
      icon: Swords,
      color: 'from-orange-500 to-amber-500',
      badge: 'FAIR PLAY ESPORTS',
    },
    {
      title: '1V1 • 2V2 • 3V3 • 4V4',
      subtitle: 'All Competitive Game Modes',
      description: 'Solo duels, duo synergy, trio carnage, or full squad domination. Free entry custom battles scheduled daily by Clash Arena Admins.',
      icon: Crown,
      color: 'from-red-600 via-purple-600 to-amber-500',
      badge: 'ALL MODES READY',
    },
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onFinish();
    }
  };

  const current = steps[step];
  const IconComponent = current.icon;

  return (
    <div className="fixed inset-0 z-50 bg-[#070709] flex flex-col justify-between py-10 px-6 max-w-lg mx-auto select-none overflow-hidden">
      {/* Top skip & Brand */}
      <div className="flex items-center justify-between">
        <BrandLogo size="sm" />
        <button
          onClick={onFinish}
          className="text-xs text-neutral-400 hover:text-white uppercase tracking-wider font-semibold py-1.5 px-3 rounded-full bg-neutral-900 border border-neutral-800 transition"
        >
          Skip
        </button>
      </div>

      {/* Main Slide Carousel Content */}
      <div className="flex-1 flex flex-col items-center justify-center my-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center text-center w-full"
          >
            {/* Visual Emblem Card */}
            <div className="relative mb-8 flex items-center justify-center">
              <div className="w-36 h-36 rounded-3xl bg-neutral-950 border-2 border-red-600/50 flex items-center justify-center shadow-[0_0_35px_rgba(239,68,68,0.3)]">
                <div className={`p-6 rounded-2xl bg-gradient-to-br ${current.color} shadow-lg text-white`}>
                  <IconComponent className="w-14 h-14 stroke-[2]" />
                </div>
              </div>
              <div className="absolute -bottom-3 px-3 py-1 bg-red-600 text-white text-[10px] font-bold tracking-widest uppercase rounded-full border border-red-400 shadow-md">
                {current.badge}
              </div>
            </div>

            {/* Slogan & Headlines */}
            <h2 className="font-teko text-4xl sm:text-5xl font-black uppercase tracking-wide text-white drop-shadow-md leading-none">
              {current.title}
            </h2>
            <p className="font-teko text-xl font-bold uppercase tracking-wider text-red-500 mt-1">
              {current.subtitle}
            </p>
            <p className="text-sm text-neutral-300 max-w-xs mt-3 leading-relaxed font-normal">
              {current.description}
            </p>

            {/* Mode previews if step 2 */}
            {step === 2 && (
              <div className="grid grid-cols-4 gap-2 mt-6 w-full max-w-xs">
                {['1V1', '2V2', '3V3', '4V4'].map((m) => (
                  <div
                    key={m}
                    className="p-2 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col items-center"
                  >
                    <span className="font-teko text-lg font-bold text-amber-400">{m}</span>
                    <span className="text-[10px] text-neutral-400">Custom</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col gap-4">
        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-8 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'w-2 bg-neutral-800'
              }`}
            />
          ))}
        </div>

        {/* Action Button */}
        <button
          onClick={handleNext}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white font-teko text-2xl font-black tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(220,38,38,0.5)] active:scale-[0.98] transition cursor-pointer"
        >
          <span>{step === steps.length - 1 ? "LET'S GO" : 'CONTINUE'}</span>
          <ArrowRight className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
