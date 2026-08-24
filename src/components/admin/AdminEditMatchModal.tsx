import React, { useState } from 'react';
import { X, Edit, Swords, Calendar, Clock, Save, ShieldAlert, Key } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch, MatchMode, MatchStatus } from '../../types';

interface Props {
  match: CustomMatch;
  onClose: () => void;
}

export const AdminEditMatchModal: React.FC<Props> = ({ match, onClose }) => {
  const { adminEditMatch, showToast } = useApp();

  const [title, setTitle] = useState(match.title);
  const [mode, setMode] = useState<MatchMode>(match.mode);
  const [dateStr, setDateStr] = useState(match.dateStr);
  const [timeStr, setTimeStr] = useState(match.timeStr);
  const [customRoomId, setCustomRoomId] = useState(match.customRoomId || '');
  const [customRoomPassword, setCustomRoomPassword] = useState(match.customRoomPassword || 'clash');
  const [adminInstructions, setAdminInstructions] = useState(match.adminInstructions || '');
  const [status, setStatus] = useState<MatchStatus>(match.status);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Title cannot be empty', 'error');
      return;
    }

    adminEditMatch(match.id, {
      title: title.trim(),
      mode,
      dateStr,
      timeStr,
      customRoomId: customRoomId.trim() || undefined,
      customRoomPassword: customRoomPassword.trim() || undefined,
      adminInstructions,
      status,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 text-left relative">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-[#FF0000]" />
            <h2 className="text-xl font-black uppercase text-white tracking-tight">
              EDIT CUSTOM MATCH DETAILS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Match Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Battle Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as MatchMode)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              >
                <option value="1V1">1V1 (2 Slots)</option>
                <option value="2V2">2V2 (4 Slots)</option>
                <option value="3V3">3V3 (6 Slots)</option>
                <option value="4V4">4V4 (8 Slots)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MatchStatus)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              >
                <option value="DRAFT">Draft</option>
                <option value="REGISTRATION_OPEN">Registration Open</option>
                <option value="READY">Ready</option>
                <option value="LIVE">Live</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Date
              </label>
              <input
                type="text"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Time
              </label>
              <input
                type="text"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Free Fire Room ID
              </label>
              <input
                type="text"
                value={customRoomId}
                onChange={(e) => setCustomRoomId(e.target.value)}
                placeholder="74920194"
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Room Password
              </label>
              <input
                type="text"
                value={customRoomPassword}
                onChange={(e) => setCustomRoomPassword(e.target.value)}
                placeholder="clash"
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#FF0000]"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Arbiter Instructions
            </label>
            <textarea
              rows={2}
              value={adminInstructions}
              onChange={(e) => setAdminInstructions(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-[#FF0000] resize-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
