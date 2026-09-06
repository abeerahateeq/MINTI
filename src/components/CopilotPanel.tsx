import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  HelpCircle,
  Lightbulb,
  CheckCircle2,
  ChevronRight,
  X,
  LifeBuoy,
  History,
  Send,
  ShieldCheck,
  ClipboardCopy,
  Check,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Scale,
  ShieldAlert,
  Sliders,
  Layers,
  FileCheck,
  Globe,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  PersonaMode,
  SocraticCheckpoint,
  WritingSuggestion,
  QuestionStage,
  HelpStage,
  LanguageMode,
  WorkMode,
  AIContributionLogItem,
} from '../types';
import { MintiAvatar } from './MintiAvatar';
import { MinimalistEmptyState } from './MinimalistEmptyState';
import { translations, defaultGuardrails } from '../lib/translations';

interface CopilotPanelProps {
  currentMode: PersonaMode;
  activeCheckpoint: SocraticCheckpoint | null;
  suggestions: WritingSuggestion[];
  contributionLogs: AIContributionLogItem[];
  onRespondToCheckpoint: (answer: string) => void;
  onSkipCheckpoint: () => void;
  onRequestHelpLadder: (stage: HelpStage) => void;
  helpLadderData: { stage: number; content: string; options?: string[] } | null;
  onApplySuggestion: (suggestion: WritingSuggestion) => void;
  onDismissSuggestion: (id: string) => void;
  isAnalyzing: boolean;
  isProcessingStep: boolean;
  onTriggerAnalyze: () => void;
  isRescueMode: boolean;
  activeTab: 'socratic' | 'language' | 'contributions' | 'guardrails';
  setActiveTab: (tab: 'socratic' | 'language' | 'contributions' | 'guardrails') => void;
  language: LanguageMode;
  workMode: WorkMode;
  onToggleWorkMode: (mode: WorkMode) => void;
  onIntegrateBridge?: (bridgeText: string) => void;
}

