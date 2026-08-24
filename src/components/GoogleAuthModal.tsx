import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  UserCheck,
  Shield,
  Sparkles,
  ArrowRight,
  LogOut,
  Check,
  Mail,
  User,
  GraduationCap,
  Scroll,
} from 'lucide-react';
import { UserProfile } from '../types';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile;
  onSignInWithGoogle: (account: { displayName: string; email: string; avatarUrl?: string }) => void;
  onContinueAsGuest: () => void;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSignInWithGoogle,
  onContinueAsGuest,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);

  if (!isOpen) return null;

  const quickGoogleAccounts = [
    {
      displayName: 'Academic Scholar',
      email: 'scholar.socrates@university.edu',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      institution: 'University Account',
    },
    {
      displayName: 'Senior Researcher',
      email: 'researcher.dialectic@institution.org',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
      institution: 'Research License',
    },
  ];

  const handleSelectAccount = (account: typeof quickGoogleAccounts[0]) => {
    setIsSimulating(true);
    setTimeout(() => {
      onSignInWithGoogle({
        displayName: account.displayName,
        email: account.email,
        avatarUrl: account.avatar,
      });
      setIsSimulating(false);
      onClose();
    }, 400);
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail) return;
    setIsSimulating(true);
    setTimeout(() => {
      const derivedName = customName.trim() || customEmail.split('@')[0];
      onSignInWithGoogle({
        displayName: derivedName,
        email: customEmail.trim(),
      });
      setIsSimulating(false);
      onClose();
    }, 400);
  };

  return (
    <AnimatePresence>
      <div
        id="google-auth-modal-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/70 backdrop-blur-xs"
        onClick={onClose}
      >
        <motion.div
          id="google-auth-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-lg overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-xs flex items-center justify-center">
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-scale-base font-serif-display font-bold text-[#0F172A]">Sign in with Google</h3>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  Synchronize manuscripts, thinking logs, and audit credentials
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4 text-scale-xs text-[#0F172A]">
            {/* Quick Demo Accounts */}
            <div className="space-y-2">
              <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                Select Google Profile
              </span>

              <div className="space-y-1.5">
                {quickGoogleAccounts.map((acc, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectAccount(acc)}
                    disabled={isSimulating}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#0F172A] hover:bg-[#F8FAFC] text-left transition-colors flex items-center justify-between group cursor-pointer shadow-vintage-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={acc.avatar}
                        alt={acc.displayName}
                        className="w-8 h-8 rounded-full object-cover border border-[#CBD5E1]"
                      />
                      <div>
                        <div className="font-semibold text-[#0F172A] text-scale-xs flex items-center gap-1.5 font-serif-display">
                          <span>{acc.displayName}</span>
                          <span className="text-scale-3xs px-1.5 py-0.2 rounded bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] font-mono">
                            {acc.institution}
                          </span>
                        </div>
                        <div className="text-scale-3xs text-[#64748B] font-mono">{acc.email}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#0F172A] transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-[#E2E8F0]" />
              <span className="text-scale-3xs font-mono font-semibold uppercase text-[#94A3B8]">or enter academic email</span>
              <div className="flex-1 h-px bg-[#E2E8F0]" />
            </div>

            {/* Custom Google Email Entry */}
            <form onSubmit={handleCustomGoogleSubmit} className="space-y-2.5">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Full Name (e.g., Dr. Eleanor Vance)"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-scale-xs text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-serif-display bg-[#F8FAFC]"
              />
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="google.account@university.edu"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-scale-xs text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-mono bg-[#F8FAFC]"
              />
              <button
                type="submit"
                disabled={!customEmail.trim() || isSimulating}
                className="w-full py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold disabled:opacity-50 transition-colors shadow-vintage-xs cursor-pointer"
              >
                {isSimulating ? 'Connecting Google Account...' : 'Continue with Email'}
              </button>
            </form>

            {/* Privacy note */}
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-scale-3xs text-[#64748B] flex items-start gap-2 shadow-vintage-xs">
              <Shield className="w-3.5 h-3.5 text-[#0F172A] flex-shrink-0 mt-0.5" />
              <span className="font-serif-body">
                Your research manuscripts and dialectic logs are strictly protected. Local guest manuscripts remain private within your browser session.
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-scale-xs">
            <button
              onClick={() => {
                onContinueAsGuest();
                onClose();
              }}
              className="text-[#64748B] hover:text-[#0F172A] font-medium font-serif-display cursor-pointer"
            >
              Continue in Guest Mode
            </button>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

