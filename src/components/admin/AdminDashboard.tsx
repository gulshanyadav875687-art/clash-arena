import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  PlusCircle,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Key,
  Users,
  Clock,
  Radio,
  Trash2,
  Edit,
  Send,
  Eye,
  Trophy,
  Swords,
  Sparkles,
  LayoutDashboard,
  Film,
  Settings,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomMatch } from '../../types';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminMatchesTab } from './AdminMatchesTab';
import { AdminCreateMatchWizard } from './AdminCreateMatchWizard';
import { AdminPlayersTab } from './AdminPlayersTab';
import { AdminResultsTab } from './AdminResultsTab';
import { AdminDisputesTab } from './AdminDisputesTab';
import { AdminClipsTab } from './AdminClipsTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminEditMatchModal } from './AdminEditMatchModal';

type AdminTab =
  | 'DASHBOARD'
  | 'CREATE'
  | 'MATCHES'
  | 'PLAYERS'
  | 'RESULTS'
  | 'DISPUTES'
  | 'CLIPS'
  | 'NOTIFICATIONS'
  | 'SETTINGS';

export const AdminDashboard: React.FC = () => {
  const {
    matches,
    currentUser,
    disputes,
    clips,
    setActiveTab,
    adminSetRoomCredentials,
    adminBroadcastNotification,
    showToast,
  } = useApp();

  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('DASHBOARD');

  // Room credential modal state
  const [credentialMatch, setCredentialMatch] = useState<CustomMatch | null>(null);
  const [modalRoomId, setModalRoomId] = useState('');
  const [modalRoomPass, setModalRoomPass] = useState('clash');

  // Edit match modal state
  const [editingMatch, setEditingMatch] = useState<CustomMatch | null>(null);

  // Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  if (currentUser.role !== 'ADMIN') {
    return (
      <div className="p-8 text-center bg-[#121212] border border-red-500/30 rounded-3xl space-y-4 my-8 max-w-md mx-auto shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-500/40 flex items-center justify-center mx-auto text-[#FF0000]">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight">
          ACCESS DENIED
        </h2>
        <p className="text-xs text-gray-300 leading-relaxed font-medium">
          You do not have permission to access this area.
        </p>
        <button
          onClick={() => setActiveTab('home')}
          className="py-2.5 px-6 rounded-full bg-white text-black font-black uppercase text-xs tracking-wider hover:bg-[#FF0000] hover:text-black transition cursor-pointer shadow-lg"
        >
          Return to Player Home
        </button>
      </div>
    );
  }

  const handleOpenCredentials = (match: CustomMatch) => {
    setCredentialMatch(match);
    setModalRoomId(match.customRoomId || '');
    setModalRoomPass(match.customRoomPassword || 'clash');
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentialMatch) return;
    if (!modalRoomId.trim()) {
      showToast('Room ID cannot be empty', 'error');
      return;
    }
    adminSetRoomCredentials(credentialMatch.id, modalRoomId.trim(), modalRoomPass.trim());
    setCredentialMatch(null);
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      showToast('Title and message are required', 'error');
      return;
    }
    adminBroadcastNotification(broadcastTitle.trim(), broadcastMessage.trim());
    setBroadcastTitle('');
    setBroadcastMessage('');
  };

  const pendingDisputeCount = disputes.filter((d) => d.status === 'PENDING').length;
  const liveMatchCount = matches.filter((m) => m.status === 'LIVE').length;

  return (
    <div className="space-y-4 pb-24 pt-2">
      {/* Admin Panel Header Bento Card */}
      <div className="rounded-3xl bg-[#121212] border border-white/5 p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF0000]/10 blur-3xl rounded-full pointer-events-none" />

        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-2xl bg-[#FF0000] text-black shadow-[0_0_20px_rgba(255,0,0,0.4)]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white leading-none">
                ARBITER COMMAND CENTER
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-[#FF0000] text-black text-[9px] font-black uppercase">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-gray-400 font-sans mt-1">
              Admin-controlled match lifecycle: 1V1, 2V2, 3V3, 4V4 creation, room keys, and rating verifications.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 relative z-10 flex-wrap">
          <button
            onClick={() => setActiveAdminTab('CREATE')}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider shadow-[0_0_15px_rgba(255,0,0,0.4)] active:scale-95 transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Match</span>
          </button>
        </div>
      </div>

      {/* Admin Navigation Bar Bento */}
      <div className="flex items-center justify-start p-1.5 rounded-full bg-[#121212] border border-white/5 overflow-x-auto scrollbar-none gap-1">
        {[
          { id: 'DASHBOARD', label: '📊 Dashboard', icon: LayoutDashboard },
          { id: 'CREATE', label: '⚔️ Create Match', icon: PlusCircle, isHighlight: true },
          { id: 'MATCHES', label: `📋 Manage Matches (${matches.length})`, icon: Swords },
          { id: 'PLAYERS', label: '👥 Players', icon: Users },
          { id: 'RESULTS', label: `🏆 Results ${liveMatchCount > 0 ? `(${liveMatchCount})` : ''}`, icon: Trophy },
          { id: 'DISPUTES', label: `🚨 Disputes ${pendingDisputeCount > 0 ? `(${pendingDisputeCount})` : ''}`, icon: AlertTriangle },
          { id: 'CLIPS', label: `🎥 Clips (${clips.length})`, icon: Film },
          { id: 'NOTIFICATIONS', label: '🔔 Notifications', icon: Radio },
          { id: 'SETTINGS', label: '⚙️ Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeAdminTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveAdminTab(tab.id as AdminTab)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                isActive
                  ? tab.isHighlight
                    ? 'bg-[#FF0000] text-black shadow-[0_0_12px_rgba(255,0,0,0.5)]'
                    : 'bg-white text-black shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      {activeAdminTab === 'DASHBOARD' && (
        <AdminOverviewTab
          onNavigate={(tab) => setActiveAdminTab(tab as AdminTab)}
          onEditCredentials={handleOpenCredentials}
        />
      )}

      {activeAdminTab === 'CREATE' && (
        <AdminCreateMatchWizard onSuccess={() => setActiveAdminTab('MATCHES')} />
      )}

      {activeAdminTab === 'MATCHES' && (
        <AdminMatchesTab
          onCreateClick={() => setActiveAdminTab('CREATE')}
          onEditCredentials={handleOpenCredentials}
          onEditMatch={(m) => setEditingMatch(m)}
        />
      )}

      {activeAdminTab === 'PLAYERS' && <AdminPlayersTab />}

      {activeAdminTab === 'RESULTS' && <AdminResultsTab />}

      {activeAdminTab === 'DISPUTES' && <AdminDisputesTab />}

      {activeAdminTab === 'CLIPS' && <AdminClipsTab />}

      {activeAdminTab === 'SETTINGS' && <AdminSettingsTab />}

      {/* Notifications Sub-view */}
      {activeAdminTab === 'NOTIFICATIONS' && (
        <form
          onSubmit={handleBroadcast}
          className="p-6 rounded-3xl bg-[#121212] border border-white/5 shadow-2xl space-y-4 text-left"
        >
          <div className="border-b border-white/5 pb-3 flex items-center gap-2">
            <Radio className="w-5 h-5 text-[#FF0000] animate-pulse" />
            <h2 className="text-xl font-black uppercase text-white tracking-tight">
              BROADCAST NOTIFICATIONS & ALERTS
            </h2>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Announcement Headline
            </label>
            <input
              type="text"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              placeholder="e.g. 10 PM MEGA 4V4 SQUAD WAR ARENA SCHEDULED"
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Broadcast Message Body
            </label>
            <textarea
              rows={3}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Notify all registered players about custom room rules, slots, or timing updates..."
              className="w-full bg-black/60 border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-[#FF0000] resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,0,0,0.4)] cursor-pointer transition"
          >
            <Send className="w-4 h-4" />
            <span>PUSH BROADCAST TO ALL WARRIORS</span>
          </button>
        </form>
      )}

      {/* Set Room Credentials Modal */}
      {credentialMatch && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCredentials}
            className="w-full max-w-sm bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 text-left"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-lg font-black uppercase text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-[#F27D26]" />
                <span>SET ROOM CREDENTIALS</span>
              </h3>
              <button
                type="button"
                onClick={() => setCredentialMatch(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-400">
              Update Free Fire custom room credentials for <strong>{credentialMatch.title}</strong>.
            </p>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Free Fire Room ID
              </label>
              <input
                type="text"
                value={modalRoomId}
                onChange={(e) => setModalRoomId(e.target.value)}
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
                value={modalRoomPass}
                onChange={(e) => setModalRoomPass(e.target.value)}
                placeholder="clash"
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCredentialMatch(null)}
                className="flex-1 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-md"
              >
                Save & Alert
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Match Modal */}
      {editingMatch && (
        <AdminEditMatchModal match={editingMatch} onClose={() => setEditingMatch(null)} />
      )}
    </div>
  );
};

