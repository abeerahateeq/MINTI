import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  Brain,
  ShieldCheck,
  Flame,
  ArrowRight,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { LanguageMode } from '../types';

interface MilestoneCelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  level: string;
  xp: number;
  streak: number;
  milestoneTitle: string;
  milestoneDescription: string;
  badgeIcon?: 'award' | 'brain' | 'shield' | 'flame';
  language?: LanguageMode;
}

export const MilestoneCelebrationModal: React.FC<MilestoneCelebrationModalProps> = ({
  isOpen,
  onClose,
  level,
  xp,
  streak,
  milestoneTitle,
  milestoneDescription,
  badgeIcon = 'award',
  language = 'en',
}) => {
  React.useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 50,
          spread: 65,
          origin: { y: 0.65 },
          colors: ['#0F172A', '#5B1324', '#475569', '#FFFFFF'],
        });
      } catch {
        // Safe fallback
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const renderBadgeIcon = () => {
    switch (badgeIcon) {
      case 'brain':
        return <Brain className="w-8 h-8 text-[#0F172A]" />;
      case 'shield':
        return <ShieldCheck className="w-8 h-8 text-[#1B382B]" />;
      case 'flame':
        return <Flame className="w-8 h-8 text-[#5B1324]" />;
      case 'award':
      default:
        return <Award className="w-8 h-8 text-[#0F172A]" />;
    }
  };

  return (
    <AnimatePresence>
      <div
        id="milestone-celebration-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/70 backdrop-blur-xs"
        onClick={onClose}
      >
        <motion.div
          id="milestone-celebration-content"
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-lg overflow-hidden text-center"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Top Decorative Header */}
          <div className="pt-8 pb-6 px-6 bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] flex flex-col items-center">
            {/* Badge Icon Container */}
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-sm flex items-center justify-center">
                {renderBadgeIcon()}
              </div>
              <div className="absolute -bottom-1 -right-1 p-1 bg-[#0F172A] text-[#FFFFFF] rounded-full shadow-vintage-xs">
                <Sparkles className="w-3 h-3" />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] text-scale-3xs font-mono font-semibold mb-2">
              <span>{language === 'es' ? 'Hito Socrático Alcanzado' : 'Socratic Milestone Reached'}</span>
            </div>

            <h2 className="text-scale-xl font-serif-display font-bold text-[#0F172A] tracking-tight">
              {milestoneTitle}
            </h2>

            <p className="text-scale-xs text-[#475569] mt-1 max-w-xs leading-relaxed font-serif-body">
              {milestoneDescription}
            </p>
          </div>

          {/* Milestone Metrics Box */}
          <div className="px-6 pb-6 space-y-4">
            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-scale-xs shadow-vintage-xs">
              <div className="space-y-0.5">
                <div className="text-scale-3xs text-[#64748B] font-mono">{language === 'es' ? 'Rango' : 'Rank'}</div>
                <div className="font-serif-display font-bold text-[#0F172A] truncate">{level}</div>
              </div>
              <div className="space-y-0.5 border-x border-[#E2E8F0]">
                <div className="text-scale-3xs text-[#64748B] font-mono">XP Total</div>
                <div className="font-mono font-bold text-[#0F172A]">{xp} XP</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-scale-3xs text-[#64748B] font-mono">{language === 'es' ? 'Racha' : 'Streak'}</div>
                <div className="font-mono font-bold text-[#5B1324]">{streak} {language === 'es' ? 'Días' : 'Days'}</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-left text-scale-xs text-[#0F172A] flex items-start gap-2.5 shadow-vintage-xs">
              <CheckCircle2 className="w-4 h-4 text-[#0F172A] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold font-serif-display block">
                  {language === 'es' ? 'Logro de Pensamiento Crítico' : 'Critical Thinking Accomplishment'}
                </span>
                <span className="text-scale-3xs text-[#475569] leading-normal font-serif-body">
                  {language === 'es'
                    ? 'Tu manuscrito demuestra validación rigurosa de premisas y equilibrio dialéctico.'
                    : 'Your manuscript demonstrates refined premise validation and dialectic balance. Keep cultivating your authentic voice!'}
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              id="celebrate-continue-btn"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{language === 'es' ? 'Continuar Razonando' : 'Continue Writing & Reasoning'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FFFFFF]" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

