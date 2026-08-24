import React from 'react';
import { Home, Swords, Trophy, Film, User, ShieldCheck } from 'lucide-react';
import { ActiveTab, useApp } from '../../context/AppContext';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, currentUser } = useApp();
  const isAdmin = currentUser.role === 'ADMIN';

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'battles', label: 'Battles', icon: Swords },
    { id: 'rankings', label: 'Rankings', icon: Trophy },
    { id: 'clips', label: 'Clips', icon: Film },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <nav className="fixed bottom-3 left-0 right-0 z-40 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto bg-black/80 backdrop-blur-2xl border border-white/10 p-1.5 rounded-full flex gap-1 items-center shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isAdminItem = item.id === 'admin';

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full font-black uppercase text-[11px] tracking-wider transition-all duration-200 cursor-pointer select-none ${
                isActive
                  ? isAdminItem
                    ? 'bg-[#FF0000] text-black shadow-[0_0_15px_rgba(255,0,0,0.5)]'
                    : 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.4)]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  isActive ? 'stroke-[2.5]' : 'stroke-[2]'
                }`}
              />
              <span className="leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
