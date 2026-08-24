import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BrandLogo } from '../common/BrandLogo';
import { Flame, ShieldAlert } from 'lucide-react';

interface SplashScreenProps {
  onComplete?: () => void;
  onFinish?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, onFinish }) => {
  const [progress, setProgress] = useState(15);

  const handleDone = () => {
    if (onComplete) onComplete();
    if (onFinish) onFinish();
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            handleDone();
          }, 300);
          return 100;
        }
        return prev + Math.floor(Math.random() * 18) + 12;
      });
    }, 150);

    return () => clearInterval(timer);
  }, [onComplete, onFinish]);

  return (
    <div className="fixed inset-0 z-50 bg-[#060608] flex flex-col items-center justify-between py-12 px-6 select-none overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none" />

      {/* Top watermark / fair play badge */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900/80 border border-neutral-800 text-[11px] text-neutral-400"
      >
        <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
        <span>100% Free Custom Match Community • No Real Money</span>
      </motion.div>

      {/* Center Emblem and Slogan */}
      <div className="flex flex-col items-center justify-center flex-1 w-full max-w-sm">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, type: 'spring' }}
          className="relative"
        >
          <BrandLogo size="xl" />
        </motion.div>

        {/* Main Brand Slogan */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-8 text-center"
        >
          <h2 className="font-teko text-5xl sm:text-6xl font-black uppercase tracking-wider text-red-500 text-glow-red italic leading-none">
            DUM HAI TOH <span className="text-white">AA.</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm text-neutral-400 mt-2 font-medium tracking-wide">
            Baato se nahi, gameplay se prove kar.
          </p>
        </motion.div>
      </div>

      {/* Bottom Loading Progress Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-xs flex flex-col items-center"
      >
        <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800/80 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 rounded-full transition-all duration-200 shadow-[0_0_12px_rgba(239,68,68,0.8)]"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <div className="flex items-center gap-2 mt-3 text-xs text-neutral-400 font-mono">
          <Flame className="w-3.5 h-3.5 text-red-500 animate-bounce" />
          <span>Entering Arena... {Math.min(progress, 100)}%</span>
        </div>
      </motion.div>
    </div>
  );
};
