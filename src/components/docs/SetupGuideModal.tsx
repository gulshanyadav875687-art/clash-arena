import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, X, Code, Smartphone, Database, ShieldCheck, Terminal, Copy, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SetupGuideModal: React.FC = () => {
  const { setActiveModal, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FIREBASE' | 'FLUTTER_APK'>('OVERVIEW');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSection(id);
    showToast('Code copied to clipboard!', 'info');
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const flutterBuildCommand = `# Flutter Production Build Commands:
flutter pub get

# 1. Build universal release APK
flutter build apk --release

# 2. Build Split Per-ABI APKs (smaller file size for arm64-v8a, armeabi-v7a)
flutter build apk --split-per-abi --release

# 3. Build Google Play Store Android App Bundle (AAB)
flutter build appbundle --release`;

  const firestoreRulesSnippet = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }
    function isAdmin() {
      return isSignedIn() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'ADMIN';
    }
    match /users/{userId} {
      allow read: if true;
      allow create: if isSignedIn();
      allow update: if isSignedIn() && (request.auth.uid == userId || isAdmin());
    }
    match /matches/{matchId} {
      allow read: if true;
      allow create, delete: if isAdmin();
      allow update: if isAdmin() || (
        isSignedIn() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['joinedPlayers'])
      );
    }
  }
}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto text-left"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-red-500" />
            <h2 className="font-teko text-2xl font-bold uppercase tracking-wider text-white">
              DEVELOPER & PRODUCTION SETUP GUIDE
            </h2>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-neutral-900 border border-neutral-800 my-4">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`py-2 rounded-xl text-xs font-bold uppercase transition ${
              activeTab === 'OVERVIEW' ? 'bg-neutral-800 text-white shadow' : 'text-neutral-400'
            }`}
          >
            Core Architecture
          </button>
          <button
            onClick={() => setActiveTab('FIREBASE')}
            className={`py-2 rounded-xl text-xs font-bold uppercase transition ${
              activeTab === 'FIREBASE' ? 'bg-neutral-800 text-white shadow' : 'text-neutral-400'
            }`}
          >
            Firebase & Security
          </button>
          <button
            onClick={() => setActiveTab('FLUTTER_APK')}
            className={`py-2 rounded-xl text-xs font-bold uppercase transition ${
              activeTab === 'FLUTTER_APK' ? 'bg-neutral-800 text-white shadow' : 'text-neutral-400'
            }`}
          >
            Flutter & APK Build
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-3 text-xs text-neutral-300">
            <div className="p-3.5 rounded-2xl bg-red-950/30 border border-red-900/60">
              <span className="font-teko text-xl font-bold text-red-400 uppercase tracking-wider block">
                ADMIN-CONTROLLED CUSTOM MATCH COMMUNITY
              </span>
              <p className="mt-1 leading-relaxed">
                Clash Arena is architected around an authoritative arbiter model. Players never create matches. Instead, verified Admins create custom rooms, specify Free Fire room rules (1v1, 2v2, 3v3, 4v4), publish Room IDs & Passwords, and arbitrate post-match victory screenshots.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-2">
              <span className="font-teko text-lg font-bold text-white uppercase tracking-wider block">
                CORE WORKFLOW PIPELINE
              </span>
              <ol className="list-decimal pl-4 space-y-1">
                <li><strong>Admin Creates Match:</strong> Mode, scheduled time, slot quota, and fair play rules.</li>
                <li><strong>Player Joins:</strong> User claims a slot (100% Free Entry).</li>
                <li><strong>Admin Opens Custom Room:</strong> Sets Room ID and Password in Free Fire.</li>
                <li><strong>Match Goes LIVE:</strong> Registered players join the lobby; spectators watch live feed.</li>
                <li><strong>Scoreboard Verification:</strong> Endgame screenshot submitted, verified by Arbiter, Elo ratings updated (+25 / -20).</li>
              </ol>
            </div>
          </div>
        )}

        {/* Tab 2: Firebase */}
        {activeTab === 'FIREBASE' && (
          <div className="space-y-3 text-xs text-neutral-300">
            <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-900/60 space-y-2">
              <span className="font-teko text-lg font-bold text-amber-400 uppercase tracking-wider block">
                PHONE AUTH & SMS REGION SETUP
              </span>
              <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed text-neutral-300">
                <li>
                  <strong>Enable Phone Provider:</strong> In Firebase Console &gt; <em>Authentication</em> &gt; <em>Sign-in method</em> &gt; Enable <strong>Phone</strong>.
                </li>
                <li>
                  <strong>Enable SMS Region Policy (India +91):</strong> In Firebase Console &gt; <em>Authentication</em> &gt; <em>Settings</em> tab &gt; <em>SMS Region Policy</em> &gt; Select <strong>Allow all regions</strong> or add <strong>India (+91)</strong>.
                </li>
                <li>
                  <strong>Phone Numbers for Testing:</strong> Under <em>Sign-in method &gt; Phone &gt; Phone numbers for testing</em>, add numbers (e.g. <code className="text-amber-300">+91 9876543210</code> with code <code className="text-amber-300">123456</code>) for instant verification without carrier charges.
                </li>
              </ul>
            </div>

            <p>
              The application uses Firestore database schema structure with strict role-based access rules:
            </p>

            <div className="p-3 rounded-2xl bg-black border border-neutral-800 font-mono text-[11px]">
              <div className="flex items-center justify-between text-neutral-400 pb-2 mb-2 border-b border-neutral-800">
                <span>firestore.rules</span>
                <button
                  onClick={() => handleCopyCode(firestoreRulesSnippet, 'rules')}
                  className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                >
                  {copiedSection === 'rules' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection === 'rules' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto text-neutral-300">{firestoreRulesSnippet}</pre>
            </div>
          </div>
        )}

        {/* Tab 3: Flutter & APK Build */}
        {activeTab === 'FLUTTER_APK' && (
          <div className="space-y-3 text-xs text-neutral-300">
            <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
              <span className="font-teko text-lg font-bold text-amber-400 uppercase tracking-wider block">
                ANDROID BUILD PREREQUISITES
              </span>
              <p>1. Flutter SDK 3.24+ & Dart 3.5+</p>
              <p>2. Android SDK with Build Tools 34.0.0 (API Level 34+)</p>
              <p>3. `google-services.json` placed inside `/android/app/` directory</p>
            </div>

            <div className="p-3 rounded-2xl bg-black border border-neutral-800 font-mono text-[11px]">
              <div className="flex items-center justify-between text-neutral-400 pb-2 mb-2 border-b border-neutral-800">
                <span>Terminal Command</span>
                <button
                  onClick={() => handleCopyCode(flutterBuildCommand, 'build')}
                  className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                >
                  {copiedSection === 'build' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection === 'build' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto text-emerald-400">{flutterBuildCommand}</pre>
            </div>

            <p className="text-[11px] text-neutral-400">
              Output release artifacts will be generated in:
              <br />
              <code className="text-white font-mono">build/app/outputs/flutter-apk/app-release.apk</code>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
