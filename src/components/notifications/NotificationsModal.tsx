import React from 'react';
import { motion } from 'motion/react';
import { Bell, X, CheckCheck, Clock, Flame, ShieldAlert, Key, Swords } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationsModal: React.FC = () => {
  const { notifications, markNotificationsAsRead, setActiveModal, openMatchDetails, matches } = useApp();

  const handleNotificationClick = (matchId?: string) => {
    if (matchId) {
      const match = matches.find((m) => m.id === matchId);
      if (match) {
        openMatchDetails(match);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl p-5 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-500" />
            <h2 className="font-teko text-2xl font-bold uppercase tracking-wider text-white leading-none">
              ARENA NOTIFICATIONS
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={markNotificationsAsRead}
              className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
              title="Mark all as read"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Read all</span>
            </button>
            <button
              onClick={() => setActiveModal(null)}
              className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notification items list */}
        <div className="space-y-2.5 my-4">
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n.matchId)}
                className={`p-3.5 rounded-2xl border transition cursor-pointer text-left ${
                  n.isRead
                    ? 'bg-neutral-900/60 border-neutral-800/80 text-neutral-300'
                    : 'bg-gradient-to-r from-red-950/40 via-neutral-900 to-neutral-900 border-red-600/40 text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    {n.type === 'MATCH_LIVE' && <Flame className="w-3.5 h-3.5 text-red-500 fill-red-500" />}
                    {n.type === 'ROOM_DETAILS' && <Key className="w-3.5 h-3.5 text-amber-400" />}
                    {n.type === 'MATCH_RESULT' && <Swords className="w-3.5 h-3.5 text-emerald-400" />}
                    <span className="font-teko text-base uppercase tracking-wider">{n.title}</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">{n.timeAgo}</span>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed font-sans">{n.message}</p>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-neutral-400 text-xs">
              No notifications yet. You will receive alerts when match rooms open or results are verified.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
