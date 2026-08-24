import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Award,
  Flame,
  CheckCircle2,
  Shield,
  RotateCcw,
  X,
  MessageSquareHeart,
  FileText,
  Trash2,
  Bug,
  GraduationCap,
  Smile,
  Clock,
  Check,
  UserCheck,
  LogIn,
  ClipboardCopy,
  Languages,
  Scroll,
  History,
  Scale,
  ShieldAlert,
  Sliders,
  Filter,
} from 'lucide-react';
import { UserProfile, FeedbackItem, LanguageMode, AIContributionLogItem } from '../types';
import { MintiAvatar } from './MintiAvatar';
import { MinimalistEmptyState } from './MinimalistEmptyState';
import { translations } from '../lib/translations';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  feedbackHistory: FeedbackItem[];
  contributionLogs?: AIContributionLogItem[];
  onToggleThinkingProfile: () => void;
  onResetHistory: () => void;
  onDeleteFeedbackItem?: (id: string) => void;
  onClearFeedbackHistory?: () => void;
  onOpenGoogleAuth?: () => void;
  onOpenFeedbackModal?: () => void;
  language?: LanguageMode;
  onToggleLanguage?: (lang: LanguageMode) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  feedbackHistory = [],
  contributionLogs = [],
  onToggleThinkingProfile,
  onResetHistory,
  onDeleteFeedbackItem,
  onClearFeedbackHistory,
  onOpenGoogleAuth,
  onOpenFeedbackModal,
  language = 'en',
  onToggleLanguage,
}) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'contributions' | 'reports'>('stats');
  const [statusFilter, setStatusFilter] = useState<'all' | 'accepted' | 'rejected' | 'defended'>('all');
  const [copiedDisclosure, setCopiedDisclosure] = useState(false);
  const t = translations[language];

  if (!isOpen) return null;

  const nextLevelXP = 200;
  const progressPercent = Math.min(100, Math.round((profile.xp / nextLevelXP) * 100));
  const isGuest = profile.isGuest || profile.email === 'guest@thinkingcopilot.app' || profile.uid.startsWith('usr-guest');

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'curriculum':
        return <GraduationCap className="w-3.5 h-3.5 text-[#0F172A]" />;
      case 'bug':
        return <Bug className="w-3.5 h-3.5 text-[#5B1324]" />;
      case 'persona':
        return <Smile className="w-3.5 h-3.5 text-[#475569]" />;
      case 'feature':
        return <Sparkles className="w-3.5 h-3.5 text-[#0F172A]" />;
      default:
        return <MessageSquareHeart className="w-3.5 h-3.5 text-[#0F172A]" />;
    }
  };

  const filteredLogs = contributionLogs.filter((item) => {
    if (statusFilter === 'all') return true;
    return item.status === statusFilter;
  });

  const handleCopyDisclosureStatement = () => {
    const journalStatement = `AI ASSISTANCE DISCLOSURE & AUDIT STATEMENT
Application: MINTI (Socratic Research & Writing Companion)
Researcher / Student: ${profile.displayName} (${profile.email})
Date Generated: ${new Date().toLocaleDateString()}
Interface Language: ${language.toUpperCase()}

ACADEMIC INTEGRITY DECLARATION:
1. Human Primacy: The author conceived, designed, and maintains full intellectual ownership of all core claims, scientific hypotheses, and conclusions.
2. AI Functionality: Minti was used solely as a Socratic interlocutor (stress-testing premise validity, anticipating counter-arguments, and refining grammar).
3. Empirical Independence: AI suggestions were not treated as verified empirical citations.

RECORDED INTERVENTIONS AUDIT LOG (${contributionLogs.length} total events):
${
  contributionLogs.length === 0
    ? 'No interventions recorded.'
    : contributionLogs
        .map(
          (log, idx) =>
            `${idx + 1}. [${log.date}] ${log.actionType.toUpperCase()}: "${log.title}" -> Status: ${log.status.toUpperCase()}` +
            (log.originalText ? ` | Original: "${log.originalText}" -> Suggested: "${log.suggestedText}"` : '')
        )
        .join('\n')
}`;

    navigator.clipboard.writeText(journalStatement);
    setCopiedDisclosure(true);
    setTimeout(() => setCopiedDisclosure(false), 2500);
  };

  return (
    <AnimatePresence>
      <div
        id="profile-modal-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          id="profile-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-xl w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MintiAvatar mode="curious" size="sm" />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                    {profile.displayName}
                  </h2>
                  {isGuest ? (
                    <span className="text-scale-3xs font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]">
                      Guest Repository
                    </span>
                  ) : (
                    <span className="text-scale-3xs font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF] border border-[#1E293B]">
                      Google Archival
                    </span>
                  )}
                </div>
                <p className="text-scale-2xs text-[#64748B] font-mono">{profile.email}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Navigation & Language Setting Bar */}
          <div className="px-5 pt-2.5 pb-0 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-4 text-scale-xs">
              <button
                id="tab-profile-stats-btn"
                onClick={() => setActiveTab('stats')}
                className={`pb-2.5 text-scale-xs font-serif-display font-semibold transition-colors border-b-2 cursor-pointer ${
                  activeTab === 'stats'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {language === 'es' ? 'Perfil Cognitivo' : 'Cognitive Profile'}
              </button>

              <button
                id="tab-profile-contributions-btn"
                onClick={() => setActiveTab('contributions')}
                className={`pb-2.5 text-scale-xs font-serif-display font-semibold transition-colors border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'contributions'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <span>{language === 'es' ? 'Registro de Contribución' : 'Contribution Log'}</span>
                {contributionLogs.length > 0 && (
                  <span className="text-scale-3xs font-mono px-1.5 py-0.2 rounded-full bg-[#0F172A] text-[#FFFFFF] font-semibold">
                    {contributionLogs.length}
                  </span>
                )}
              </button>

              <button
                id="tab-profile-reports-btn"
                onClick={() => setActiveTab('reports')}
                className={`pb-2.5 text-scale-xs font-serif-display font-semibold transition-colors border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'reports'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <span>{language === 'es' ? 'Comentarios' : 'Feedback'}</span>
                {feedbackHistory.length > 0 && (
                  <span className="text-scale-3xs font-mono px-1.5 py-0.2 rounded-full bg-[#64748B] text-[#FFFFFF] font-semibold">
                    {feedbackHistory.length}
                  </span>
                )}
              </button>
            </div>

            {/* Language Setting Selector */}
            <div className="flex items-center gap-1.5 pb-2">
              <span className="text-scale-3xs font-mono font-semibold text-[#64748B] flex items-center gap-1">
                <Languages className="w-3 h-3 text-[#475569]" />
                {language === 'es' ? 'Idioma:' : 'Lang:'}
              </span>
              <div className="flex items-center rounded-lg bg-[#E2E8F0] p-0.5 text-scale-3xs font-mono font-semibold">
                <button
                  id="profile-lang-en-btn"
                  onClick={() => onToggleLanguage?.('en')}
                  className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                  title="English Interface & Gemini Academic Prompts"
                >
                  EN
                </button>
                <button
                  id="profile-lang-es-btn"
                  onClick={() => onToggleLanguage?.('es')}
                  className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                    language === 'es'
                      ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                  title="Interfaz en Español e Instrucciones Socráticas"
                >
                  ES
                </button>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-4 text-scale-xs flex-1">
            {/* Tab 1: Stats */}
            {activeTab === 'stats' && (
              <>
                {/* Level & XP Overview Card */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 shadow-vintage-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                        {t.scholarlyRank}
                      </div>
                      <div className="text-scale-base font-serif-display font-bold text-[#0F172A]">{profile.level}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                        {t.dialecticXP}
                      </div>
                      <div className="text-scale-base font-mono font-bold text-[#0F172A]">{profile.xp} XP</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-scale-2xs text-[#64748B] font-mono">
                      <span>Progression to Next Tier</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0F172A] rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Socratic Streak & Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 text-[#5B1324] text-scale-2xs font-semibold uppercase font-mono">
                      <Flame className="w-3.5 h-3.5 text-[#5B1324]" />
                      <span>{t.streakDays}</span>
                    </div>
                    <div className="text-scale-lg font-serif-display font-bold text-[#0F172A]">
                      {profile.streak} {language === 'es' ? 'Días' : 'Days'}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 text-[#1B382B] text-scale-2xs font-semibold uppercase font-mono">
                      <Shield className="w-3.5 h-3.5 text-[#1B382B]" />
                      <span>{t.authorshipDefense}</span>
                    </div>
                    <div className="text-scale-lg font-serif-display font-bold text-[#1B382B]">
                      100% Researcher
                    </div>
                  </div>
                </div>

                {/* Guest sync prompt if in guest mode */}
                {isGuest && (
                  <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-between gap-3 shadow-vintage-xs">
                    <div>
                      <div className="font-serif-display font-semibold text-[#0F172A] text-scale-xs">
                        Synchronize with Google Account
                      </div>
                      <div className="text-scale-2xs text-[#64748B] font-serif-body">
                        Safeguard manuscripts and Socratic progress across browser sessions
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenGoogleAuth?.();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold whitespace-nowrap shadow-vintage-xs cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                {/* Recent XP Activity Log */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                      Recent Dialectic Engagements
                    </span>
                    <button
                      onClick={onResetHistory}
                      className="text-[#94A3B8] hover:text-[#0F172A] text-scale-3xs font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {profile.xpHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-scale-xs shadow-vintage-xs"
                      >
                        <span className="text-[#0F172A] font-serif-display font-medium text-scale-xs">{item.action}</span>
                        <span className="font-mono font-semibold text-[#1B382B] text-scale-2xs">+{item.amount} XP</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 2: AI Contribution Log & Academic Integrity Audit */}
            {activeTab === 'contributions' && (
              <div className="space-y-3">
                {/* Academic Integrity Transparency Card */}
                <div className="p-3.5 rounded-xl bg-[#0F172A] text-[#FFFFFF] border border-[#1E293B] shadow-vintage-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Scale className="w-4 h-4 text-[#38BDF8]" />
                      <span className="font-serif-display font-bold text-scale-xs text-[#FFFFFF]">
                        {language === 'es' ? 'Auditoría de Integridad Académica' : 'Academic Integrity Transparency Log'}
                      </span>
                    </div>
                    <button
                      onClick={handleCopyDisclosureStatement}
                      className="px-2.5 py-1 rounded-md bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-scale-3xs font-mono font-semibold text-[#FFFFFF] transition-colors flex items-center gap-1.5 cursor-pointer shadow-vintage-xs"
                      title="Copy formatted disclosure statement for journal submission"
                    >
                      {copiedDisclosure ? (
                        <Check className="w-3 h-3 text-[#38BDF8]" />
                      ) : (
                        <ClipboardCopy className="w-3 h-3 text-[#CBD5E1]" />
                      )}
                      <span>{copiedDisclosure ? (language === 'es' ? 'Copiado' : 'Copied') : (language === 'es' ? 'Copiar Declaración' : 'Copy Disclosure')}</span>
                    </button>
                  </div>

                  <p className="text-scale-3xs text-[#CBD5E1] font-serif-body mt-2 leading-relaxed">
                    {language === 'es'
                      ? 'Registro cronológico inmutable de todas las intervenciones de IA (sugerencias gramaticales, desafíos de premisas y defensas) conforme a los estándares de divulgación ética para publicaciones científicas.'
                      : 'Chronological audit of all AI-assisted actions (grammar polish, argument challenges, structural inquiries) and user rejections, formatted for peer review & journal transparency.'}
                  </p>
                </div>

                {/* Filter Bar */}
                <div className="flex items-center justify-between gap-2 pt-1 border-b border-[#E2E8F0] pb-2">
                  <div className="flex items-center gap-1 text-scale-3xs font-mono">
                    <Filter className="w-3 h-3 text-[#64748B]" />
                    <span className="text-[#64748B] uppercase font-semibold">Filter:</span>
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        statusFilter === 'all'
                          ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      All ({contributionLogs.length})
                    </button>
                    <button
                      onClick={() => setStatusFilter('accepted')}
                      className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        statusFilter === 'accepted'
                          ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Accepted
                    </button>
                    <button
                      onClick={() => setStatusFilter('defended')}
                      className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        statusFilter === 'defended'
                          ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Defended
                    </button>
                    <button
                      onClick={() => setStatusFilter('rejected')}
                      className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        statusFilter === 'rejected'
                          ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Rejected
                    </button>
                  </div>
                </div>

                {/* Logs List */}
                {filteredLogs.length === 0 ? (
                  <MinimalistEmptyState
                    type="contribution_log"
                    title={
                      statusFilter === 'all'
                        ? (language === 'es' ? 'Sin registros de intervenciones' : 'No AI Interventions Logged Yet')
                        : `No ${statusFilter} records found`
                    }
                    description={
                      language === 'es'
                        ? 'Acepta sugerencias, defiende tesis o responde preguntas socráticas para generar registros de auditoría.'
                        : 'Interacting with Socratic checkpoints or applying grammar suggestions records events here for academic disclosure.'
                    }
                  />
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {filteredLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5 shadow-vintage-xs"
                      >
                        <div className="flex items-center justify-between text-scale-2xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-scale-3xs font-semibold text-[#0F172A]">
                              {log.date}
                            </span>
                            <span className="text-[#CBD5E1]">·</span>
                            <span className="text-scale-3xs font-mono uppercase text-[#475569]">
                              {log.actionType.replace('_', ' ')}
                            </span>
                          </div>

                          <span
                            className={`text-scale-3xs font-mono font-semibold px-2 py-0.5 rounded border ${
                              log.status === 'accepted'
                                ? 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]'
                                : log.status === 'defended'
                                ? 'bg-[#1B382B]/10 text-[#1B382B] border-[#1B382B]/30'
                                : log.status === 'modified'
                                ? 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/30'
                                : 'bg-[#5B1324]/10 text-[#5B1324] border-[#5B1324]/30'
                            }`}
                          >
                            {log.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="text-scale-xs font-serif-display font-semibold text-[#0F172A]">
                          {log.title}
                        </div>

                        <p className="text-scale-3xs text-[#475569] font-serif-body leading-relaxed">
                          {log.description}
                        </p>

                        {log.originalText && log.suggestedText && (
                          <div className="pt-1 text-scale-3xs font-serif-body space-y-1 border-t border-[#E2E8F0]">
                            <div className="text-[#5B1324] line-through bg-[#5B1324]/5 px-2 py-1 rounded">
                              {log.originalText}
                            </div>
                            <div className="text-[#0F172A] font-medium bg-[#FFFFFF] border border-[#CBD5E1] px-2 py-1 rounded">
                              {log.suggestedText}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Reports & Feedback Tab */}
            {activeTab === 'reports' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                    Submissions &amp; Reports ({feedbackHistory.length})
                  </span>
                  {feedbackHistory.length > 0 && (
                    <button
                      onClick={onClearFeedbackHistory}
                      className="text-[#94A3B8] hover:text-[#5B1324] text-scale-3xs font-mono cursor-pointer"
                    >
                      Clear Log
                    </button>
                  )}
                </div>

                {feedbackHistory.length === 0 ? (
                  <MinimalistEmptyState
                    title={language === 'es' ? 'Sin registros de comentarios' : 'No Feedback Logs Recorded'}
                    description={
                      language === 'es'
                        ? 'Envía observaciones o reflexiones sobre la experiencia socrática para archivarlas aquí.'
                        : 'Submit reflections, bug reports, or dialectic suggestions to archive them here.'
                    }
                    actionLabel={language === 'es' ? 'Enviar Reflexión' : 'Submit Feedback'}
                    onAction={() => {
                      onClose();
                      onOpenFeedbackModal?.();
                    }}
                    icon="feedback"
                  />
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {feedbackHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5 shadow-vintage-xs"
                      >
                        <div className="flex items-center justify-between text-scale-2xs">
                          <div className="flex items-center gap-1.5 font-serif-display font-semibold text-[#0F172A] capitalize">
                            {getCategoryIcon(item.type)}
                            <span>{item.type}</span>
                          </div>
                          <span className="text-[#94A3B8] font-mono text-scale-3xs">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-scale-xs text-[#475569] font-serif-body">{item.message}</p>
                        {item.draftTitle && (
                          <div className="text-scale-3xs text-[#0F172A] font-mono">
                            Manuscript: {item.draftTitle}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <div className="text-scale-3xs font-mono text-[#64748B]">
              MINTI Socratic Engine v2.5
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
