import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Compass,
  Download,
  X,
  Target,
  AlertCircle,
  Lightbulb,
  CheckCircle2,
  Brain,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { EducatorClassOverview, LanguageMode, ReasoningDimensionKey } from '../types';
import { DIMENSION_METADATA } from '../lib/reasoningAssessmentEngine';

interface EducatorInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: LanguageMode;
}

export const EducatorInsightsModal: React.FC<EducatorInsightsModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
}) => {
  const isSpanish = language === 'es';
  const [overview, setOverview] = useState<EducatorClassOverview | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    fetch(`/api/educator/overview?lang=${language}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.overview) {
          setOverview(data.overview);
        }
      })
      .catch((err) => console.error('Error fetching educator overview:', err))
      .finally(() => setIsLoading(false));
  }, [isOpen, language]);

  if (!isOpen) return null;

  const handleExportJSON = () => {
    if (!overview) return;
    const blob = new Blob([JSON.stringify(overview, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MINTI_Class_Reasoning_Overview_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
        id="educator-insights-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        onClick={onClose}
      >
        <motion.div
          id="educator-insights-content"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-3xl w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <Users className="w-5 h-5 text-[#CBD5E1]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                    {isSpanish ? 'Visión General de Razonamiento del Aula' : 'Class Reasoning Overview'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-scale-3xs font-mono bg-[#E2E8F0] text-[#0F172A]">
                    {isSpanish ? 'Vista del Educador' : 'Educator View'}
                  </span>
                </div>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {isSpanish
                    ? 'Agregación formativa y anónima: ¿En qué tienen dificultades mis alumnos y qué enseñar después?'
                    : 'Formative, privacy-conscious cohort aggregation: What are my learners struggling with, and what should I teach next?'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#E2E8F0] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-5 text-scale-xs text-[#0F172A]">
            {isLoading ? (
              <div className="p-8 text-center text-[#64748B] font-mono text-scale-xs animate-pulse">
                {isSpanish ? 'Cargando síntesis formativa de la clase...' : 'Aggregating cohort reasoning records...'}
              </div>
            ) : overview ? (
              <>
                {/* Cohort Key Benchmark Card */}
                <div className="p-4 rounded-xl bg-[#0F172A] text-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-vintage-xs">
                  <div>
                    <span className="text-scale-3xs font-mono uppercase text-[#94A3B8]">
                      {isSpanish ? 'Muestra Agregada del Grupo' : 'Aggregated Cohort Sample'}
                    </span>
                    <div className="text-scale-xl font-serif-display font-bold text-[#FFFFFF] mt-0.5">
                      {overview.totalAssessments} {isSpanish ? 'Evaluaciones Formativas' : 'Formative Assessments Analyzed'}
                    </div>
                    <p className="text-scale-2xs text-[#CBD5E1] font-serif-body mt-1">
                      {overview.dimensionDistributions.evidenceUse?.summaryStatement}
                    </p>
                  </div>
                  <div className="p-3 bg-[#1E293B] rounded-xl border border-[#334155] sm:max-w-xs space-y-1">
                    <span className="text-scale-3xs font-mono text-[#38BDF8] uppercase flex items-center gap-1">
                      <Target className="w-3 h-3" />
                      {isSpanish ? 'Intervención Pedagógica Sugerida' : 'Recommended Class Intervention'}
                    </span>
                    <p className="text-scale-xs font-serif-body text-[#F8FAFC]">
                      {overview.suggestedInstructionalFocus}
                    </p>
                  </div>
                </div>

                {/* Primary Pedagogical Answer Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] space-y-2 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 font-serif-display font-semibold text-scale-xs text-[#B45309]">
                      <AlertCircle className="w-4 h-4" />
                      <span>{isSpanish ? '¿Qué están desafiando más los alumnos?' : 'What are learners struggling with?'}</span>
                    </div>
                    <p className="text-scale-xs font-serif-body text-[#92400E] leading-relaxed">
                      {isSpanish
                        ? 'La justificación mediante datos empíricos y el examen de supuestos no declarados representan los mayores cuellos de botella deductivos.'
                        : 'Distinguishing causal claims from empirical backing and identifying unstated assumptions represent the highest-frequency reasoning bottlenecks.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] space-y-2 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 font-serif-display font-semibold text-scale-xs text-[#15803D]">
                      <Lightbulb className="w-4 h-4" />
                      <span>{isSpanish ? '¿Qué enseñar o practicar en la próxima sesión?' : 'What should I teach or practice next?'}</span>
                    </div>
                    <p className="text-scale-xs font-serif-body text-[#166534] leading-relaxed">
                      {overview.suggestedInstructionalFocus}
                    </p>
                  </div>
                </div>

                {/* Dimension Breakdown Table */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-scale-3xs font-bold uppercase text-[#64748B]">
                      {isSpanish ? 'Distribución por Dimensión de Razonamiento' : 'Cohort Distribution by Reasoning Dimension'}
                    </span>
                    <span className="text-scale-3xs font-mono text-[#94A3B8]">
                      Emergente • En Desarrollo • Competente • Sólido
                    </span>
                  </div>

                  <div className="space-y-2">
                    {dimensionKeys.map((key) => {
                      const dist = overview.dimensionDistributions[key];
                      if (!dist) return null;
                      const total = overview.totalAssessments || 1;
                      const emergingPct = Math.round(((dist.counts.emerging || 0) / total) * 100);
                      const developingPct = Math.round(((dist.counts.developing || 0) / total) * 100);
                      const proficientPct = Math.round(((dist.counts.proficient || 0) / total) * 100);
                      const strongPct = Math.round(((dist.counts.strong || 0) / total) * 100);

                      return (
                        <div
                          key={key}
                          className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] space-y-2 shadow-vintage-xs"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <span className="font-serif-display font-semibold text-scale-xs text-[#0F172A]">
                              {dist.label}
                            </span>
                            <span className="text-scale-3xs font-mono text-[#64748B]">
                              {dist.summaryStatement}
                            </span>
                          </div>

                          {/* Multi-segment distribution bar */}
                          <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] flex overflow-hidden border border-[#E2E8F0]">
                            {emergingPct > 0 && (
                              <div
                                style={{ width: `${emergingPct}%` }}
                                title={`Emerging: ${emergingPct}%`}
                                className="bg-[#CBD5E1]"
                              />
                            )}
                            {developingPct > 0 && (
                              <div
                                style={{ width: `${developingPct}%` }}
                                title={`Developing: ${developingPct}%`}
                                className="bg-[#FBBF24]"
                              />
                            )}
                            {proficientPct > 0 && (
                              <div
                                style={{ width: `${proficientPct}%` }}
                                title={`Proficient: ${proficientPct}%`}
                                className="bg-[#38BDF8]"
                              />
                            )}
                            {strongPct > 0 && (
                              <div
                                style={{ width: `${strongPct}%` }}
                                title={`Strong: ${strongPct}%`}
                                className="bg-[#10B981]"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Practical Pedagogical Recommendations */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2 shadow-vintage-xs">
                  <div className="flex items-center gap-2 font-serif-display font-semibold text-scale-xs text-[#0F172A]">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />
                    <span>{isSpanish ? 'Directrices Pedagógicas para la Clase' : 'Instructional Guidelines for Upcoming Sessions'}</span>
                  </div>
                  <ul className="space-y-1.5 text-scale-xs font-serif-body text-[#475569] pl-5 list-disc">
                    {overview.instructionalTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>

                {/* Privacy & Ethics Note */}
                <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] flex items-center gap-2.5 text-scale-3xs text-[#64748B] font-serif-body">
                  <Shield className="w-4 h-4 text-[#0F172A] shrink-0" />
                  <span>
                    {isSpanish
                      ? 'Compromiso de Privacidad: Todos los registros son seudónimos y formativos. MINTI no almacena perfiles psicométricos fijos ni calificaciones punitivas de caja negra.'
                      : 'Privacy Commitment: All learning records are pseudonymous and formative. MINTI records cognitive revision traces without permanent traits or black-box punitive grading.'}
                  </span>
                </div>
              </>
            ) : null}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              onClick={handleExportJSON}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F1F5F9] text-scale-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-vintage-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isSpanish ? 'Exportar Síntesis del Aula (JSON)' : 'Export Class Report (JSON)'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] text-scale-xs font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer"
            >
              {isSpanish ? 'Cerrar' : 'Close'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
