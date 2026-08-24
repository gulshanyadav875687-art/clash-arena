import React from 'react';
import { Crown, Shield, Swords, Flame } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const sizeConfig = {
    sm: { iconSize: 'w-6 h-6', textSize: 'text-lg', crownSize: 'w-4 h-4', shieldSize: 'w-7 h-7' },
    md: { iconSize: 'w-8 h-8', textSize: 'text-2xl', crownSize: 'w-5 h-5', shieldSize: 'w-10 h-10' },
    lg: { iconSize: 'w-12 h-12', textSize: 'text-4xl', crownSize: 'w-7 h-7', shieldSize: 'w-16 h-16' },
    xl: { iconSize: 'w-20 h-20', textSize: 'text-6xl', crownSize: 'w-10 h-10', shieldSize: 'w-28 h-28' },
  };

  const cfg = sizeConfig[size];

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Emblem */}
      <div className="relative flex items-center justify-center">
        {/* Crown on top */}
        <div className="absolute -top-3 sm:-top-4 z-20 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-pulse">
          <Crown className={`${cfg.crownSize} fill-amber-400`} />
        </div>

        {/* Shield background with glowing border */}
        <div className="relative z-10 flex items-center justify-center p-3 rounded-2xl bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border-2 border-red-600/70 shadow-[0_0_25px_rgba(220,38,38,0.5)]">
          {/* Dual Swords with Fire */}
          <div className="relative flex items-center justify-center">
            <Swords className={`${cfg.iconSize} text-red-500 stroke-[2.2]`} />
            <Flame className="absolute w-1/2 h-1/2 text-amber-500 fill-amber-500/50 -bottom-1" />
          </div>
        </div>

        {/* Background ambient glow */}
        <div className="absolute inset-0 bg-red-600/30 blur-xl rounded-full scale-125 -z-10" />
      </div>

      {/* Typography */}
      <div className="mt-2 text-center">
        <h1 className={`font-teko uppercase font-bold tracking-wider leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] ${cfg.textSize}`}>
          <span className="text-white">CLASH</span>{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-amber-400">
            ARENA
          </span>
        </h1>
        {showTagline && (
          <p className="font-teko text-xl sm:text-2xl font-bold uppercase tracking-wider text-glow-red text-red-500 mt-1">
            DUM HAI TOH <span className="text-white italic">AA.</span>
          </p>
        )}
      </div>
    </div>
  );
};
