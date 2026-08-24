import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AdminLoginProps {
  onBackToPlayerLogin: () => void;
  onSuccess?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onBackToPlayerLogin,
  onSuccess,
}) => {
  const { loginAdmin, showToast } = useApp();

  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!adminEmail.trim() || !password.trim()) {
      showToast('Please enter both Admin Email and Password', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginAdmin(adminEmail.trim(), password.trim());
      if (res.success) {
        showToast('Admin Arbiter Access Granted. Welcome back!', 'success');
        if (onSuccess) {
          onSuccess();
        }
      } else {
        showToast(res.message || 'Invalid admin credentials', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = () => {
    setAdminEmail('admin@clasharena.gg');
    setPassword('CLASH_ADMIN_2026');
  };

  return (
    <motion.div
      key="admin-login-component"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.25 }}
      className="bg-[#101012] border border-[#FF0000]/40 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-red-950/40 text-left relative overflow-hidden"
    >
      {/* Header Accent */}
      <div className="flex items-center gap-2 text-[#FF0000] text-xs font-black uppercase tracking-wider mb-2">
        <ShieldCheck className="w-4 h-4" />
        <span>CLASH ARENA</span>
      </div>

      <h2 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight leading-none mb-1">
        ADMIN LOGIN
      </h2>
      <p className="text-xs text-gray-400 mb-5 leading-relaxed">
        Authorized arbiters only. Match creation, room passwords, and ELO verifications are restricted.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Admin Email Field */}
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
            Admin Email
          </label>
          <div className="relative">
            <input
              type="text"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@clasharena.gg"
              className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none font-mono transition"
              autoFocus
            />
            <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-black/70 border border-white/15 focus:border-[#FF0000] rounded-2xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none font-mono transition"
            />
            <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Pre-Authorized Credentials Notice */}
        <div className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            🔑 Pre-Authorized Admin Credentials:
          </span>
          <div className="flex items-center justify-between text-[11px] font-mono text-gray-300">
            <span><code>admin@clasharena.gg</code></span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-white/10 text-white hover:bg-[#FF0000] hover:text-black transition cursor-pointer"
            >
              Fill Credentials
            </button>
          </div>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={!adminEmail.trim() || !password.trim() || isSubmitting}
          className="w-full py-3.5 rounded-full bg-[#FF0000] hover:bg-white disabled:opacity-40 text-black font-black uppercase text-xs tracking-wider transition shadow-[0_0_20px_rgba(255,0,0,0.4)] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isSubmitting ? 'LOGGING IN...' : '[ LOGIN ]'}</span>
        </button>

        {/* Back to Player Login Button */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={onBackToPlayerLogin}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>[ ← Back to Player Login ]</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
};
