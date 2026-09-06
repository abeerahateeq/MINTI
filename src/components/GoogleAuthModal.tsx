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
  ShieldCheck,
  CloudCheck,
  HardDrive,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { UserProfile, LanguageMode } from '../types';
import { loginWithGooglePopup } from '../lib/firebase';
import { trackLogin, trackSignUpCompleted, trackSignUpStarted } from '../lib/analytics';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile;
  onSignInWithGoogle: (account: { displayName: string; email: string; avatarUrl?: string; uid?: string }) => void;
  onContinueAsGuest: () => void;
  language?: LanguageMode;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSignInWithGoogle,
  onContinueAsGuest,
  language = 'en',
}) => {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isAuthenticatingWithGoogle, setIsAuthenticatingWithGoogle] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const isSpanish = language === 'es';

  if (!isOpen) return null;

  const isCurrentGuest =
    currentProfile.isGuest ||
    currentProfile.email === 'guest@thinkingcopilot.app' ||
    currentProfile.uid.startsWith('usr-guest');

  const handleRealGoogleSignIn = async () => {
    setIsAuthenticatingWithGoogle(true);
    setAuthError(null);
    trackSignUpStarted('google');

    try {
      const res = await loginWithGooglePopup();
      if (res.success && res.user) {
        trackSignUpCompleted('google');
        trackLogin('google');
        onSignInWithGoogle({
          displayName: res.user.displayName,
          email: res.user.email,
          avatarUrl: res.user.avatarUrl,
          uid: res.user.uid,
        });
        onClose();
      } else {
        // Friendly fallback message for iframe or blocked popup
        const errorMsg =
          res.code === 'auth/popup-blocked'
            ? isSpanish
              ? 'La ventana emergente de Google fue bloqueada por el navegador. Permite ventanas emergentes o continúa con tu correo abajo.'
              : 'Google popup was blocked by your browser. Please allow popups or continue with your academic email below.'
            : res.code === 'auth/popup-closed-by-user'
            ? isSpanish
              ? 'El inicio de sesión fue cancelado. Puedes intentar de nuevo o continuar abajo.'
              : 'Sign-in was cancelled. You can try again or use your academic email below.'
            : isSpanish
            ? `Autenticación de Google: ${res.error || 'No se pudo conectar'}. Puedes usar tu correo abajo.`
            : `Google authentication: ${res.error || 'Could not complete'}. You can continue with your academic email below.`;
        setAuthError(errorMsg);
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Failed to authenticate with Google');
    } finally {
      setIsAuthenticatingWithGoogle(false);
    }
  };

  const quickGoogleAccounts = [
    {
      displayName: isSpanish ? 'Investigador Académico' : 'Academic Scholar',
      email: 'scholar.socrates@university.edu',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      institution: isSpanish ? 'Cuenta Universitaria' : 'University Account',
      role: isSpanish ? 'Afiliación Institucional' : 'Institutional Affiliation',
    },
    {
      displayName: isSpanish ? 'Investigador Principal' : 'Senior Researcher',
      email: 'researcher.dialectic@institution.org',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
      institution: isSpanish ? 'Licencia de Investigación' : 'Research License',
      role: isSpanish ? 'Laboratorio Dialéctico' : 'Dialectic Laboratory',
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
    }, 350);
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
    }, 350);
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
          className="relative w-full max-w-lg bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[92vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-xs flex items-center justify-center">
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
                <h3 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                  {isSpanish ? 'Autenticación Académica con Google' : 'Google Academic Authentication'}
                </h3>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {isSpanish
                    ? 'Sincroniza manuscritos, registros socráticos y credenciales de autoría'
                    : 'Synchronize manuscripts, thinking logs, and verified audit credentials'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Current State Comparison Banner: Guest vs Google */}
          <div className="px-5 py-3 bg-[#F1F5F9] border-b border-[#E2E8F0]">
            <div className="grid grid-cols-2 gap-2 text-scale-3xs font-mono">
              {/* Guest State Card */}
              <div
                className={`p-2.5 rounded-lg border transition-all ${
                  isCurrentGuest
                    ? 'bg-[#FFFFFF] border-[#0F172A] shadow-vintage-xs'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1">
                  <span className="flex items-center gap-1 text-[#475569]">
                    <HardDrive className="w-3 h-3 text-[#475569]" />
                    {isSpanish ? 'MODO INVITADO' : 'GUEST MODE'}
                  </span>
                  {isCurrentGuest && (
                    <span className="px-1.5 py-0.2 rounded bg-[#0F172A] text-[#FFFFFF] text-scale-3xs font-semibold">
                      {isSpanish ? 'ACTIVO' : 'ACTIVE'}
                    </span>
                  )}
                </div>
                <p className="text-[#64748B] text-scale-3xs font-serif-body leading-tight">
                  {isSpanish
                    ? 'Almacenamiento local en navegador. Sin sincronización en la nube.'
                    : 'Browser-local scratchpad. Session persistence without cloud backup.'}
                </p>
              </div>

              {/* Google State Card */}
              <div
                className={`p-2.5 rounded-lg border transition-all ${
                  !isCurrentGuest
                    ? 'bg-[#FFFFFF] border-[#0F172A] shadow-vintage-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1">
                  <span className="flex items-center gap-1 text-[#0F172A]">
                    <ShieldCheck className="w-3 h-3 text-[#0F172A]" />
                    {isSpanish ? 'CUENTA GOOGLE' : 'GOOGLE ACCOUNT'}
                  </span>
                  {!isCurrentGuest && (
                    <span className="px-1.5 py-0.2 rounded bg-[#1B382B] text-[#FFFFFF] text-scale-3xs font-semibold">
                      {isSpanish ? 'CONECTADO' : 'SYNCED'}
                    </span>
                  )}
                </div>
                <p className="text-[#64748B] text-scale-3xs font-serif-body leading-tight">
                  {isSpanish
                    ? 'Sincronización segura con Firebase Firestore e historial permanente.'
                    : 'Cloud Firestore archive, cross-device access & audit credentials.'}
                </p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4 text-scale-xs text-[#0F172A] overflow-y-auto">
            {/* Real Firebase Google Sign-In Primary Button */}
            <div className="space-y-2">
              <button
                type="button"
                id="google-signin-popup-btn"
                onClick={handleRealGoogleSignIn}
                disabled={isAuthenticatingWithGoogle || isSimulating}
                className="w-full py-3 px-4 rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border-2 border-[#CBD5E1] hover:border-[#4285F4] transition-all shadow-vintage-xs flex items-center justify-center gap-3 font-semibold text-scale-xs group cursor-pointer disabled:opacity-60"
              >
                {isAuthenticatingWithGoogle ? (
                  <>
                    <Loader2 className="w-4 h-4 text-[#4285F4] animate-spin" />
                    <span>{isSpanish ? 'Abriendo Google Sign-In...' : 'Opening Google Sign-In...'}</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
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
                    <span className="font-serif-display text-scale-sm">
                      {isSpanish ? 'Continuar con Google' : 'Continue with Google'}
                    </span>
                  </>
                )}
              </button>

              {/* Auth error notice with fallback helper */}
              {authError && (
                <div className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-scale-3xs text-[#991B1B] flex items-start gap-2 animate-fade-in">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span className="leading-tight">{authError}</span>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1 h-px bg-[#E2E8F0]" />
              <span className="text-scale-3xs font-mono font-semibold uppercase text-[#94A3B8]">
                {isSpanish ? 'o selecciona perfil de prueba' : 'or quick institutional profile'}
              </span>
              <div className="flex-1 h-px bg-[#E2E8F0]" />
            </div>

            {/* Quick Profile Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                  {isSpanish ? 'Perfiles de Investigación Académica' : 'Academic Research Profiles'}
                </span>
                <span className="text-scale-3xs text-[#64748B] font-mono">
                  {isSpanish ? '1 Clic' : '1-Click'}
                </span>
              </div>

              <div className="space-y-2">
                {quickGoogleAccounts.map((acc, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectAccount(acc)}
                    disabled={isSimulating || isAuthenticatingWithGoogle}
                    className="w-full p-3 rounded-xl border border-[#CBD5E1] hover:border-[#0F172A] hover:bg-[#F8FAFC] text-left transition-all flex items-center justify-between group cursor-pointer shadow-vintage-xs bg-[#FFFFFF]"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={acc.avatar}
                        alt={acc.displayName}
                        className="w-9 h-9 rounded-full object-cover border border-[#CBD5E1] shadow-xs"
                      />
                      <div>
                        <div className="font-semibold text-[#0F172A] text-scale-xs flex items-center gap-2 font-serif-display">
                          <span>{acc.displayName}</span>
                          <span className="text-scale-3xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] font-mono">
                            {acc.institution}
                          </span>
                        </div>
                        <div className="text-scale-3xs text-[#64748B] font-mono mt-0.5">{acc.email}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F172A] transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1 h-px bg-[#E2E8F0]" />
              <span className="text-scale-3xs font-mono font-semibold uppercase text-[#94A3B8]">
                {isSpanish ? 'o ingresa tu correo académico' : 'or enter academic email'}
              </span>
              <div className="flex-1 h-px bg-[#E2E8F0]" />
            </div>

            {/* Custom Google Email Form */}
            <form onSubmit={handleCustomGoogleSubmit} className="space-y-2.5">
              <div>
                <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider mb-1">
                  {isSpanish ? 'Nombre Completo / Título' : 'Full Name / Academic Title'}
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={isSpanish ? 'Ej. Dra. Elena Vance' : 'e.g., Dr. Eleanor Vance'}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-scale-xs text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-serif-display bg-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider mb-1">
                  {isSpanish ? 'Correo Electrónico Institucional de Google' : 'Google Institutional Email'}
                </label>
                <input
                  type="email"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="investigador@universidad.edu"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-scale-xs text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-mono bg-[#F8FAFC]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={!customEmail.trim() || isSimulating}
                className="w-full py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold disabled:opacity-50 transition-colors shadow-vintage-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSimulating ? (
                  <span>{isSpanish ? 'Conectando con Google...' : 'Connecting Google Account...'}</span>
                ) : (
                  <>
                    <span>{isSpanish ? 'Continuar con Correo' : 'Continue with Google Account'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#CBD5E1]" />
                  </>
                )}
              </button>
            </form>

            {/* Privacy & Academic Trust Note */}
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-scale-3xs text-[#64748B] flex items-start gap-2.5 shadow-vintage-xs">
              <Shield className="w-4 h-4 text-[#0F172A] flex-shrink-0 mt-0.5" />
              <span className="font-serif-body leading-relaxed">
                {isSpanish
                  ? 'Tus manuscritos e intervenciones dialécticas están protegidos bajo los Principios de Confianza de MINTI. Los borradores de invitados permanecen aislados en la sesión local de tu navegador.'
                  : 'Your research manuscripts and dialectic logs are strictly protected under MINTI Trust Principles. Local guest manuscripts remain private within your browser sandbox.'}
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
              className="text-[#475569] hover:text-[#0F172A] font-medium font-serif-display underline underline-offset-2 cursor-pointer"
            >
              {isSpanish ? 'Continuar en Modo Invitado Privado' : 'Continue in Private Guest Mode'}
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] hover:bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A] text-scale-xs font-medium cursor-pointer shadow-vintage-xs"
            >
              {isSpanish ? 'Cerrar' : 'Cancel'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