export const CopilotPanel: React.FC<CopilotPanelProps> = ({
  currentMode,
  activeCheckpoint,
  suggestions,
  contributionLogs,
  onRespondToCheckpoint,
  onSkipCheckpoint,
  onRequestHelpLadder,
  helpLadderData,
  onApplySuggestion,
  onDismissSuggestion,
  isAnalyzing,
  isProcessingStep,
  onTriggerAnalyze,
  isRescueMode,
  activeTab,
  setActiveTab,
  language,
  workMode,
  onToggleWorkMode,
  onIntegrateBridge,
}) => {
  const [customAnswer, setCustomAnswer] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [currentHelpStage, setCurrentHelpStage] = useState<HelpStage>(1);
  const [copiedDisclosure, setCopiedDisclosure] = useState(false);
  const t = translations[language];

  const getPersonaSpeech = () => {
    if (isAnalyzing) return language === 'es' ? 'Analizando estructura lógica y conexiones de premisas...' : 'Analyzing argument structure and checking premise links...';
    if (workMode === 'research') {
      return language === 'es'
        ? 'Modo Investigación activo: El investigador lidera. Examinando coherencia y separación empírica.'
        : 'Research Mode active: Researcher owns the idea. Testing logical robustness and factual clarity.';
    }
    if (isRescueMode) return language === 'es' ? 'Vayamos paso a paso. Construyamos la justificación juntos.' : "Let's take this one step at a time. I'll scaffold the reasoning with you.";
    if (currentMode === 'hype') return language === 'es' ? '¡Excelente rigor! Has abordado el contraargumento directamente.' : 'Strong dialectic progress! You addressed the counter-premise directly.';
    if (currentMode === 'detective') return language === 'es' ? 'Hay un supuesto implícito aquí. Inspeccionemos la evidencia.' : "There's an implicit assumption here. Let's inspect the evidence.";
    if (activeCheckpoint?.question_stage === 'constructive_support') {
      return language === 'es' ? 'Has analizado el matiz. Sintetiza la conclusión con tus propias palabras.' : "You've worked through the nuance. Now synthesize the conclusion in your own words.";
    }
    return language === 'es' ? 'Observé una premisa clave en tu texto. Pongámosla a prueba.' : 'I noticed an interesting premise in your text. Let us test its robustness.';
  };

  const handleOptionSelect = (optionText: string) => {
    onRespondToCheckpoint(optionText);
    setCustomAnswer('');
    setShowCustomInput(false);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAnswer.trim()) return;
    onRespondToCheckpoint(customAnswer.trim());
    setCustomAnswer('');
    setShowCustomInput(false);
  };

  const handleAdvanceHelp = () => {
    const nextStage = Math.min(currentHelpStage + 1, 4) as HelpStage;
    setCurrentHelpStage(nextStage);
    onRequestHelpLadder(nextStage);
  };

  const handleCopyDisclosureStatement = () => {
    const journalStatement = `AI ASSISTANCE DISCLOSURE & AUDIT STATEMENT
Manuscript Title: ${activeCheckpoint?.issue_type || 'Scholarly Manuscript'}
AI Tool Used: MINTI (Socratic Research & Writing Companion)
Operating Mode: ${workMode.toUpperCase()} MODE
Four Principles of Trust: Verified (Human Primacy, Epistemic Role Clarity, Evidence Quarantine, Full Accountability)
Recorded Interventions (${contributionLogs.length}):
${contributionLogs.map((log) => `- [${log.date}] ${log.title}: ${log.description} (${log.status})`).join('\n') || 'None'}`;

    navigator.clipboard.writeText(journalStatement);
    setCopiedDisclosure(true);
    setTimeout(() => setCopiedDisclosure(false), 2500);
  };

  return (
    <div
      id="copilot-panel"
      className="flex flex-col h-full bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-xs overflow-hidden"
    >
      {/* Top Copilot Header with Minti & Mode */}
      <div className="p-4 bg-[#0F172A] text-[#FFFFFF] border-b border-[#1E293B]">
        <div className="flex items-start gap-3">
          {/* Mascot Swimming / Floating Wrapper */}
          <motion.div
            animate={{
              y: [-3, 3, -3],
              rotate: [-2, 2, -2],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="flex-shrink-0"
          >
            <MintiAvatar
              mode={currentMode}
              size="sm"
              isThinking={isAnalyzing || isProcessingStep}
            />
          </motion.div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="font-serif-display font-bold text-scale-sm text-[#FFFFFF]">MINTI Socratic</span>
                
                {/* Research Mode Toggle inside Copilot Panel */}
                <div className="inline-flex items-center rounded-md bg-[#020617] p-0.5 border border-[#334155]">
                  <button
                    id="copilot-mode-research-btn"
                    onClick={() => onToggleWorkMode('research')}
                    className={`px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                      workMode === 'research'
                        ? 'bg-[#1E293B] text-[#38BDF8] shadow-xs'
                        : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                    }`}
                    title="Researcher-controlled mode with 4 principles of trust & empirical quarantine"
                  >
                    <FlaskConical className="w-2.5 h-2.5" />
                    <span>Research</span>
                  </button>
                  <button
                    id="copilot-mode-student-btn"
                    onClick={() => onToggleWorkMode('student')}
                    className={`px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                      workMode === 'student'
                        ? 'bg-[#1E293B] text-[#FFFFFF] shadow-xs'
                        : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                    }`}
                    title="Student dialectic mode with step-by-step reasoning scaffolds"
                  >
                    <GraduationCap className="w-2.5 h-2.5" />
                    <span>Student</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-0.5 bg-[#020617] p-0.5 rounded-lg text-scale-xs">
                <button
                  id="tab-socratic-btn"
                  onClick={() => setActiveTab('socratic')}
                  className={`px-2 py-1 rounded-md text-scale-3xs font-medium font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                    activeTab === 'socratic'
                      ? 'bg-[#1E293B] text-[#FFFFFF] shadow-vintage-xs'
                      : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                  }`}
                  title="Socratic Interrogation"
                >
                  Socratic
                </button>
                <button
                  id="tab-language-btn"
                  onClick={() => setActiveTab('language')}
                  className={`px-2 py-1 rounded-md text-scale-3xs font-medium font-mono uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer ${
                    activeTab === 'language'
                      ? 'bg-[#1E293B] text-[#FFFFFF] shadow-vintage-xs'
                      : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                  }`}
                  title="Language Polish"
                >
                  <span>Polish</span>
                  {suggestions.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                  )}
                </button>
                <button
                  id="tab-contributions-btn"
                  onClick={() => setActiveTab('contributions')}
                  className={`px-2 py-1 rounded-md text-scale-3xs font-medium font-mono uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer ${
                    activeTab === 'contributions'
                      ? 'bg-[#1E293B] text-[#FFFFFF] shadow-vintage-xs'
                      : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                  }`}
                  title="AI Contribution Log"
                >
                  <span>Log</span>
                  {contributionLogs.length > 0 && (
                    <span className="text-scale-3xs font-mono text-[#38BDF8]">({contributionLogs.length})</span>
                  )}
                </button>
                <button
                  id="tab-guardrails-btn"
                  onClick={() => setActiveTab('guardrails')}
                  className={`px-2 py-1 rounded-md text-scale-3xs font-medium font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                    activeTab === 'guardrails'
                      ? 'bg-[#1E293B] text-[#FFFFFF] shadow-vintage-xs'
                      : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                  }`}
                  title="Trust Architecture & Guardrails"
                >
                  Trust
                </button>
              </div>
            </div>

            {/* Persona Speech Note */}
            <div className="mt-2 text-scale-xs text-[#CBD5E1] font-serif-body italic leading-relaxed">
              &ldquo;{getPersonaSpeech()}&rdquo;
            </div>
          </div>
        </div>
      </div>

      {/* Main Panel Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-scale-xs text-[#0F172A]">
        {/* Tab 1: Socratic Interrogation */}
        {activeTab === 'socratic' && (
          <>
            {/* Analyzing Loading State */}
            {isAnalyzing && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-6 h-6 border-2 border-[#0F172A] border-t-transparent rounded-full animate-spin" />
                <p className="text-scale-xs text-[#475569] font-medium font-serif-body">
                  {t.analyzingLabel}
                </p>
              </div>
            )}

            {/* Active Checkpoint Card */}
            {!isAnalyzing && activeCheckpoint && activeCheckpoint.status === 'active' && (
              <div className="space-y-3">
                {/* Issue Diagnosis Box */}
                <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2 shadow-vintage-xs">
                  <div className="flex items-center justify-between text-scale-xs">
                    <span className="font-semibold text-[#0F172A] font-serif-display uppercase text-scale-2xs tracking-wider">
                      Diagnosis: {activeCheckpoint.issue_type.replace('_', ' ')}
                    </span>
                    <span className="text-scale-3xs font-mono uppercase font-semibold px-2 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF]">
                      +{activeCheckpoint.xp_awarded} XP
                    </span>
                  </div>

                  <p className="text-scale-xs text-[#0F172A] font-medium leading-relaxed font-serif-body">
                    {activeCheckpoint.issue}
                  </p>

                  <div className="text-scale-2xs text-[#475569] pt-1.5 border-t border-[#E2E8F0]">
                    <strong className="text-[#0F172A]">{t.whyItMatters}:</strong> {activeCheckpoint.why_it_matters}
                  </div>
                </div>

                {/* Google Search Grounding: Academic Literature Verification Card */}
                {activeCheckpoint.grounding_verified && (
                  <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2.5 shadow-vintage-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-scale-xs font-serif-display font-bold text-[#0F172A]">
                        <Globe className="w-3.5 h-3.5 text-[#0F172A]" />
                        <span>
                          {language === 'es'
                            ? 'Verificación Académica (Google Search Grounding)'
                            : 'Academic Grounding (Google Search)'}
                        </span>
                      </div>
                      <span className="text-scale-3xs font-mono uppercase font-semibold px-2 py-0.5 rounded bg-[#1B382B] text-[#FFFFFF]">
                        {activeCheckpoint.grounding_status === 'empirically_supported'
                          ? language === 'es' ? 'Evidencia Fuerte' : 'Empirically Supported'
                          : activeCheckpoint.grounding_status === 'contested_in_literature'
                          ? language === 'es' ? 'Debate Abierto' : 'Contested in Literature'
                          : language === 'es' ? 'Premisa a Delimitar' : 'Needs Empirical Bounds'}
                      </span>
                    </div>

                    {activeCheckpoint.literature_context && (
                      <p className="text-scale-xs text-[#334155] font-serif-body leading-relaxed">
                        {activeCheckpoint.literature_context}
                      </p>
                    )}

                    {/* Cited Academic Sources */}
                    {activeCheckpoint.grounding_sources && activeCheckpoint.grounding_sources.length > 0 && (
                      <div className="space-y-1 pt-1.5 border-t border-[#E2E8F0]">
                        <div className="text-scale-3xs font-mono font-semibold text-[#64748B] uppercase tracking-wider flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-[#475569]" />
                          <span>{language === 'es' ? 'Publicaciones y Bases Consultadas:' : 'Consulted Academic Sources:'}</span>
                        </div>
                        <div className="space-y-1">
                          {activeCheckpoint.grounding_sources.map((src, sIdx) => (
                            <a
                              key={sIdx}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="flex items-center justify-between p-1.5 rounded-md bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-scale-3xs text-[#0F172A] font-serif-body group transition-colors"
                            >
                              <span className="truncate pr-2 font-medium group-hover:underline">
                                {src.title}
                              </span>
                              <ExternalLink className="w-3 h-3 text-[#64748B] group-hover:text-[#0F172A] flex-shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Question Section */}
                <div className="p-4 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] space-y-3 shadow-vintage-xs">
                  <div className="text-scale-xs font-semibold text-[#0F172A] flex items-center gap-1.5 font-serif-display">
                    <Lightbulb className="w-3.5 h-3.5 text-[#475569]" />
                    <span>{t.socraticCheckpoint}</span>
                  </div>

                  <p className="text-scale-xs text-[#0F172A] font-medium leading-relaxed font-serif-body text-scale-sm">
                    {activeCheckpoint.question}
                  </p>

                  {/* Pre-Generated Socratic Options */}
                  <div className="space-y-1.5 pt-1">
                    {activeCheckpoint.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleOptionSelect(opt)}
                        disabled={isProcessingStep}
                        className="w-full text-left p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-scale-xs text-[#0F172A] font-medium transition-colors flex items-start gap-2 shadow-vintage-xs cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-[#475569] mt-0.5 flex-shrink-0" />
                        <span className="font-serif-body">{opt}</span>
                      </button>
                    ))}
                  </div>

                  {/* Custom Answer Input or Toggle */}
                  {!showCustomInput ? (
                    <div className="pt-2 flex items-center justify-between border-t border-[#E2E8F0]">
                      <button
                        onClick={() => setShowCustomInput(true)}
                        className="text-[#0F172A] hover:text-[#334155] font-semibold text-scale-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3 text-[#475569]" />
                        <span>{language === 'es' ? 'Escribir respuesta propia' : 'Write custom defense'}</span>
                      </button>

                      {activeCheckpoint.can_skip && (
                        <button
                          onClick={onSkipCheckpoint}
                          className="text-[#64748B] hover:text-[#0F172A] text-scale-xs cursor-pointer"
                        >
                          {t.skipForNow}
                        </button>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleCustomSubmit} className="pt-2 space-y-2 border-t border-[#E2E8F0]">
                      <textarea
                        value={customAnswer}
                        onChange={(e) => setCustomAnswer(e.target.value)}
                        placeholder={language === 'es' ? 'Escribe tu clarificación precisa o evidencia aquí...' : 'Write your precise clarification or evidence here...'}
                        className="w-full p-2.5 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] text-scale-xs text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#0F172A] resize-none h-18 font-serif-body"
                      />
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setShowCustomInput(false)}
                          className="text-[#64748B] hover:text-[#0F172A] text-scale-xs cursor-pointer"
                        >
                          {language === 'es' ? 'Cancelar' : 'Cancel'}
                        </button>
                        <button
                          type="submit"
                          disabled={!customAnswer.trim() || isProcessingStep}
                          className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold disabled:opacity-50 shadow-vintage-xs cursor-pointer"
                        >
                          {t.submitReasoning}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Socratic Rescue Laddering */}
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between shadow-vintage-xs">
                  <div className="flex items-center gap-2">
                    <LifeBuoy className="w-4 h-4 text-[#475569]" />
                    <div>
                      <div className="font-semibold text-[#0F172A] text-scale-xs font-serif-display">{t.needHint}</div>
                      <div className="text-scale-3xs text-[#64748B] font-mono">4-Stage Socratic Ladder</div>
                    </div>
                  </div>
                  <button
                    onClick={handleAdvanceHelp}
                    className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F1F5F9] text-scale-xs font-medium text-[#0F172A] transition-colors shadow-vintage-xs cursor-pointer"
                  >
                    Stage {currentHelpStage} Scaffolding
                  </button>
                </div>

                {/* Display Help Ladder Data if Active */}
                {helpLadderData && (
                  <div className="p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2.5 shadow-vintage-xs">
                    <div className="text-scale-xs font-semibold text-[#0F172A] flex items-center justify-between font-serif-display">
                      <div className="flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-[#475569]" />
                        <span>Stage {helpLadderData.stage} Reasoning Bridge</span>
                      </div>
                      <span className="text-scale-3xs font-mono uppercase font-bold px-1.5 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF]">
                        Scaffolding
                      </span>
                    </div>
                    <p className="text-scale-xs text-[#0F172A] leading-relaxed font-serif-body">
                      {helpLadderData.content}
                    </p>

                    {/* Integrated Reasoning Bridge Action Button */}
                    {(helpLadderData.stage >= 3 || helpLadderData.content.includes('"')) && (
                      <button
                        id="integrate-help-bridge-btn"
                        onClick={() => {
                          const quoteMatch = helpLadderData.content.match(/["“](.+?)["”]/);
                          const textToIntegrate = quoteMatch ? quoteMatch[1] : helpLadderData.content;
                          if (onIntegrateBridge) {
                            onIntegrateBridge(textToIntegrate);
                          }
                        }}
                        className="w-full py-2 px-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold flex items-center justify-center gap-1.5 shadow-vintage-xs cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>{language === 'es' ? 'Integrar puente en mi manuscrito' : 'Integrate reasoning bridge into my manuscript'}</span>
                      </button>
                    )}

                    {helpLadderData.options && helpLadderData.options.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {helpLadderData.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleOptionSelect(opt)}
                            className="w-full text-left p-2 rounded bg-[#FFFFFF] border border-[#E2E8F0] text-scale-xs text-[#0F172A] hover:bg-[#F1F5F9] transition-colors font-serif-body cursor-pointer flex items-center gap-1.5"
                          >
                            <ChevronRight className="w-3 h-3 text-[#64748B] flex-shrink-0" />
                            <span>{opt}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Empty State: No Active Issues with Floating Swimming Dolphin Mascot */}
            {!isAnalyzing && (!activeCheckpoint || activeCheckpoint.status !== 'active') && (
              <div className="space-y-4">
                {/* Floating Mascot Showcase Card */}
                <div className="p-4 rounded-xl bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9] border border-[#CBD5E1] shadow-vintage-xs relative overflow-hidden">
                  <div className="flex items-center gap-3.5">
                    <motion.div
                      animate={{
                        y: [-5, 5, -5],
                        rotate: [-3, 3, -3],
                      }}
                      transition={{
                        duration: 3.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="flex-shrink-0"
                    >
                      <MintiAvatar
                        mode={currentMode}
                        size="md"
                        interactive={true}
                      />
                    </motion.div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 text-scale-2xs font-mono font-semibold text-[#0F172A]">
                        <span>Minti is Swimming Alongside</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-pulse" />
                      </div>
                      <p className="text-scale-xs text-[#475569] font-serif-body italic leading-relaxed">
                        {language === 'es'
                          ? '«Escribe tus afirmaciones. Examinaré la evidencia cuando presiones Interrogar.»'
                          : '“Draft your claims freely. I will test for implicit leaps as you write.”'}
                      </p>
                    </div>
                  </div>
                </div>

                <MinimalistEmptyState
                  type="defense"
                  title={language === 'es' ? 'Lógica del Manuscrito Coherente' : 'Dialectic Reasoning Sound'}
                  description={language === 'es' ? 'Escribe más en tu manuscrito o presiona "Interrogar Premisa" para poner a prueba tus afirmaciones.' : 'Write further claims or trigger "Interrogate Premise" to test your logic against counterarguments.'}
                  actionLabel={t.interrogatePremise}
                  onAction={onTriggerAnalyze}
                />
              </div>
            )}
          </>
        )}

        {/* Tab 2: Language Polish */}
        {activeTab === 'language' && (
          <div className="space-y-3">
            <div className="text-scale-3xs font-mono uppercase tracking-wider text-[#475569] font-semibold flex items-center justify-between">
              <span>{language === 'es' ? 'Sugerencias de Redacción Académica' : 'Academic Polish Suggestions'} ({suggestions.length})</span>
            </div>

            {suggestions.length === 0 ? (
              <MinimalistEmptyState
                type="suggestions"
                title={t.noSuggestionsTitle}
                description={t.noSuggestionsDesc}
                actionLabel={t.languagePolish}
                onAction={onTriggerAnalyze}
              />
            ) : (
              suggestions.map((sug) => {
                const categoryColors: Record<string, string> = {
                  redundancy: 'bg-amber-50 text-amber-800 border-amber-200',
                  agreement: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                  grammar: 'bg-blue-50 text-blue-800 border-blue-200',
                  spelling: 'bg-rose-50 text-rose-800 border-rose-200',
                  punctuation: 'bg-slate-50 text-slate-800 border-slate-200',
                  clarity: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                  word_choice: 'bg-purple-50 text-purple-800 border-purple-200',
                  sentence_structure: 'bg-teal-50 text-teal-800 border-teal-200',
                  style: 'bg-cyan-50 text-cyan-800 border-cyan-200',
                  code_switching: 'bg-violet-50 text-violet-800 border-violet-200',
                };
                const colorClass = categoryColors[sug.category] || 'bg-slate-50 text-slate-800 border-slate-200';

                return (
                  <div
                    key={sug.id}
                    className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] space-y-2 shadow-vintage-xs"
                  >
                    <div className="flex items-center justify-between text-scale-xs">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono uppercase tracking-wide border font-semibold ${colorClass}`}>
                          {sug.category.replace('_', ' ')}
                        </span>
                        {typeof sug.confidence === 'number' && sug.confidence > 0 && (
                          <span className="text-[10px] font-mono text-[#64748B] bg-[#F1F5F9] px-1.5 py-0.5 rounded border border-[#E2E8F0]">
                            {Math.round(sug.confidence * 100)}%
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onDismissSuggestion(sug.id)}
                        className="text-[#94A3B8] hover:text-[#0F172A] p-0.5 cursor-pointer"
                        title={language === 'es' ? 'Descartar' : 'Dismiss'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1 text-scale-xs font-serif-body">
                      <div className="text-[#5B1324] bg-[#5B1324]/5 p-1.5 rounded line-through text-scale-2xs border border-[#5B1324]/20">
                        {sug.original}
                      </div>
                      <div className="text-[#0F172A] bg-[#F1F5F9] p-1.5 rounded font-medium text-scale-2xs border border-[#CBD5E1]">
                        {sug.replacement || sug.suggestion}
                      </div>
                    </div>

                    <p className="text-scale-3xs text-[#64748B] font-serif-body">
                      {sug.reason || sug.explanation}
                    </p>

                    <button
                      onClick={() => onApplySuggestion(sug)}
                      className="w-full py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold transition-colors shadow-vintage-xs cursor-pointer"
                    >
                      {language === 'es' ? 'Aplicar Sugerencia' : 'Apply Suggestion'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: AI Contribution Log & Transparency Disclosure */}
        {activeTab === 'contributions' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-scale-xs font-serif-display font-bold text-[#0F172A]">
                  {t.aiContributionLogTitle}
                </h4>
                <p className="text-scale-3xs text-[#64748B] font-serif-body">
                  {t.aiContributionLogDesc}
                </p>
              </div>
              <button
                onClick={handleCopyDisclosureStatement}
                className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-[#F1F5F9] text-scale-3xs font-mono font-semibold text-[#0F172A] transition-colors flex items-center gap-1 cursor-pointer shadow-vintage-xs"
                title="Copy formal AI Assistance Disclosure Statement for academic submission"
              >
                {copiedDisclosure ? <Check className="w-3 h-3 text-[#1B382B]" /> : <ClipboardCopy className="w-3 h-3 text-[#475569]" />}
                <span>{copiedDisclosure ? 'Copied' : 'Disclosure'}</span>
              </button>
            </div>

            {contributionLogs.length === 0 ? (
              <MinimalistEmptyState
                type="contribution_log"
                title={t.emptyLogTitle}
                description={t.emptyLogDesc}
              />
            ) : (
              <div className="space-y-2.5">
                {contributionLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] space-y-1.5 shadow-vintage-xs"
                  >
                    <div className="flex items-center justify-between text-scale-2xs">
                      <span className="font-mono text-scale-3xs font-semibold text-[#0F172A]">
                        {log.date} — {log.actionType.replace('_', ' ')}
                      </span>
                      <span
                        className={`text-scale-3xs font-mono font-semibold px-2 py-0.5 rounded border ${
                          log.status === 'accepted'
                            ? 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]'
                            : log.status === 'defended'
                            ? 'bg-[#1B382B]/10 text-[#1B382B] border-[#1B382B]/30'
                            : 'bg-[#5B1324]/10 text-[#5B1324] border-[#5B1324]/30'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                    <div className="text-scale-xs text-[#0F172A] font-serif-display font-medium">
                      {log.title}
                    </div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">
                      {log.description}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Researcher Guardrails & Trust Architecture */}
        {activeTab === 'guardrails' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-[#0F172A] text-[#FFFFFF] border border-[#1E293B] shadow-vintage-xs">
              <div className="flex items-center gap-2 text-scale-xs font-serif-display font-bold">
                <Scale className="w-4 h-4 text-[#38BDF8]" />
                <span>{t.guardrailsTitle}</span>
              </div>
              <p className="text-scale-3xs text-[#94A3B8] font-serif-body mt-1 leading-relaxed">
                {workMode === 'research' ? t.researchModeDesc : t.studentModeDesc}
              </p>
            </div>

            <div className="space-y-2.5">
              {defaultGuardrails.map((g) => (
                <div
                  key={g.code}
                  className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] space-y-1 shadow-vintage-xs"
                >
                  <div className="flex items-center justify-between text-scale-2xs">
                    <span className="font-mono text-scale-3xs font-bold text-[#0F172A]">
                      {g.code} — {g.principle}
                    </span>
                    <span className="inline-flex items-center gap-1 text-scale-3xs font-mono font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1]">
                      <CheckCircle2 className="w-2.5 h-2.5 text-[#0F172A]" /> Verified
                    </span>
                  </div>
                  <h5 className="text-scale-xs font-serif-display font-semibold text-[#0F172A]">
                    {g.title}
                  </h5>
                  <p className="text-scale-3xs text-[#64748B] font-serif-body leading-relaxed">
                    {g.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
