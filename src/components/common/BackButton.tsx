import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface BackButtonProps {
  onClick?: () => void;
  label?: string;
  className?: string;
  variant?: 'pill' | 'subtle' | 'compact' | 'header';
  ariaLabel?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({
  onClick,
  label = 'Back',
  className = '',
  variant = 'pill',
  ariaLabel = 'Go back to previous screen',
}) => {
  const { goBack } = useApp();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onClick) {
      onClick();
    } else {
      goBack();
    }
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        className={`inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-full bg-white/5 hover:bg-white/15 active:bg-white/20 border border-white/10 hover:border-white/25 text-gray-300 hover:text-white transition-all cursor-pointer select-none text-xs font-black uppercase tracking-wider ${className}`}
      >
        <ArrowLeft className="w-4 h-4 text-[#FF0000] shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-full bg-[#121212] hover:bg-[#1c1c1c] active:bg-[#252525] border border-white/10 hover:border-[#FF0000]/50 text-white transition-all shadow-md cursor-pointer select-none text-xs font-black uppercase tracking-wider group ${className}`}
      >
        <div className="w-5 h-5 rounded-full bg-[#FF0000]/15 group-hover:bg-[#FF0000] text-[#FF0000] group-hover:text-black flex items-center justify-center transition-colors">
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
        </div>
        <span>{label}</span>
      </button>
    );
  }

  // Default 'pill' styling: high contrast, sleek, touch-friendly min-h 44px
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/15 active:scale-95 border border-white/10 hover:border-white/30 text-gray-200 hover:text-white transition-all duration-150 cursor-pointer select-none text-xs font-black uppercase tracking-wider ${className}`}
    >
      <ArrowLeft className="w-4 h-4 text-[#FF0000] shrink-0 stroke-[2.5]" />
      <span>{label}</span>
    </button>
  );
};
