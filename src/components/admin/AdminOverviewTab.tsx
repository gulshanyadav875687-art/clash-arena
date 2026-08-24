import React from 'react';
import {
  ShieldCheck,
  Swords,
  Radio,
  Users,
  CheckCircle2,
  AlertTriangle,
  Flame,
  PlusCircle,
  Eye,
  Key,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch } from '../../types';

interface Props {
  onNavigate: (tab: 'DASHBOARD' | 'MATCHES' | 'CREATE' | 'PLAYERS' | 'RESULTS' | 'DISPUTES') => void;
  onEditCredentials: (match: CustomMatch) => void;
}

export const AdminOverviewTab: React.FC<Props> = ({ onNavigate, onEditCredentials }) => {
  const { matches, allUsers, disputes, openSpectator, adminUpdateMatchStatus } = useApp();

  const liveMatches = matches.filter((m) => m.status === 'LIVE');
  const openMatches = matches.filter((m) => m.status === 'REGISTRATION_OPEN' || m.status === 'FULL');
  const pendingDisputes = disputes.filter((d) => d.status === 'PENDING');
  const completedMatches = matches.filter((m) => m.status === 'COMPLETED');

  const modeCounts = {
    '1V1': matches.filter((m) => m.mode === '1V1').length,
    '2V2': matches.filter((m) => m.mode === '2V2').length,
    '3V3': matches.filter((m) => m.mode === '3V3').length,
    '4V4': matches.filter((m) => m.mode === '4V4').length,
  };

  return (
    <div className="space-y-4 text-left">
      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] font-mono uppercase text-gray-400">Total Matches</p>
          <p className="text-2xl sm:text-3xl font-black text-white mt-1">{matches.length}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-red-500/20 text-center relative overflow-hidden">
          {liveMatches.length > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF0000] animate-ping" />
          )}
          <p className="text-[10px] font-mono uppercase text-red-400">Live Arenas</p>
          <p className="text-2xl sm:text-3xl font-black text-[#FF0000] mt-1">{liveMatches.length}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-emerald-500/20 text-center">
          <p className="text-[10px] font-mono uppercase text-emerald-400">Open Reg</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{openMatches.length}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] font-mono uppercase text-gray-400">Registered</p>
          <p className="text-2xl sm:text-3xl font-black text-[#F27D26] mt-1">{allUsers.length}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-amber-500/20 text-center">
          <p className="text-[10px] font-mono uppercase text-amber-400">Disputes</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">{pendingDisputes.length}</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 text-center">
          <p className="text-[10px] font-mono uppercase text-gray-400">Completed</p>
          <p className="text-2xl sm:text-3xl font-black text-gray-300 mt-1">{completedMatches.length}</p>
        </div>
      </div>

      {/* Quick Action Bento Bar */}
      <div className="p-5 rounded-3xl bg-[#121212] border border-white/5">
        <h3 className="text-xs font-black uppercase text-white tracking-wider mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#FF0000]" />
          <span>ADMIN QUICK COMMANDS</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            onClick={() => onNavigate('CREATE')}
            className="p-3.5 rounded-2xl bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Match</span>
          </button>

          <button
            onClick={() => onNavigate('RESULTS')}
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Verify Results</span>
          </button>

          <button
            onClick={() => onNavigate('DISPUTES')}
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Disputes ({pendingDisputes.length})</span>
          </button>

          <button
            onClick={() => onNavigate('PLAYERS')}
            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#F27D26]" />
            <span>Manage Players</span>
          </button>
        </div>
      </div>

      {/* Active Live Rooms Monitor */}
      {liveMatches.length > 0 && (
        <div className="p-5 rounded-3xl bg-[#121212] border border-[#FF0000]/30 shadow-[0_0_30px_rgba(255,0,0,0.15)] relative overflow-hidden">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF0000] animate-ping" />
              <h3 className="text-sm font-black uppercase text-white tracking-wider">
                ACTIVE LIVE MATCHES IN ARENA ({liveMatches.length})
              </h3>
            </div>
            <span className="text-[10px] font-mono uppercase bg-[#FF0000] text-black font-black px-2.5 py-0.5 rounded-full">
              LIVE MONITORING
            </span>
          </div>

          <div className="space-y-3">
            {liveMatches.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl bg-black/60 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#FF0000]/20 text-[#FF0000] text-[10px] font-black uppercase">
                      {m.mode}
                    </span>
                    <span className="text-sm font-black text-white uppercase">{m.title}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 font-mono">
                    <span>Room ID: <strong className="text-white">{m.customRoomId || 'Not Set'}</strong></span>
                    <span>Pass: <strong className="text-white">{m.customRoomPassword || 'clash'}</strong></span>
                    <span>Spectators: <strong className="text-red-400">{m.watchingCount}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openSpectator(m)}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs font-bold uppercase transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Spectate</span>
                  </button>

                  <button
                    onClick={() => onEditCredentials(m)}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs font-bold uppercase transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Credentials</span>
                  </button>

                  <button
                    onClick={() => onNavigate('RESULTS')}
                    className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-white text-black text-xs font-black uppercase transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Declare Winner</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mode Distribution & Rules Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Mode breakdown */}
        <div className="p-5 rounded-3xl bg-[#121212] border border-white/5">
          <h3 className="text-xs font-black uppercase text-white tracking-wider mb-3 flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#F27D26]" />
            <span>CUSTOM MATCH FORMATS</span>
          </h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 block font-mono">1V1 (2p)</span>
              <strong className="text-lg font-black text-white">{modeCounts['1V1']}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 block font-mono">2V2 (4p)</span>
              <strong className="text-lg font-black text-white">{modeCounts['2V2']}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 block font-mono">3V3 (6p)</span>
              <strong className="text-lg font-black text-white">{modeCounts['3V3']}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-gray-400 block font-mono">4V4 (8p)</span>
              <strong className="text-lg font-black text-white">{modeCounts['4V4']}</strong>
            </div>
          </div>
        </div>

        {/* Arbiter Policy Bento */}
        <div className="p-5 rounded-3xl bg-[#121212] border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-black uppercase text-white tracking-wider mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#FF0000]" />
              <span>COMMUNITY ARBITER POLICY</span>
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Clash Arena is strictly admin-controlled. Only authenticated arbiters create matches, set room credentials, and verify endgame scoreboard proofs before awarding rating adjustments.
            </p>
          </div>
          <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-gray-400">
            <span>Tagline: <strong className="text-[#FF0000]">"DUM HAI TOH AA"</strong></span>
            <span className="text-emerald-400">100% Free Arena</span>
          </div>
        </div>
      </div>
    </div>
  );
};
