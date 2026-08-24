import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Swords,
  User,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MatchDispute } from '../../types';

export const AdminDisputesTab: React.FC = () => {
  const { disputes, adminResolveDispute, showToast } = useApp();

  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'RESOLVED'>('ALL');
  const [decisionNotesMap, setDecisionNotesMap] = useState<Record<string, string>>({});

  const filteredDisputes = disputes.filter((d) => {
    if (filter === 'PENDING') return d.status === 'PENDING';
    if (filter === 'RESOLVED') return d.status === 'RESOLVED' || d.status === 'REJECTED';
    return true;
  });

  const handleResolve = (disputeId: string, action: 'UPHOLD' | 'REJECT', correctedWinnerTeam?: 0 | 1) => {
    const notes = decisionNotesMap[disputeId] || (action === 'UPHOLD' ? 'Dispute upheld after arbiter video review' : 'Dispute dismissed due to lack of verifiable evidence');
    adminResolveDispute(disputeId, action, notes, correctedWinnerTeam);
  };

  return (
    <div className="space-y-4 text-left">
      {/* Header & Filter Bento */}
      <div className="p-4 rounded-3xl bg-[#121212] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black uppercase text-white tracking-tight flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>DISPUTE ARBITRATION & ANTI-CHEAT TICKET DESK</span>
          </h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Review contested match outcomes, wrong results, and rule breach reports.
          </p>
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filter === 'ALL' ? 'bg-white text-black shadow' : 'bg-white/5 text-gray-400'
            }`}
          >
            All ({disputes.length})
          </button>
          <button
            onClick={() => setFilter('PENDING')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filter === 'PENDING' ? 'bg-amber-500 text-black shadow' : 'bg-white/5 text-gray-400'
            }`}
          >
            Pending ({disputes.filter((d) => d.status === 'PENDING').length})
          </button>
          <button
            onClick={() => setFilter('RESOLVED')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              filter === 'RESOLVED' ? 'bg-white text-black shadow' : 'bg-white/5 text-gray-400'
            }`}
          >
            Resolved ({disputes.filter((d) => d.status !== 'PENDING').length})
          </button>
        </div>
      </div>

      {/* Disputes list */}
      {filteredDisputes.length > 0 ? (
        <div className="space-y-3.5">
          {filteredDisputes.map((d) => {
            const isPending = d.status === 'PENDING';

            return (
              <div
                key={d.id}
                className="p-5 rounded-3xl bg-[#121212] border border-white/5 space-y-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-black text-white uppercase">
                      Ticket #{d.id.slice(-6)} • {d.reason.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <span
                    className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      d.status === 'PENDING'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : d.status === 'RESOLVED'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-white/10 text-gray-400'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>

                {/* Dispute metadata Bento */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">Reporter Warrior</span>
                    <strong className="text-white">{d.filedByName}</strong>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">Match ID</span>
                    <strong className="text-gray-300 truncate block">{d.matchId}</strong>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] text-gray-400 block uppercase">Filed At</span>
                    <span className="text-gray-300">{new Date(d.createdAt).toLocaleTimeString()}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 text-xs text-gray-200">
                  <strong className="text-gray-400 font-mono block mb-1">Player Statement:</strong>
                  <p className="italic leading-relaxed font-sans">{d.description}</p>
                </div>

                {/* Proof Link if any */}
                {d.proofUrl && (
                  <div className="p-3 rounded-2xl bg-white/5 text-xs font-mono flex items-center justify-between">
                    <span className="text-gray-400">Evidence Link:</span>
                    <a
                      href={d.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#F27D26] underline truncate max-w-xs"
                    >
                      {d.proofUrl}
                    </a>
                  </div>
                )}

                {/* Resolution decision box */}
                {isPending ? (
                  <div className="pt-3 border-t border-white/5 space-y-2.5">
                    <input
                      type="text"
                      placeholder="Arbiter decision notes (e.g. Scoreboard re-examined, Team A confirmed winner)"
                      value={decisionNotesMap[d.id] || ''}
                      onChange={(e) =>
                        setDecisionNotesMap({ ...decisionNotesMap, [d.id]: e.target.value })
                      }
                      className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleResolve(d.id, 'UPHOLD', 0)}
                        className="flex-1 py-2 px-3 rounded-full bg-emerald-500 hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer"
                      >
                        Uphold & Award Team A
                      </button>

                      <button
                        onClick={() => handleResolve(d.id, 'UPHOLD', 1)}
                        className="flex-1 py-2 px-3 rounded-full bg-[#F27D26] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer"
                      >
                        Uphold & Award Team B
                      </button>

                      <button
                        onClick={() => handleResolve(d.id, 'REJECT')}
                        className="py-2 px-4 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-xs font-bold uppercase transition cursor-pointer"
                      >
                        Dismiss Dispute
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-white/5 text-xs text-gray-400 font-mono">
                    <span>Arbiter Decision: </span>
                    <strong className="text-white">{d.decisionNotes || 'Resolved by arbiter'}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl bg-[#121212] border border-white/5 text-gray-400 text-xs">
          No dispute tickets found in this category.
        </div>
      )}
    </div>
  );
};
