import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, AlertTriangle, ShieldAlert, Upload, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DisputeReason } from '../../types';

export const DisputeModal: React.FC = () => {
  const { selectedMatch, setActiveModal, fileDispute, showToast } = useApp();

  const [reason, setReason] = useState<DisputeReason>('WRONG_RESULT');
  const [description, setDescription] = useState('');
  const [hasEvidence, setHasEvidence] = useState(false);

  if (!selectedMatch) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      showToast('Please provide a brief description for the Arbiter', 'error');
      return;
    }

    fileDispute(
      selectedMatch.id,
      reason,
      description,
      hasEvidence ? 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800' : undefined
    );
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <h2 className="font-teko text-2xl font-bold uppercase tracking-wider text-white leading-none">
              REPORT MATCH / DISPUTE
            </h2>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-left">
          <div>
            <label className="text-xs font-bold text-neutral-300 uppercase font-mono block mb-1.5">
              Reason for Dispute
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as DisputeReason)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
            >
              <option value="WRONG_RESULT">Wrong Result Claimed by Opponent</option>
              <option value="CHEATING_SUSPICION">Cheating / Hack / Script Suspicion</option>
              <option value="RULE_VIOLATION">Custom Room Rule Violation (Grenade/Property)</option>
              <option value="DISCONNECT">Match Griefing / Deliberate Disconnect</option>
              <option value="ABUSIVE_BEHAVIOR">Abusive Language / Toxicity</option>
              <option value="OTHER">Other Issues</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300 uppercase font-mono block mb-1.5">
              Describe What Happened
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain rounds, score discrepancy, or player misconduct with timestamps..."
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500 placeholder-neutral-400"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300 uppercase font-mono block mb-1.5">
              Evidence Screenshot / Video
            </label>
            <button
              type="button"
              onClick={() => setHasEvidence(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-dashed border-neutral-700 text-xs text-neutral-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              {hasEvidence ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Screenshot Attached (evidence.png)</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-red-500" />
                  <span>Attach Scoreboard Proof</span>
                </>
              )}
            </button>
          </div>

          <div className="p-3 rounded-xl bg-red-950/40 border border-red-900/60 text-[11px] text-neutral-300">
            ⚠️ False dispute filings can lead to temporary account suspension. Arbiter will inspect room logs.
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="flex-1 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-teko text-lg font-bold uppercase transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-teko text-lg font-bold uppercase shadow-[0_0_15px_rgba(239,68,68,0.5)] transition"
            >
              Submit Dispute
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
