import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  HelpCircle,
  Sparkles,
  Compass,
  X,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
  FileText,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import {
  ReasoningAssessmentRecord,
  ReasoningDimensionKey,
  ReasoningDimensionLevel,
  LanguageMode,
} from '../types';
import { DIMENSION_METADATA, levelToLabel } from '../lib/reasoningAssessmentEngine';

interface ReasoningAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: ReasoningAssessmentRecord | null;
  language?: LanguageMode;
  onApplyNextStep?: (nextStep: string) => void;
  onOpenTrajectory?: () => void;
  onProvideFeedback?: (
    assessmentId: string,
    agreement: 'agree' | 'partly' | 'disagree',
    feedbackNote?: string
  ) => void;
}

export const ReasoningAssessmentModal: React.FC<ReasoningAssessmentModalProps> = ({
  isOpen,
  onClose,
  assessment,
  language = 'en',
  onApplyNextStep,
  onOpenTrajectory,
  onProvideFeedback,
}) => {
  const isSpanish = language === 'es';
  const [activeTab, setActiveTab] = useState<'overview' | 'dimensions' | 'evidence' | 'rigor'>('overview');
  const [expandedDimension, setExpandedDimension] = useState<ReasoningDimensionKey | null>(null);

  // Metacognitive learner feedback state
  const [feedbackChoice, setFeedbackChoice] = useState<'agree' | 'partly' | 'disagree' | null>(
    assessment?.learnerAgreement || null
  );
  const [feedbackNotes, setFeedbackNotes] = useState(assessment?.learnerFeedbackNote || '');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(!!assessment?.learnerAgreement);

  if (!isOpen || !assessment) return null;

  const handleFeedbackSubmit = async (choice: 'agree' | 'partly' | 'disagree') => {
    setFeedbackChoice(choice);
    setIsSubmittingFeedback(true);
    try {
      await fetch('/api/assessment/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: assessment.id,
          agreement: choice,
          notes: feedbackNotes,
        }),
      });
      onProvideFeedback?.(assessment.id, choice, feedbackNotes);
      setFeedbackSubmitted(true);
    } catch {
      onProvideFeedback?.(assessment.id, choice, feedbackNotes);
      setFeedbackSubmitted(true);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const getLevelBadge = (level: ReasoningDimensionLevel) => {
    switch (level) {
      case 'strong':
        return (
          <span className="px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
            {levelToLabel('strong', language)}
          </span>
        );
      case 'proficient':
        return (
          <span className="px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]">
            {levelToLabel('proficient', language)}
          </span>
        );
      case 'developing':
        return (
          <span className="px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
            {levelToLabel('developing', language)}
          </span>
        );
      case 'emerging':
        return (
          <span className="px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]">
            {levelToLabel('emerging', language)}
          </span>
        );
    }
  };

  const dimensionKeys: ReasoningDimensionKey[] = [
    'claimClarity',
    'evidenceUse',
    'logicalConnection',
    'assumptionAwareness',
    'counterargumentConsideration',
    'problemDecomposition',
    'reflectionMetacognition',
    'revisionQuality',
  ];

  return (
    <AnimatePresence>
      <div
        id="reasoning-assessment-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        onClick={onClose}
      >
        <motion.div
          id="reasoning-assessment-content"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-3xl w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[92vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <Brain className="w-5 h-5 text-[#CBD5E1]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                    {isSpanish ? 'Evaluación Formativa de Razonamiento' : 'Formative Reasoning Assessment'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-scale-3xs font-mono bg-[#E2E8F0] text-[#0F172A]">
                    {assessment.topic || (isSpanish ? 'Tesis Académica' : 'Manuscript Analysis')}
                  </span>
                </div>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {isSpanish
                    ? 'Evaluación transparente del proceso deductivo: Piensa → Explica → Desafía → Revisa → Evalúa → Crece'
                    : 'Transparent evaluation of the reasoning process: Think → Explain → Challenge → Revise → Assess → Grow'}
                </p>
              </div>
            </div>
            <button
              id="close-reasoning-assessment-btn"
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#E2E8F0] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 px-5 py-2 border-b border-[#E2E8F0] bg-[#FFFFFF] overflow-x-auto text-scale-xs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSpanish ? 'Resumen & Siguiente Paso' : 'Summary & Next Steps'}</span>
            </button>
            <button
              onClick={() => setActiveTab('dimensions')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'dimensions'
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isSpanish ? 'Dimensiones & Diagnóstico ("¿Por qué?")' : 'Reasoning Dimensions ("Why?")'}</span>
            </button>
            <button
              onClick={() => setActiveTab('evidence')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'evidence'
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isSpanish ? 'Evidencia de Crecimiento' : 'Evidence of Growth'}</span>
            </button>
            <button
              onClick={() => setActiveTab('rigor')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'rigor'
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isSpanish ? 'Rigor Dialéctico Actual' : 'Current Dialectic Rigor'}</span>
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 overflow-y-auto space-y-5 text-[#0F172A] flex-1 text-scale-xs">
            {/* TAB 1: OVERVIEW & TARGETED NEXT STEPS */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* 1. What You Did Well */}
                <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] space-y-2">
                  <div className="flex items-center gap-2 text-[#15803D] font-semibold font-serif-display text-scale-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSpanish ? '1. Lo que hiciste bien (Fortalezas observables)' : '1. What You Did Well (Observable Strengths)'}</span>
                  </div>
                  <ul className="space-y-1.5 text-[#166534] pl-5 list-disc font-serif-body">
                    {assessment.detectedStrengths.map((str, idx) => (
                      <li key={idx}>{str}</li>
                    ))}
                  </ul>
                </div>

                {/* 2. What Needs Development */}
                <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] space-y-2">
                  <div className="flex items-center gap-2 text-[#B45309] font-semibold font-serif-display text-scale-sm">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{isSpanish ? '2. Áreas en desarrollo (Oportunidades de razonamiento)' : '2. What Needs Development (Reasoning Gaps)'}</span>
                  </div>
                  <ul className="space-y-1.5 text-[#92400E] pl-5 list-disc font-serif-body">
                    {assessment.detectedAreasForGrowth.map((growth, idx) => (
                      <li key={idx}>{growth}</li>
                    ))}
                  </ul>
                </div>

                {/* 3. Targeted Next-Step Guidance */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3 shadow-vintage-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#0F172A] font-semibold font-serif-display text-scale-sm">
                      <ArrowRight className="w-4 h-4 text-[#0284C7]" />
                      <span>{isSpanish ? '3. Tu Próximo Paso Concreto' : '3. Your Targeted Next Step'}</span>
                    </div>
                    <span className="text-scale-3xs font-mono text-[#64748B] uppercase">
                      {isSpanish ? 'Evaluación → Retroalimentación → Práctica' : 'Assessment → Feedback → Practice'}
                    </span>
                  </div>
                  <p className="text-scale-xs text-[#475569] font-serif-body">
                    {isSpanish
                      ? 'La evaluación de MINTI no concluye con una nota; te proporciona acciones inmediatas para profundizar tu razonamiento:'
                      : 'MINTI’s assessment does not end with a grade; it guides your immediate next practice step:'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {assessment.nextSteps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] flex flex-col justify-between gap-2 shadow-vintage-xs"
                      >
                        <div className="space-y-1">
                          <span className="text-scale-3xs font-mono font-bold text-[#0284C7]">
                            {isSpanish ? `PASO ${idx + 1}` : `ACTION ${idx + 1}`}
                          </span>
                          <p className="text-scale-xs font-serif-body text-[#0F172A] font-medium leading-relaxed">
                            {step}
                          </p>
                        </div>
                        {onApplyNextStep && (
                          <button
                            onClick={() => {
                              onApplyNextStep(step);
                              onClose();
                            }}
                            className="self-end text-scale-3xs font-medium text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <span>{isSpanish ? 'Practicar ahora' : 'Practice now'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cognitive Trajectory Link */}
                {onOpenTrajectory && (
                  <div className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#0F172A]" />
                      <span className="font-serif-display font-semibold text-scale-xs text-[#0F172A]">
                        {isSpanish ? 'Ver Trayectoria de Razonamiento Longitudinal' : 'View Longitudinal Reasoning Trajectory'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        onOpenTrajectory();
                        onClose();
                      }}
                      className="px-3 py-1 rounded-lg bg-[#0F172A] text-[#FFFFFF] text-scale-3xs font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer"
                    >
                      {isSpanish ? 'Abrir Gráfico' : 'Open Chart'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: REASONING DIMENSIONS & "WHY" EXPLANATIONS */}
            {activeTab === 'dimensions' && (
              <div className="space-y-3">
                <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] text-scale-2xs text-[#64748B]">
                  {isSpanish
                    ? 'MINTI evalúa 8 dimensiones observables de tu pensamiento. Haz clic en cada una para examinar la evidencia empírica y la justificación transparente del diagnóstico.'
                    : 'MINTI evaluates 8 observable dimensions of your thinking. Click any dimension to inspect the exact textual evidence and transparent diagnostic explanation.'}
                </div>

                {dimensionKeys.map((key) => {
                  const dim = assessment.dimensions[key];
                  if (!dim) return null;
                  const isExpanded = expandedDimension === key;
                  const meta = DIMENSION_METADATA[key];

                  return (
                    <div
                      key={key}
                      className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-[#FFFFFF] transition-all shadow-vintage-xs"
                    >
                      <button
                        onClick={() => setExpandedDimension(isExpanded ? null : key)}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="font-serif-display font-semibold text-scale-xs text-[#0F172A]">
                            {dim.label}
                          </div>
                          {getLevelBadge(dim.level)}
                        </div>
                        <div className="flex items-center gap-2 text-[#64748B]">
                          <span className="text-scale-3xs hidden sm:inline font-mono">
                            {isExpanded ? (isSpanish ? 'Ocultar' : 'Collapse') : (isSpanish ? 'Ver por qué' : 'Inspect why')}
                          </span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-1 bg-[#FAFAFA] border-t border-[#F1F5F9] space-y-2.5 text-scale-xs font-serif-body">
                          <div>
                            <span className="text-scale-3xs font-mono font-bold uppercase text-[#64748B]">
                              {isSpanish ? '¿Qué evalúa esta dimensión?' : 'What does this dimension measure?'}
                            </span>
                            <p className="text-[#475569] text-scale-2xs mt-0.5">
                              {meta ? (isSpanish ? meta.descriptionEs : meta.descriptionEn) : ''}
                            </p>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] space-y-1">
                            <span className="text-scale-3xs font-mono font-bold uppercase text-[#0F172A] flex items-center gap-1">
                              <HelpCircle className="w-3 h-3 text-[#0284C7]" />
                              {isSpanish ? '¿Por qué MINTI detectó esto?' : 'Why MINTI detected this:'}
                            </span>
                            <p className="text-[#0F172A] text-scale-xs">{dim.whyDetected}</p>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] space-y-1">
                            <span className="text-scale-3xs font-mono font-bold uppercase text-[#15803D]">
                              {isSpanish ? 'Evidencia observable:' : 'Observable evidence in interaction:'}
                            </span>
                            <p className="text-[#334155] text-scale-xs italic">
                              &ldquo;{dim.reason}&rdquo;
                            </p>
                          </div>

                          {dim.suggestedNextStep && (
                            <div className="p-2.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] space-y-1">
                              <span className="text-scale-3xs font-mono font-bold uppercase text-[#1D4ED8]">
                                {isSpanish ? 'Siguiente paso recomendado:' : 'Suggested next practice step:'}
                              </span>
                              <p className="text-[#1E40AF] text-scale-xs">{dim.suggestedNextStep}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: EVIDENCE OF GROWTH */}
            {activeTab === 'evidence' && (
              <div className="space-y-4">
                <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] text-scale-2xs text-[#64748B]">
                  {isSpanish
                    ? 'Esta vista audita de forma transparente por qué MINTI reconoce crecimiento en tu razonamiento, contrastando tu formulación original con tu revisión tras el andamiaje socrático.'
                    : 'This view transparently audits why MINTI observes reasoning growth, contrasting your original reasoning against your revised manuscript following Socratic inquiry.'}
                </div>

                {/* Earlier Reasoning */}
                <div className="p-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] space-y-1.5 shadow-vintage-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-scale-3xs font-mono font-bold uppercase text-[#64748B]">
                      {isSpanish ? '1. Razonamiento Original' : '1. Earlier Reasoning (Original Form)'}
                    </span>
                    <span className="text-scale-3xs text-[#94A3B8] font-mono">Input inicial</span>
                  </div>
                  <blockquote className="p-3 rounded-lg bg-[#F8FAFC] border-l-2 border-[#64748B] text-scale-xs font-serif-body text-[#334155] italic">
                    &ldquo;{assessment.earlierReasoning}&rdquo;
                  </blockquote>
                </div>

                {/* Socratic Challenge Interrogation */}
                <div className="p-4 rounded-xl border border-[#CBD5E1] bg-[#F1F5F9] space-y-1.5 shadow-vintage-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-scale-3xs font-mono font-bold uppercase text-[#0F172A] flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-[#0284C7]" />
                      {isSpanish ? '2. Desafío Socrático de MINTI' : '2. MINTI Socratic Challenge'}
                    </span>
                    <span className="text-scale-3xs text-[#0284C7] font-mono">Interrogatorio Dialéctico</span>
                  </div>
                  <p className="text-scale-xs font-serif-body text-[#0F172A] font-semibold">
                    {assessment.socraticChallenge}
                  </p>
                </div>

                {/* Revised Reasoning */}
                <div className="p-4 rounded-xl border border-[#A7F3D0] bg-[#F0FDF4] space-y-1.5 shadow-vintage-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-scale-3xs font-mono font-bold uppercase text-[#047857]">
                      {isSpanish ? '3. Razonamiento Revisado y Delimitado' : '3. Revised Reasoning (Calibrated Stance)'}
                    </span>
                    <span className="text-scale-3xs text-[#047857] font-mono">Borrador Actual</span>
                  </div>
                  <blockquote className="p-3 rounded-lg bg-[#FFFFFF] border-l-2 border-[#10B981] text-scale-xs font-serif-body text-[#065F46]">
                    &ldquo;{assessment.revisedReasoning}&rdquo;
                  </blockquote>
                </div>

                {/* Observed Change Audit Note */}
                <div className="p-4 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] space-y-1.5 shadow-vintage-xs">
                  <span className="text-scale-3xs font-mono font-bold uppercase text-[#0369A1] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
                    {isSpanish ? '4. Cambio Observado (Auditoría de Crecimiento)' : '4. Observed Change (Growth Audit)'}
                  </span>
                  <p className="text-scale-xs font-serif-body text-[#0C4A6E] leading-relaxed">
                    {assessment.observedChange}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 4: DIALECTIC RIGOR SCORE BREAKDOWN */}
            {activeTab === 'rigor' && (
              <div className="space-y-4">
                {/* Clarity Callout: Current Piece of Reasoning ONLY */}
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-1 shadow-vintage-xs">
                  <div className="flex items-center gap-1.5 text-scale-xs font-serif-display font-bold text-[#0F172A]">
                    <ShieldCheck className="w-4 h-4 text-[#0F172A]" />
                    <span>{isSpanish ? 'Puntuación de Rigor Dialéctico del Texto Actual' : 'Dialectic Rigor of Current Text'}</span>
                  </div>
                  <p className="text-scale-2xs text-[#475569] font-serif-body leading-relaxed">
                    {isSpanish
                      ? 'Nota importante: Este puntaje evalúa exclusivamente la robustez del argumento presente en este manuscrito específico. NO constituye una medida de inteligencia personal, habilidad fija ni un rasgo cognitivo permanente.'
                      : 'Important clarification: This score evaluates exclusively the dialectic robustness of the current manuscript reasoning. It is NOT a measure of personal intelligence, permanent cognitive capacity, or fixed ability.'}
                  </p>
                </div>

                {/* Overall Score Badge */}
                <div className="p-5 rounded-2xl bg-[#0F172A] text-[#FFFFFF] flex items-center justify-between">
                  <div>
                    <span className="text-scale-3xs font-mono uppercase text-[#94A3B8]">
                      {isSpanish ? 'Índice de Rigor del Manuscrito' : 'Manuscript Rigor Index'}
                    </span>
                    <div className="text-scale-2xl font-serif-display font-bold text-[#FFFFFF]">
                      {assessment.rigorScore} <span className="text-scale-sm font-normal text-[#94A3B8]">/ 100</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-scale-3xs font-mono text-[#38BDF8]">
                      {assessment.rigorScore >= 80 ? (isSpanish ? 'Umbral Académico Superado' : 'Scholarly Threshold Met') : (isSpanish ? 'En Fase de Refinamiento' : 'Active Refinement Phase')}
                    </span>
                    <p className="text-scale-2xs text-[#94A3B8] font-serif-body">
                      {isSpanish ? '5 dimensiones ponderadas' : '5 weighted dimensions'}
                    </p>
                  </div>
                </div>

                {/* Underlying Dimension Breakdown */}
                <div className="space-y-3">
                  <span className="text-scale-3xs font-mono font-bold uppercase text-[#64748B]">
                    {isSpanish ? 'Desglose por componentes de razonamiento:' : 'Breakdown by Underlying Reasoning Components:'}
                  </span>

                  {[
                    { key: 'premiseCoherence', label: isSpanish ? 'Coherencia de la Premisa' : 'Premise Coherence', val: assessment.rigorBreakdown.premiseCoherence },
                    { key: 'evidenceBacking', label: isSpanish ? 'Fundamentación en Evidencia' : 'Evidence Backing', val: assessment.rigorBreakdown.evidenceBacking },
                    { key: 'counterargumentHandling', label: isSpanish ? 'Tratamiento de Contraargumentos' : 'Counterargument Handling', val: assessment.rigorBreakdown.counterargumentHandling },
                    { key: 'logicalConsistency', label: isSpanish ? 'Consistencia Lógica' : 'Logical Consistency', val: assessment.rigorBreakdown.logicalConsistency },
                    { key: 'revisionQuality', label: isSpanish ? 'Calidad de la Revisión' : 'Revision Quality', val: assessment.rigorBreakdown.revisionQuality },
                  ].map((comp) => (
                    <div key={comp.key} className="space-y-1">
                      <div className="flex justify-between text-scale-2xs font-mono text-[#475569]">
                        <span>{comp.label}</span>
                        <span className="font-semibold text-[#0F172A]">{comp.val}/100</span>
                      </div>
                      <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden border border-[#E2E8F0]">
                        <div
                          className="h-full bg-[#0F172A] rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(5, comp.val))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MANDATORY AI UNCERTAINTY EXPLICIT DISCLOSURE & METACOGNITION */}
            <div className="p-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-3">
              <div className="flex items-center gap-1.5 text-scale-2xs font-mono font-semibold text-[#475569] uppercase">
                <HelpCircle className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>{isSpanish ? 'Transparencia e Incertidumbre del Modelo de IA' : 'AI Assessment Uncertainty & Formative Purpose'}</span>
              </div>
              <p className="text-scale-xs font-serif-body text-[#475569] leading-relaxed">
                {isSpanish
                  ? 'La evaluación de MINTI es una interpretación generada por IA sobre el razonamiento demostrado en esta interacción. Utilízala como retroalimentación formativa y punto de partida dialéctico, nunca como una medida definitiva de tu capacidad.'
                  : "MINTI's assessment is an AI-generated interpretation of the reasoning shown in this interaction. Use it as formative feedback and a dialectic starting point, not as a definitive measure of ability."}
              </p>

              {/* Interactive Metacognitive Accuracy Validation */}
              <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-scale-xs font-serif-display font-semibold text-[#0F172A]">
                    {isSpanish ? '¿Consideras que esta evaluación es precisa?' : 'Do you think this assessment is accurate?'}
                  </span>
                  {feedbackSubmitted && (
                    <span className="text-scale-3xs font-mono text-[#15803D] flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {isSpanish ? 'Calibración registrada' : 'Response recorded'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleFeedbackSubmit('agree')}
                    className={`px-3 py-1 rounded-lg border text-scale-2xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      feedbackChoice === 'agree'
                        ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]'
                        : 'bg-[#FFFFFF] text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>{isSpanish ? 'Sí, coincide' : 'Yes, accurate'}</span>
                  </button>
                  <button
                    onClick={() => handleFeedbackSubmit('partly')}
                    className={`px-3 py-1 rounded-lg border text-scale-2xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      feedbackChoice === 'partly'
                        ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]'
                        : 'bg-[#FFFFFF] text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <MinusCircle className="w-3 h-3" />
                    <span>{isSpanish ? 'Parcialmente' : 'Partly'}</span>
                  </button>
                  <button
                    onClick={() => handleFeedbackSubmit('disagree')}
                    className={`px-3 py-1 rounded-lg border text-scale-2xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      feedbackChoice === 'disagree'
                        ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]'
                        : 'bg-[#FFFFFF] text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <ThumbsDown className="w-3 h-3" />
                    <span>{isSpanish ? 'No, difiero' : 'No, disagree'}</span>
                  </button>
                </div>

                {/* Optional Learner Metacognitive Note */}
                {(feedbackChoice === 'partly' || feedbackChoice === 'disagree') && !feedbackSubmitted && (
                  <div className="mt-2 space-y-1.5">
                    <input
                      type="text"
                      value={feedbackNotes}
                      onChange={(e) => setFeedbackNotes(e.target.value)}
                      placeholder={
                        isSpanish
                          ? '¿Por qué difieres? (ej. "Mencioné evidencia en el párrafo 2 que no fue computada")'
                          : 'Why do you disagree? (e.g. "I included empirical evidence in paragraph 2 that was overlooked")'
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-scale-xs font-serif-body bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#0F172A]"
                    />
                    <button
                      onClick={() => feedbackChoice && handleFeedbackSubmit(feedbackChoice)}
                      disabled={isSubmittingFeedback}
                      className="px-3 py-1 rounded-md bg-[#0F172A] text-[#FFFFFF] text-scale-3xs font-semibold hover:bg-[#1E293B] cursor-pointer"
                    >
                      {isSpanish ? 'Enviar observación' : 'Submit observation'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <span className="text-scale-3xs text-[#64748B] font-mono">
              MINTI Formative Assessment Engine • Session {assessment.sessionId.slice(-6)}
            </span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] text-scale-xs font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer shadow-vintage-xs"
            >
              {isSpanish ? 'Continuar Escribiendo' : 'Continue Writing'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
