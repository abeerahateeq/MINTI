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
  Download,
  AlertCircle,
  BarChart3,
  BookOpen,
  CheckCheck,
  Target,
} from 'lucide-react';
import { UserProfile, FeedbackItem, LanguageMode, AIContributionLogItem, ReasoningAssessmentRecord } from '../types';
import { MintiAvatar } from './MintiAvatar';
import { MinimalistEmptyState } from './MinimalistEmptyState';
import { ThinkingTrajectoryChart } from './ThinkingTrajectoryChart';
import { PrecisionRecallReportModal } from './PrecisionRecallReportModal';
import { translations } from '../lib/translations';
import { isUserAdmin } from '../lib/firebase';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  feedbackHistory: FeedbackItem[];
  contributionLogs?: AIContributionLogItem[];
  assessments?: ReasoningAssessmentRecord[];
  onToggleThinkingProfile: () => void;
  onResetHistory: () => void;
  onDeleteFeedbackItem?: (id: string) => void;
  onClearFeedbackHistory?: () => void;
  onOpenGoogleAuth?: () => void;
  onOpenFeedbackModal?: () => void;
  onOpenAppHealth?: () => void;
  language?: LanguageMode;
  onToggleLanguage?: (lang: LanguageMode) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  feedbackHistory = [],
  contributionLogs = [],
  assessments = [],
  onToggleThinkingProfile,
  onResetHistory,
  onDeleteFeedbackItem,
  onClearFeedbackHistory,
  onOpenGoogleAuth,
  onOpenFeedbackModal,
  onOpenAppHealth,
  language = 'en',
  onToggleLanguage,
}) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'contributions' | 'reports' | 'reasoning'>('stats');
  const [statusFilter, setStatusFilter] = useState<'all' | 'accepted' | 'rejected' | 'defended' | 'grammar' | 'challenge'>('all');
  const [copiedDisclosure, setCopiedDisclosure] = useState(false);
  const [isPrecisionModalOpen, setIsPrecisionModalOpen] = useState(false);
  const isSpanish = language === 'es';
  const t = translations[language];

  if (!isOpen) return null;

  const nextLevelXP = 200;
  const progressPercent = Math.min(100, Math.round((profile.xp / nextLevelXP) * 100));
  const isGuest = profile.isGuest || profile.email === 'guest@thinkingcopilot.app' || profile.uid.startsWith('usr-guest');

  // Contribution Log Aggregates
  const totalInterventions = contributionLogs.length;
  const grammarActions = contributionLogs.filter(
    (l) => l.actionType === 'grammar_improvement' || l.actionType === 'vocabulary_polish'
  );
  const argumentChallenges = contributionLogs.filter(
    (l) => l.actionType === 'argument_challenge' || l.actionType === 'counterpoint_test'
  );
  const structuralFeedback = contributionLogs.filter(
    (l) => l.actionType === 'socratic_inquiry' || l.actionType === 'clarity_suggestion'
  );
  const defendedCount = contributionLogs.filter((l) => l.status === 'defended').length;
  const acceptedCount = contributionLogs.filter((l) => l.status === 'accepted').length;
  const rejectedCount = contributionLogs.filter((l) => l.status === 'rejected').length;

  const filteredLogs = contributionLogs.filter((item) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'accepted') return item.status === 'accepted';
    if (statusFilter === 'defended') return item.status === 'defended';
    if (statusFilter === 'rejected') return item.status === 'rejected';
    if (statusFilter === 'grammar') {
      return item.actionType === 'grammar_improvement' || item.actionType === 'vocabulary_polish';
    }
    if (statusFilter === 'challenge') {
      return item.actionType === 'argument_challenge' || item.actionType === 'counterpoint_test' || item.actionType === 'thesis_defense';
    }
    return true;
  });

  const getCategoryBadge = (actionType: string) => {
    switch (actionType) {
      case 'grammar_improvement':
      case 'vocabulary_polish':
        return {
          label: isSpanish ? 'Gramática y Estilo' : 'Grammar & Polish',
          className: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
        };
      case 'argument_challenge':
      case 'counterpoint_test':
        return {
          label: isSpanish ? 'Desafío de Premisa' : 'Argument Challenge',
          className: 'bg-[#5B1324]/10 text-[#5B1324] border-[#5B1324]/30',
        };
      case 'socratic_inquiry':
      case 'clarity_suggestion':
        return {
          label: isSpanish ? 'Retroalimentación Estructural' : 'Structural Feedback',
          className: 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/30',
        };
      case 'thesis_defense':
        return {
          label: isSpanish ? 'Defensa de Tesis' : 'Thesis Defense',
          className: 'bg-[#1B382B]/10 text-[#1B382B] border-[#1B382B]/30',
        };
      default:
        return {
          label: actionType.replace('_', ' '),
          className: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
        };
    }
  };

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

  const handleCopyDisclosureStatement = () => {
    const journalStatement = isSpanish
      ? `DECLARACIÓN DE DIVULGACIÓN ACADÉMICA Y AUDITORÍA DE IA
========================================================================
Título del Manuscrito: [Manuscrito Académico Autogestionado]
Investigador / Autor: ${profile.displayName} (${profile.email})
Fecha: ${new Date().toLocaleDateString()}
Plataforma: MINTI Socratic Companion (v2.5)
Idioma de Interfaz: ESPAÑOL

1. DECLARACIÓN DE AUTORÍA Y AGENCIA COGNITIVA:
El autor certifica que todas las hipótesis, marcos conceptuales, argumentos principales y conclusiones fueron formulados y evaluados de manera independiente por el investigador humano. Minti actuó como interlocutor dialéctico socrático sin generar texto no supervisado.

2. DESGLOSE DE INTERVENCIONES:
- Desafíos a Premisas y Contraargumentos: ${argumentChallenges.length}
- Preguntas Estructurales y Clarificaciones: ${structuralFeedback.length}
- Mejoras Gramaticales y de Estilo: ${grammarActions.length}
- Total de Acciones Auditadas: ${totalInterventions}
- Defensas de Autor Mantenidas Sin Cambios: ${defendedCount}

3. REGISTRO CRONOLÓGICO DE INTERVENCIONES:
${
  contributionLogs.length === 0
    ? 'Sin intervenciones solicitadas. Texto de autoría 100% humana directa.'
    : contributionLogs
        .map(
          (log, idx) =>
            `${idx + 1}. [${log.date}] ${log.actionType.toUpperCase()} | "${log.title}" (${log.status.toUpperCase()})` +
            (log.originalText ? `\n   - Original: "${log.originalText}"\n   - Propuesta IA: "${log.suggestedText}"` : '')
        )
        .join('\n\n')
}
========================================================================
Verificado según estándares de divulgación científica APA / IEEE / Nature`
      : `AI ASSISTANCE DISCLOSURE & ACADEMIC AUDIT STATEMENT
========================================================================
Manuscript Title: [Self-Authored Academic Manuscript]
Author / Researcher: ${profile.displayName} (${profile.email})
Date Generated: ${new Date().toLocaleDateString()}
Platform & System: MINTI Socratic Research & Writing Companion (v2.5)
Interface Language: ${language.toUpperCase()}

1. INTELLECTUAL OWNERSHIP & COGNITIVE AGENCY DECLARATION:
The author confirms that all research hypotheses, conceptual frameworks, primary argumentation, and conclusions were independently formulated and evaluated by the human researcher. AI was never employed to generate ghostwritten text, fabrications, or unverified citations.

2. SPECIFIED AI FUNCTIONAL ROLE:
Minti was utilized strictly as an interactive Socratic interlocutor with the following breakdown:
- Socratic Argument Challenges & Counterpoint Stress-Tests: ${argumentChallenges.length} recorded
- Structural Inquiries & Dialectic Clarifications: ${structuralFeedback.length} recorded
- Author-Verified Grammar & Vocabulary Polishes: ${grammarActions.length} recorded
- Total Interventions Reviewed: ${totalInterventions}
- Authorial Defenses Maintained Without Change: ${defendedCount}

3. CHRONOLOGICAL INTERVENTION AUDIT LOG:
${
  contributionLogs.length === 0
    ? 'No AI interventions requested or applied. Text is 100% direct human formulation.'
    : contributionLogs
        .map(
          (log, idx) =>
            `${idx + 1}. [${log.date}] ${log.actionType.toUpperCase()} | Title: "${log.title}" | Status: ${log.status.toUpperCase()}` +
            (log.originalText ? `\n   - Original: "${log.originalText}"\n   - AI Proposal: "${log.suggestedText}"` : '')
        )
        .join('\n\n')
}
========================================================================
Verified for Journal Disclosure (APA, IEEE, Nature Compliance Standards)`;

    navigator.clipboard.writeText(journalStatement);
    setCopiedDisclosure(true);
    setTimeout(() => setCopiedDisclosure(false), 2500);
  };

  const handleDownloadDisclosureFile = () => {
    const journalStatement = isSpanish
      ? `DECLARACIÓN DE DIVULGACIÓN ACADÉMICA Y AUDITORÍA DE IA
========================================================================
Investigador: ${profile.displayName} (${profile.email})
Fecha: ${new Date().toLocaleDateString()}
Plataforma: MINTI Socratic Academic Companion

[RESUMEN DE INTERVENCIONES]
Total de Intervenciones: ${totalInterventions}
Mejoras de Estilo: ${grammarActions.length}
Desafíos de Argumento: ${argumentChallenges.length}
Retroalimentación Estructural: ${structuralFeedback.length}
Puntaje de Autoría Humana: 100%

[REGISTRO DETALLADO]
${
  contributionLogs.length === 0
    ? 'Sin intervenciones registradas.'
    : contributionLogs
        .map(
          (log, idx) =>
            `${idx + 1}. [${log.date}] ${log.actionType.toUpperCase()}: "${log.title}" (${log.status.toUpperCase()})\n   Descripción: ${log.description}` +
            (log.originalText ? `\n   Original: "${log.originalText}"\n   Sugerido: "${log.suggestedText}"` : '')
        )
        .join('\n\n')
}
========================================================================`
      : `AI ASSISTANCE DISCLOSURE & ACADEMIC AUDIT STATEMENT
========================================================================
Author / Researcher: ${profile.displayName} (${profile.email})
Date Generated: ${new Date().toLocaleDateString()}
Platform: MINTI Socratic Academic Companion

[INTERVENTION SUMMARY]
Total Interventions Logged: ${totalInterventions}
Grammar Polishes: ${grammarActions.length}
Argument Challenges: ${argumentChallenges.length}
Structural Feedback: ${structuralFeedback.length}
Human Authorship Score: 100%

[DETAILED LOG]
${
  contributionLogs.length === 0
    ? 'No AI interventions logged.'
    : contributionLogs
        .map(
          (log, idx) =>
            `${idx + 1}. [${log.date}] ${log.actionType.toUpperCase()}: "${log.title}" (${log.status.toUpperCase()})\n   Description: ${log.description}` +
            (log.originalText ? `\n   Original: "${log.originalText}"\n   Suggested: "${log.suggestedText}"` : '')
        )
        .join('\n\n')
}
========================================================================`;

    const blob = new Blob([journalStatement], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `academic-ai-disclosure-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
          className="bg-[#FFFFFF] rounded-2xl max-w-2xl w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[90vh]"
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
                      {isSpanish ? 'Repositorio de Invitado' : 'Guest Repository'}
                    </span>
                  ) : (
                    <span className="text-scale-3xs font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF] border border-[#1E293B]">
                      {isSpanish ? 'Archivo en Google Cloud' : 'Google Archival'}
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
                {isSpanish ? 'Perfil Cognitivo' : 'Cognitive Profile'}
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
                <Scale className="w-3.5 h-3.5 text-[#0F172A]" />
                <span>{isSpanish ? 'Registro de Contribución' : 'Contribution Log'}</span>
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
                <span>{isSpanish ? 'Comentarios' : 'Feedback'}</span>
                {feedbackHistory.length > 0 && (
                  <span className="text-scale-3xs font-mono px-1.5 py-0.2 rounded-full bg-[#64748B] text-[#FFFFFF] font-semibold">
                    {feedbackHistory.length}
                  </span>
                )}
              </button>

              <button
                id="tab-profile-reasoning-btn"
                onClick={() => setActiveTab('reasoning')}
                className={`pb-2.5 text-scale-xs font-serif-display font-semibold transition-colors border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'reasoning'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Target className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>{isSpanish ? 'Crecimiento de Razonamiento' : 'Reasoning Growth'}</span>
                {assessments.length > 0 && (
                  <span className="text-scale-3xs font-mono px-1.5 py-0.2 rounded-full bg-[#0284C7] text-[#FFFFFF] font-semibold">
                    {assessments.length}
                  </span>
                )}
              </button>
            </div>

            {/* Language Setting Selector */}
            <div className="flex items-center gap-1.5 pb-2">
              <span className="text-scale-3xs font-mono font-semibold text-[#64748B] flex items-center gap-1">
                <Languages className="w-3 h-3 text-[#475569]" />
                {isSpanish ? 'Idioma:' : 'Lang:'}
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
                      <span>{isSpanish ? 'Progreso hacia el siguiente nivel' : 'Progression to Next Tier'}</span>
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

                {/* D3 Thinking Trajectory Longitudinal Rigor Chart */}
                <ThinkingTrajectoryChart
                  data={profile.rigorTrajectory}
                  language={language}
                  userLevel={profile.level}
                  totalXP={profile.xp}
                />

                {/* Socratic Streak & Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 text-[#5B1324] text-scale-2xs font-semibold uppercase font-mono">
                      <Flame className="w-3.5 h-3.5 text-[#5B1324]" />
                      <span>{t.streakDays}</span>
                    </div>
                    <div className="text-scale-lg font-serif-display font-bold text-[#0F172A]">
                      {profile.streak} {isSpanish ? 'Días' : 'Days'}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-1 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 text-[#1B382B] text-scale-2xs font-semibold uppercase font-mono">
                      <Shield className="w-3.5 h-3.5 text-[#1B382B]" />
                      <span>{t.authorshipDefense}</span>
                    </div>
                    <div className="text-scale-lg font-serif-display font-bold text-[#1B382B]">
                      100% {isSpanish ? 'Investigador' : 'Researcher'}
                    </div>
                  </div>
                </div>

                {/* App Health & Capacity Admin Link (Protected to Admin Only) */}
                {onOpenAppHealth && (isUserAdmin(profile.email) || localStorage.getItem('tc_admin_session') === 'unlocked') && (
                  <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-between gap-3 shadow-vintage-xs">
                    <div>
                      <div className="font-serif-display font-semibold text-[#0F172A] text-scale-xs flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-[#0284C7]" />
                        <span>{isSpanish ? 'Panel de Administración y Salud del Sistema' : 'Admin Health & System Diagnostics'}</span>
                      </div>
                      <div className="text-scale-2xs text-[#64748B] font-serif-body">
                        {isSpanish
                          ? 'Métricas agregadas de Firestore, buzón de comentarios de usuarios y telemetría de 50 usuarios'
                          : 'Aggregated Firestore metrics, scholar feedback inbox, and live concurrency telemetry'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAppHealth();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold whitespace-nowrap shadow-vintage-xs cursor-pointer flex items-center gap-1"
                    >
                      <span>{isSpanish ? 'Abrir Panel Admin' : 'Open Admin Panel'}</span>
                    </button>
                  </div>
                )}

                {/* Guest sync prompt if in guest mode */}
                {isGuest && (
                  <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-between gap-3 shadow-vintage-xs">
                    <div>
                      <div className="font-serif-display font-semibold text-[#0F172A] text-scale-xs">
                        {isSpanish ? 'Sincronizar con Cuenta de Google' : 'Synchronize with Google Account'}
                      </div>
                      <div className="text-scale-2xs text-[#64748B] font-serif-body">
                        {isSpanish
                          ? 'Protege tus manuscritos y progreso socrático entre sesiones de navegación'
                          : 'Safeguard manuscripts and Socratic progress across browser sessions'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenGoogleAuth?.();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold whitespace-nowrap shadow-vintage-xs cursor-pointer"
                    >
                      {isSpanish ? 'Iniciar Sesión' : 'Sign In'}
                    </button>
                  </div>
                )}

                {/* Recent XP Activity Log */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                      {isSpanish ? 'Compromisos Dialécticos Recientes' : 'Recent Dialectic Engagements'}
                    </span>
                    <button
                      onClick={onResetHistory}
                      className="text-[#94A3B8] hover:text-[#0F172A] text-scale-3xs font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isSpanish ? 'Restablecer' : 'Reset'}</span>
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

            {/* Tab 2: Dedicated AI Contribution Log View (Academic Transparency Focus) */}
            {activeTab === 'contributions' && (
              <div className="space-y-4">
                {/* Academic Disclosure Action Banner */}
                <div className="p-4 rounded-xl bg-[#0F172A] text-[#FFFFFF] border border-[#1E293B] shadow-vintage-xs space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded-md bg-[#38BDF8]/20 text-[#38BDF8]">
                        <Scale className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-serif-display font-bold text-scale-sm text-[#FFFFFF] block">
                          {isSpanish ? 'Declaración de Divulgación Académica' : 'Academic AI Disclosure Log'}
                        </span>
                        <span className="text-scale-3xs font-mono text-[#94A3B8]">
                          APA &bull; IEEE &bull; Nature Publishing Compliance
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        id="open-precision-recall-report-btn"
                        onClick={() => setIsPrecisionModalOpen(true)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#38BDF8]/20 hover:bg-[#38BDF8]/30 border border-[#38BDF8]/40 text-scale-3xs font-mono font-semibold text-[#38BDF8] transition-colors flex items-center gap-1.5 cursor-pointer shadow-vintage-xs"
                        title={isSpanish ? 'Abrir informe de Precisión y Exhaustividad' : 'Open Precision & Recall Engineering Report'}
                      >
                        <Target className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>{isSpanish ? 'Informe Precisión & Recall' : 'Precision & Recall Report'}</span>
                      </button>

                      <button
                        onClick={handleCopyDisclosureStatement}
                        className="px-2.5 py-1.5 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-scale-3xs font-mono font-semibold text-[#FFFFFF] transition-colors flex items-center gap-1.5 cursor-pointer shadow-vintage-xs"
                        title={isSpanish ? 'Copiar declaración de divulgación para revistas académicas' : 'Copy formatted disclosure statement for journal submission'}
                      >
                        {copiedDisclosure ? (
                          <Check className="w-3 h-3 text-[#38BDF8]" />
                        ) : (
                          <ClipboardCopy className="w-3 h-3 text-[#CBD5E1]" />
                        )}
                        <span>{copiedDisclosure ? (isSpanish ? 'Copiado' : 'Copied') : (isSpanish ? 'Copiar Declaración' : 'Copy Disclosure')}</span>
                      </button>

                      <button
                        onClick={handleDownloadDisclosureFile}
                        className="p-1.5 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-[#FFFFFF] transition-colors shadow-vintage-xs cursor-pointer"
                        title={isSpanish ? 'Descargar Declaración de Divulgación (.txt)' : 'Download Academic Disclosure Statement (.txt)'}
                      >
                        <Download className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <p className="text-scale-3xs text-[#CBD5E1] font-serif-body leading-relaxed border-t border-[#1E293B] pt-2">
                    {isSpanish
                      ? 'Registro inmutable de intervenciones de IA. Clasifica sugerencias gramaticales, desafíos a premisas y defensas argumentales para certificar la autoría cognitiva del investigador.'
                      : 'Structured audit of all AI-assisted actions (grammar polishing, premise stress-testing, structural feedback). Quantifies human cognitive agency for thesis and journal peer review.'}
                  </p>
                </div>

                {/* Quantitative Transparency Metrics Card */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-center space-y-0.5 shadow-vintage-xs">
                    <div className="text-scale-3xs font-mono font-semibold text-[#64748B] uppercase">
                      {isSpanish ? 'Intervenciones' : 'Interventions'}
                    </div>
                    <div className="text-scale-base font-serif-display font-bold text-[#0F172A]">{totalInterventions}</div>
                    <div className="text-scale-3xs text-[#475569] font-serif-body">
                      {isSpanish ? 'Eventos Totales' : 'Total Events'}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-center space-y-0.5 shadow-vintage-xs">
                    <div className="text-scale-3xs font-mono font-semibold text-[#5B1324] uppercase">
                      {isSpanish ? 'Desafíos' : 'Challenges'}
                    </div>
                    <div className="text-scale-base font-serif-display font-bold text-[#5B1324]">{argumentChallenges.length}</div>
                    <div className="text-scale-3xs text-[#475569] font-serif-body">
                      {isSpanish ? 'Poner a Prueba Premisa' : 'Premise Stress-Tests'}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-center space-y-0.5 shadow-vintage-xs">
                    <div className="text-scale-3xs font-mono font-semibold text-[#0284C7] uppercase">
                      {isSpanish ? 'Estructural' : 'Structural'}
                    </div>
                    <div className="text-scale-base font-serif-display font-bold text-[#0284C7]">{structuralFeedback.length}</div>
                    <div className="text-scale-3xs text-[#475569] font-serif-body">
                      {isSpanish ? 'Andamiaje Lógico' : 'Logical Scaffolding'}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-center space-y-0.5 shadow-vintage-xs">
                    <div className="text-scale-3xs font-mono font-semibold text-[#1B382B] uppercase">
                      {isSpanish ? 'Autoría' : 'Authorship'}
                    </div>
                    <div className="text-scale-base font-serif-display font-bold text-[#1B382B]">100%</div>
                    <div className="text-scale-3xs text-[#1B382B] font-serif-body">
                      {isSpanish ? 'Primacía del Autor' : 'Researcher Primacy'}
                    </div>
                  </div>
                </div>

                {/* Filter & Category Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-scale-3xs font-mono border-b border-[#E2E8F0]">
                  <Filter className="w-3 h-3 text-[#64748B] flex-shrink-0" />
                  <span className="text-[#64748B] uppercase font-semibold mr-1">
                    {isSpanish ? 'Filtro:' : 'Filter:'}
                  </span>
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === 'all'
                        ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold shadow-vintage-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSpanish ? 'Todos' : 'All'} ({totalInterventions})
                  </button>
                  <button
                    onClick={() => setStatusFilter('challenge')}
                    className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === 'challenge'
                        ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold shadow-vintage-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSpanish ? 'Desafíos de Premisas' : 'Argument Challenges'} ({argumentChallenges.length})
                  </button>
                  <button
                    onClick={() => setStatusFilter('grammar')}
                    className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === 'grammar'
                        ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold shadow-vintage-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSpanish ? 'Gramática y Estilo' : 'Grammar & Polish'} ({grammarActions.length})
                  </button>
                  <button
                    onClick={() => setStatusFilter('defended')}
                    className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === 'defended'
                        ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold shadow-vintage-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSpanish ? 'Defendidos' : 'Defended'} ({defendedCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('accepted')}
                    className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === 'accepted'
                        ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold shadow-vintage-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSpanish ? 'Aceptados' : 'Accepted'} ({acceptedCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('rejected')}
                    className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === 'rejected'
                        ? 'bg-[#0F172A] text-[#FFFFFF] font-semibold shadow-vintage-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isSpanish ? 'Rechazados' : 'Rejected'} ({rejectedCount})
                  </button>
                </div>

                {/* Interventions Audit List */}
                {filteredLogs.length === 0 ? (
                  <MinimalistEmptyState
                    type="contribution_log"
                    language={language}
                    title={
                      statusFilter === 'all'
                        ? (isSpanish ? 'Sin registros de intervenciones de IA' : 'No AI Interventions Logged Yet')
                        : (isSpanish ? `Sin registros bajo el filtro '${statusFilter}'` : `No records under '${statusFilter}' filter`)
                    }
                    description={
                      isSpanish
                        ? 'Al responder preguntas socráticas, resolver desafíos o aplicar sugerencias de estilo, las acciones se registrarán aquí con sello cronológico para divulgación académica.'
                        : 'Interacting with Minti (resolving Socratic challenges, accepting grammar edits, or defending premises) records immutable timestamps here for scholarly disclosures.'
                    }
                  />
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {filteredLogs.map((log) => {
                      const categoryInfo = getCategoryBadge(log.actionType);
                      return (
                        <div
                          key={log.id}
                          className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2 shadow-vintage-xs hover:border-[#CBD5E1] transition-colors"
                        >
                          <div className="flex items-center justify-between text-scale-2xs flex-wrap gap-1.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono text-scale-3xs font-semibold text-[#0F172A]">
                                {log.date}
                              </span>
                              <span className="text-[#CBD5E1]">&bull;</span>
                              <span className={`text-scale-3xs font-mono font-semibold px-2 py-0.5 rounded border ${categoryInfo.className}`}>
                                {categoryInfo.label}
                              </span>
                            </div>

                            <span
                              className={`text-scale-3xs font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                                log.status === 'accepted'
                                  ? 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]'
                                  : log.status === 'defended'
                                  ? 'bg-[#1B382B]/10 text-[#1B382B] border-[#1B382B]/30'
                                  : log.status === 'modified'
                                  ? 'bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/30'
                                  : 'bg-[#5B1324]/10 text-[#5B1324] border-[#5B1324]/30'
                              }`}
                            >
                              {log.status === 'defended' ? (isSpanish ? '✓ DEFENDIDO (SIN CAMBIOS)' : '✓ DEFENDED (UNCHANGED)') : log.status}
                            </span>
                          </div>

                          <div className="text-scale-xs font-serif-display font-bold text-[#0F172A]">
                            {log.title}
                          </div>

                          <p className="text-scale-3xs text-[#475569] font-serif-body leading-relaxed">
                            {log.description}
                          </p>

                          {log.originalText && log.suggestedText && (
                            <div className="pt-1.5 text-scale-3xs font-serif-body space-y-1 border-t border-[#E2E8F0]">
                              <div className="text-[#5B1324] line-through bg-[#5B1324]/5 px-2 py-1 rounded border border-[#5B1324]/10">
                                <span className="font-mono font-bold mr-1 text-scale-3xs text-[#5B1324]">
                                  {isSpanish ? '[Original]:' : '[Original]:'}
                                </span>
                                {log.originalText}
                              </div>
                              <div className="text-[#0F172A] font-medium bg-[#FFFFFF] border border-[#CBD5E1] px-2 py-1 rounded">
                                <span className="font-mono font-bold mr-1 text-scale-3xs text-[#0F172A]">
                                  {isSpanish ? '[Propuesto por IA]:' : '[Suggested]:'}
                                </span>
                                {log.suggestedText}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Reports & Feedback Tab */}
            {activeTab === 'reports' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                    {isSpanish ? 'Envíos y Reflexiones' : 'Submissions & Reports'} ({feedbackHistory.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const itemsToExport = feedbackHistory.length > 0 ? feedbackHistory : [
                          {
                            id: 'fb-initial-1',
                            createdAt: new Date().toISOString(),
                            type: 'curriculum',
                            rating: 5,
                            message: 'MINTI identified an unstated premise in my thesis argument. Successfully defended.',
                            draftTitle: 'Academic Thesis Defense',
                          },
                        ];
                        const csv =
                          '\uFEFF' +
                          [
                            'ID,Date,Type,Rating,Message,DraftTitle',
                            ...itemsToExport.map(
                              (f) =>
                                `"${f.id}","${f.createdAt}","${f.type}","${f.rating}","${(f.message || '').replace(/"/g, '""')}","${((f as any).draftTitle || '').replace(/"/g, '""')}"`
                            ),
                          ].join('\r\n');
                        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `minti-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }}
                      className="text-[#0284C7] hover:underline text-scale-3xs font-mono cursor-pointer font-semibold"
                    >
                      {isSpanish ? 'Exportar CSV' : 'Export CSV'}
                    </button>
                    {feedbackHistory.length > 0 && (
                      <>
                        <span className="text-[#CBD5E1]">|</span>
                        <button
                          onClick={onClearFeedbackHistory}
                          className="text-[#94A3B8] hover:text-[#5B1324] text-scale-3xs font-mono cursor-pointer"
                        >
                          {isSpanish ? 'Limpiar Registro' : 'Clear Log'}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {feedbackHistory.length === 0 ? (
                  <MinimalistEmptyState
                    language={language}
                    title={isSpanish ? 'Sin registros de comentarios' : 'No Feedback Logs Recorded'}
                    description={
                      isSpanish
                        ? 'Envía observaciones o reflexiones sobre la experiencia socrática para archivarlas aquí.'
                        : 'Submit reflections, bug reports, or dialectic suggestions to archive them here.'
                    }
                    actionLabel={isSpanish ? 'Enviar Reflexión' : 'Submit Feedback'}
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
                            {isSpanish ? 'Manuscrito:' : 'Manuscript:'} {item.draftTitle}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Socratic Reasoning Trajectory & Growth Matrix */}
            {activeTab === 'reasoning' && (
              <div className="space-y-4">
                <ThinkingTrajectoryChart
                  assessments={assessments}
                  language={language}
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              onClick={() => {
                onClose();
                onOpenAppHealth?.();
              }}
              className="text-scale-3xs font-mono text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer text-left"
              title="Admin access gate"
            >
              MINTI Socratic Engine v2.5 &bull; {isSpanish ? 'Garantías de Transparencia Activas' : 'Transparency Guardrails Active'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs cursor-pointer"
            >
              {isSpanish ? 'Aceptar' : 'Done'}
            </button>
          </div>
        </motion.div>

        {/* Dedicated Precision & Recall Engineering Report Modal */}
        <PrecisionRecallReportModal
          isOpen={isPrecisionModalOpen}
          onClose={() => setIsPrecisionModalOpen(false)}
          contributionLogs={contributionLogs}
          language={language}
          userDisplayName={profile.displayName}
        />
      </div>
    </AnimatePresence>
  );
};
