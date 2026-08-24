import React, { useState } from 'react';
import {
  Swords,
  Calendar,
  Clock,
  Users,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Plus,
  X,
  Radio,
  Lock,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MatchMode, MatchStatus } from '../../types';

interface Props {
  onSuccess: () => void;
}

export const AdminCreateMatchWizard: React.FC<Props> = ({ onSuccess }) => {
  const { adminCreateMatch, showToast } = useApp();

  // Step state
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);

  // Form states
  const [mode, setMode] = useState<MatchMode>('1V1');
  const [title, setTitle] = useState('');
  const [dateStr, setDateStr] = useState('TODAY');
  const [timeStr, setTimeStr] = useState('08:30 PM');
  const [customRoomId, setCustomRoomId] = useState('');
  const [customRoomPassword, setCustomRoomPassword] = useState('clash');
  const [streamUrl, setStreamUrl] = useState('');
  const [registrationOpenAt, setRegistrationOpenAt] = useState('Immediate (Open Now)');
  const [registrationCloseAt, setRegistrationCloseAt] = useState('15 Mins Before Start');
  const [initialStatus, setInitialStatus] = useState<MatchStatus>('REGISTRATION_OPEN');
  const [adminInstructions, setAdminInstructions] = useState(
    'Room ID & Password will be revealed to registered players 10 minutes before start. Be in Free Fire lobby on time!'
  );

  // Rules list
  const [rules, setRules] = useState<string[]>([
    'Gun Property: OFF',
    'Character Skills: OFF',
    'Unlimited Ammo: YES',
    'Headshot Only: ON',
    'No Grenades / Smoke abuse',
    'Endgame scoreboard screenshot mandatory for victory verification',
    'No Roof Camping / Toxic Emotes',
  ]);
  const [customRuleInput, setCustomRuleInput] = useState('');

  // Mode slot counts
  const slotCount = mode === '1V1' ? 2 : mode === '2V2' ? 4 : mode === '3V3' ? 6 : 8;
  const teamPlayerCount = slotCount / 2;

  const togglePresetRule = (ruleText: string) => {
    if (rules.includes(ruleText)) {
      setRules(rules.filter((r) => r !== ruleText));
    } else {
      setRules([...rules, ruleText]);
    }
  };

  const handleAddCustomRule = () => {
    if (!customRuleInput.trim()) return;
    if (rules.includes(customRuleInput.trim())) {
      showToast('Rule already exists', 'error');
      return;
    }
    setRules([...rules, customRuleInput.trim()]);
    setCustomRuleInput('');
  };

  const handleRemoveRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || `${mode} CUSTOM CLASH ARENA`;

    const success = adminCreateMatch({
      title: finalTitle,
      mode,
      status: initialStatus,
      dateStr,
      timeStr,
      scheduledTimestamp: Date.now() + 1000 * 60 * 45,
      maxPlayers: slotCount,
      rules,
      customRoomId: customRoomId.trim() || undefined,
      customRoomPassword: customRoomPassword.trim() || undefined,
      streamUrl: streamUrl.trim() || undefined,
      adminInstructions,
      registrationOpenAt,
      registrationCloseAt,
      isFeatured: true,
    });

    if (success) {
      onSuccess();
    }
  };

  const commonRulesPresets = [
    'Gun Property: OFF',
    'Character Skills: OFF',
    'Unlimited Ammo: YES',
    'Headshot Only: ON',
    'No Grenades / Flashbangs',
    'No Roof Camping / Toxic Emotes',
    'Endgame scoreboard screenshot proof mandatory',
    'PC / Emulator: PROHIBITED (Mobile Only)',
    'Match start within 5 mins of room creation',
  ];

  return (
    <div className="space-y-5 text-left">
      {/* Wizard Progress Stepper Bento */}
      <div className="rounded-3xl bg-[#121212] border border-white/5 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { num: 1, label: 'Mode' },
            { num: 2, label: 'Date' },
            { num: 3, label: 'Time' },
            { num: 4, label: 'Slots' },
            { num: 5, label: 'Rules' },
            { num: 6, label: 'Publish' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setCurrentStep(s.num as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap ${
                currentStep === s.num
                  ? 'bg-[#FF0000] text-black shadow-[0_0_12px_rgba(255,0,0,0.5)]'
                  : currentStep > s.num
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <span>{s.num}.</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* STEP 1: SELECT MODE */}
      {currentStep === 1 && (
        <div className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
              <Swords className="w-5 h-5 text-[#FF0000]" />
              <span>STEP 1: SELECT GAME BATTLE MODE</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Choose the Free Fire custom format. Slots and teams will configure automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['1V1', '2V2', '3V3', '4V4'] as MatchMode[]).map((m) => {
              const slots = m === '1V1' ? 2 : m === '2V2' ? 4 : m === '3V3' ? 6 : 8;
              const isSelected = mode === m;

              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`p-4 rounded-2xl border text-center transition cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-[#FF0000]/15 border-[#FF0000] shadow-[0_0_20px_rgba(255,0,0,0.25)]'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF0000] animate-ping" />
                  )}
                  <span className="text-2xl font-black text-white block">{m}</span>
                  <span className="text-xs font-mono font-bold text-[#F27D26] block mt-1">
                    {slots} Players Total
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">
                    {slots / 2} vs {slots / 2} Custom Duel
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
              Custom Match Title / Highlight
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g. ${mode} DESERT EAGLE NO RELOAD SHOWDOWN`}
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-lg"
            >
              <span>Next: Select Date</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SELECT DATE */}
      {currentStep === 2 && (
        <div className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#F27D26]" />
              <span>STEP 2: SELECT MATCH DATE</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Select date for the {mode} battle. Use fast presets or enter custom date.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {['TODAY', 'TOMORROW', 'THIS SATURDAY', 'SUNDAY ARENA'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDateStr(d)}
                className={`py-3 px-2 rounded-2xl border text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  dateStr === d
                    ? 'bg-[#F27D26] text-black border-[#F27D26] shadow-lg'
                    : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
              Or Specify Custom Date String
            </label>
            <input
              type="text"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              placeholder="e.g. 22 Aug 2026"
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-5 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-lg"
            >
              <span>Next: Select Time</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SELECT TIME */}
      {currentStep === 3 && (
        <div className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" />
              <span>STEP 3: SELECT MATCH TIME (IST)</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Choose schedule time. Free Fire rooms typically run in prime-time slots.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {['06:00 PM', '07:30 PM', '08:30 PM', '09:30 PM', '10:30 PM', '11:15 PM'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTimeStr(t)}
                className={`py-3 px-2 rounded-2xl border text-xs font-mono font-bold transition cursor-pointer ${
                  timeStr === t
                    ? 'bg-emerald-500 text-black border-emerald-500 shadow-lg'
                    : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
              Or Custom Time
            </label>
            <input
              type="text"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              placeholder="e.g. 09:45 PM IST"
              className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-[#FF0000]"
            />
          </div>

          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-5 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-lg"
            >
              <span>Next: Set Player Slots</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SET PLAYER SLOTS */}
      {currentStep === 4 && (
        <div className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-[#FF0000]" />
              <span>STEP 4: PLAYER SLOTS ALLOCATION</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Mode <strong className="text-white">{mode}</strong> allocates exactly{' '}
              <strong className="text-[#FF0000]">{slotCount} total slots</strong> across 2 Teams.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Team 1 Box */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase text-[#FF0000] tracking-wider">
                  TEAM A (ALPHA)
                </span>
                <span className="text-xs font-mono font-bold text-gray-400">
                  {teamPlayerCount} Slots Max
                </span>
              </div>
              <div className="space-y-2">
                {Array.from({ length: teamPlayerCount }).map((_, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs text-gray-400 font-mono"
                  >
                    <span>Slot #{i + 1}</span>
                    <span className="text-gray-500 text-[10px]">Open on Publish</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Team 2 Box */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase text-[#F27D26] tracking-wider">
                  TEAM B (BRAVO)
                </span>
                <span className="text-xs font-mono font-bold text-gray-400">
                  {teamPlayerCount} Slots Max
                </span>
              </div>
              <div className="space-y-2">
                {Array.from({ length: teamPlayerCount }).map((_, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs text-gray-400 font-mono"
                  >
                    <span>Slot #{i + teamPlayerCount + 1}</span>
                    <span className="text-gray-500 text-[10px]">Open on Publish</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-xs text-emerald-300">
              Total <strong>{slotCount} slots</strong> will be published to the Battles arena. Players can join 100% free with their verified Free Fire UID.
            </p>
          </div>

          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="px-5 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(5)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-lg"
            >
              <span>Next: Add Rules</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: ADD RULES */}
      {currentStep === 5 && (
        <div className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#F27D26]" />
              <span>STEP 5: CUSTOM ROOM RULES & ENFORCEMENT</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Select standard preset rules or type custom restrictions for this room.
            </p>
          </div>

          {/* Quick Preset Rule Toggles */}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-2">
              Quick Preset Rule Toggles
            </label>
            <div className="flex flex-wrap gap-2">
              {commonRulesPresets.map((r) => {
                const isActive = rules.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => togglePresetRule(r)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#FF0000] text-black shadow-md'
                        : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    <span>{isActive ? '✓' : '+'}</span>
                    <span>{r}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add custom rule */}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
              Add Custom Rule
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customRuleInput}
                onChange={(e) => setCustomRuleInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomRule())}
                placeholder="e.g. Only Shotgun / M1887 allowed"
                className="flex-1 bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              />
              <button
                type="button"
                onClick={handleAddCustomRule}
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black uppercase transition cursor-pointer"
              >
                Add Rule
              </button>
            </div>
          </div>

          {/* Active Rules List */}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
              Active Rules in Custom Room ({rules.length})
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs text-white"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF0000]" />
                    {rule}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRule(idx)}
                    className="text-gray-400 hover:text-[#FF0000] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="px-5 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(6)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF0000] hover:bg-white text-black text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-lg"
            >
              <span>Next: Registration & Publish</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: REGISTRATION & PUBLISH */}
      {currentStep === 6 && (
        <form onSubmit={handlePublish} className="rounded-3xl bg-[#121212] border border-white/5 p-6 shadow-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF0000]" />
              <span>STEP 6: REGISTRATION WINDOW & PUBLISH</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Configure room credentials (optional now, or can fill later before live) and publish match.
            </p>
          </div>

          {/* Review Summary Card */}
          <div className="p-4 rounded-2xl bg-black/60 border border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div>
              <span className="text-[10px] text-gray-400 block uppercase">Mode & Max Players</span>
              <strong className="text-[#FF0000] text-sm">{mode} ({slotCount} Max Players)</strong>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block uppercase">Date</span>
              <strong className="text-white">{dateStr}</strong>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block uppercase">Time</span>
              <strong className="text-white">{timeStr}</strong>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block uppercase">Entry Fee</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[11px] font-black uppercase">
                🎁 100% FREE ENTRY
              </span>
            </div>
          </div>

          {/* Arbiter Room Creation Reminder */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#F27D26] shrink-0 mt-0.5" />
            <div className="text-xs text-gray-300 space-y-1">
              <p className="font-bold text-white uppercase text-[11px] tracking-wide">
                Arbiter Room Management Workflow
              </p>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                The actual Free Fire Custom Room is created manually inside Free Fire by the Admin. Clash Arena manages tournament brackets and securely stores & displays the Room ID & Password exclusively to registered participants.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Free Fire Custom Room ID (Optional now)
              </label>
              <input
                type="text"
                value={customRoomId}
                onChange={(e) => setCustomRoomId(e.target.value)}
                placeholder="e.g. 74920194"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Registration Opening Window
              </label>
              <input
                type="text"
                value={registrationOpenAt}
                onChange={(e) => setRegistrationOpenAt(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                Registration Closing Window
              </label>
              <input
                type="text"
                value={registrationCloseAt}
                onChange={(e) => setRegistrationCloseAt(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
              Publish Status
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInitialStatus('REGISTRATION_OPEN')}
                className={`flex-1 py-2.5 rounded-2xl border text-xs font-bold uppercase transition cursor-pointer ${
                  initialStatus === 'REGISTRATION_OPEN'
                    ? 'bg-[#FF0000] text-black border-[#FF0000] shadow-md'
                    : 'bg-white/5 border-white/10 text-gray-400'
                }`}
              >
                Instant Publish (Open Reg)
              </button>
              <button
                type="button"
                onClick={() => setInitialStatus('DRAFT')}
                className={`flex-1 py-2.5 rounded-2xl border text-xs font-bold uppercase transition cursor-pointer ${
                  initialStatus === 'DRAFT'
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-white/5 border-white/10 text-gray-400'
                }`}
              >
                Save as Draft
              </button>
            </div>
          </div>

          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(5)}
              className="px-5 py-2.5 rounded-full bg-white/5 text-gray-300 text-xs font-bold uppercase cursor-pointer"
            >
              Back
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-[#FF0000] via-[#FF0000] to-[#F27D26] hover:from-white hover:to-white text-black text-xs font-black uppercase tracking-wider transition shadow-[0_0_25px_rgba(255,0,0,0.5)] cursor-pointer"
            >
              <Flame className="w-4 h-4 fill-black" />
              <span>PUBLISH CUSTOM MATCH TO ARENA</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
