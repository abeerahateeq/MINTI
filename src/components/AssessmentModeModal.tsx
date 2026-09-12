import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Sparkles,
  BookOpen,
  ArrowRight,
  X,
  Target,
  GraduationCap,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { LanguageMode, TaskMetadata } from '../types';
import { ASSESSMENT_TOPIC_TEMPLATES } from '../lib/reasoningAssessmentEngine';

interface AssessmentModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: LanguageMode;
  onStartAssessmentTask: (task: {
    initialText: string;
    taskMetadata: TaskMetadata;
  }) => void;
}

export const AssessmentModeModal: React.FC<AssessmentModeModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  onStartAssessmentTask,
}) => {
  const isSpanish = language === 'es';

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(ASSESSMENT_TOPIC_TEMPLATES[0].id);
  const [learningLevel, setLearningLevel] = useState<'introductory' | 'undergraduate' | 'advanced'>('undergraduate');
  const [difficulty, setDifficulty] = useState<'introductory' | 'intermediate' | 'advanced'>('intermediate');
  const [targetSkill, setTargetSkill] = useState<string>(
    isSpanish ? 'Distinguir afirmaciones causales de correlación empírica' : 'Distinguishing causal claims from empirical correlation'
  );
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [useCustomTopic, setUseCustomTopic] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentTemplate = ASSESSMENT_TOPIC_TEMPLATES.find((t) => t.id === selectedTemplateId) || ASSESSMENT_TOPIC_TEMPLATES[0];

  const handleLaunch = () => {
    const title = useCustomTopic
      ? (isSpanish ? 'Tema de Evaluación Personalizado' : 'Custom Assessment Topic')
      : currentTemplate.title;

    const initialText = useCustomTopic
      ? customPrompt
      : currentTemplate.initialPremise;

    const metadata: TaskMetadata = {
      title,
      learningLevel,
      difficulty,
      targetSkill: useCustomTopic ? targetSkill : currentTemplate.targetSkill,
    };

    onStartAssessmentTask({
      initialText,
      taskMetadata: metadata,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        id="assessment-mode-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        onClick={onClose}
      >
        <motion.div
          id="assessment-mode-content"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-2xl w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <Compass className="w-5 h-5 text-[#CBD5E1]" />
              </div>
              <div>
                <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                  {isSpanish ? 'Modo de Evaluación Formativa' : 'Formative Assessment Mode'}
                </h2>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {isSpanish
                    ? 'Selecciona un tópico, nivel y habilidad para iniciar el ciclo: Piensa → Explica → Desafía → Revisa → Evalúa → Crece'
                    : 'Select a topic, grade level, and skill to enter the loop: Think → Explain → Challenge → Revise → Assess → Grow'}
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
          <div className="p-5 overflow-y-auto space-y-4 text-scale-xs text-[#0F172A]">
            {/* Mode selection: Curated vs Custom */}
            <div className="flex items-center gap-2 p-1 bg-[#F1F5F9] rounded-xl">
              <button
                type="button"
                onClick={() => setUseCustomTopic(false)}
                className={`flex-1 py-1.5 rounded-lg font-medium text-scale-2xs transition-colors cursor-pointer ${
                  !useCustomTopic
                    ? 'bg-[#FFFFFF] text-[#0F172A] shadow-vintage-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {isSpanish ? 'Tópicos Académicos Seleccionados' : 'Curated Reasoning Tasks'}
              </button>
              <button
                type="button"
                onClick={() => setUseCustomTopic(true)}
                className={`flex-1 py-1.5 rounded-lg font-medium text-scale-2xs transition-colors cursor-pointer ${
                  useCustomTopic
                    ? 'bg-[#FFFFFF] text-[#0F172A] shadow-vintage-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {isSpanish ? 'Tópico o Tesis Propia' : 'Custom Thesis / Prompt'}
              </button>
            </div>

            {!useCustomTopic ? (
              <div className="space-y-2.5">
                <label className="font-mono text-scale-3xs font-bold uppercase text-[#64748B] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>{isSpanish ? 'Selecciona una Tarea de Razonamiento:' : 'Choose a Reasoning Task:'}</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ASSESSMENT_TOPIC_TEMPLATES.map((tmpl) => {
                    const isSelected = selectedTemplateId === tmpl.id;
                    return (
                      <div
                        key={tmpl.id}
                        onClick={() => setSelectedTemplateId(tmpl.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 text-left ${
                          isSelected
                            ? 'border-[#0F172A] bg-[#F8FAFC] shadow-vintage-xs'
                            : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-serif-display font-semibold text-scale-xs text-[#0F172A]">
                              {tmpl.title}
                            </span>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F172A]" />}
                          </div>
                          <p className="text-scale-3xs text-[#64748B] font-serif-body line-clamp-2">
                            {tmpl.prompt}
                          </p>
                        </div>
                        <div className="pt-1.5 border-t border-[#E2E8F0] flex items-center justify-between text-scale-3xs font-mono text-[#0284C7]">
                          <span>{tmpl.category}</span>
                          <span className="capitalize">{tmpl.difficulty}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <label className="font-mono text-scale-3xs font-bold uppercase text-[#64748B]">
                  {isSpanish ? 'Tu Tesis o Postura Inicial:' : 'Your Initial Claim / Working Hypothesis:'}
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={3}
                  placeholder={
                    isSpanish
                      ? 'Escribe tu afirmación o hipótesis preliminar (ej. "La automatización acelera la productividad pero erosiona los empleos de entrada sin reentrenamiento...")'
                      : 'State your claim or initial thesis (e.g. "Algorithmic decision-making in credit scoring reinforces historical disparities unless parity constraints are enforced...")'
                  }
                  className="w-full p-3 rounded-xl border border-[#CBD5E1] text-scale-xs font-serif-body bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#0F172A]"
                />
              </div>
            )}

            {/* Target Skill & Level Configuration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {/* Learning Level */}
              <div className="space-y-1">
                <label className="font-mono text-scale-3xs font-bold uppercase text-[#64748B] flex items-center gap-1">
                  <GraduationCap className="w-3 h-3 text-[#0F172A]" />
                  <span>{isSpanish ? 'Nivel / Grado' : 'Level'}</span>
                </label>
                <select
                  value={learningLevel}
                  onChange={(e) => setLearningLevel(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] text-scale-xs font-mono cursor-pointer"
                >
                  <option value="introductory">{isSpanish ? 'Secundaria / Intro' : 'Introductory'}</option>
                  <option value="undergraduate">{isSpanish ? 'Pregrado Universitario' : 'Undergraduate'}</option>
                  <option value="advanced">{isSpanish ? 'Posgrado / Investigador' : 'Advanced Scholar'}</option>
                </select>
              </div>

              {/* Difficulty */}
              <div className="space-y-1">
                <label className="font-mono text-scale-3xs font-bold uppercase text-[#64748B] flex items-center gap-1">
                  <Layers className="w-3 h-3 text-[#0F172A]" />
                  <span>{isSpanish ? 'Dificultad' : 'Difficulty'}</span>
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] text-scale-xs font-mono cursor-pointer"
                >
                  <option value="introductory">{isSpanish ? 'Inicial' : 'Introductory'}</option>
                  <option value="intermediate">{isSpanish ? 'Intermedio' : 'Intermediate'}</option>
                  <option value="advanced">{isSpanish ? 'Avanzado' : 'Advanced'}</option>
                </select>
              </div>

              {/* Skill Target */}
              <div className="space-y-1">
                <label className="font-mono text-scale-3xs font-bold uppercase text-[#64748B] flex items-center gap-1">
                  <Target className="w-3 h-3 text-[#0F172A]" />
                  <span>{isSpanish ? 'Habilidad Objetivo' : 'Target Skill'}</span>
                </label>
                <input
                  type="text"
                  value={targetSkill}
                  onChange={(e) => setTargetSkill(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] text-scale-xs font-serif-body"
                />
              </div>
            </div>

            {/* Formative Loop Reminder */}
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#E2E8F0] text-[#0F172A]">
                <Sparkles className="w-4 h-4 text-[#0284C7]" />
              </div>
              <p className="text-scale-3xs text-[#475569] font-serif-body leading-relaxed">
                {isSpanish
                  ? 'MINTI no redactará tu texto. Al iniciar, MINTI te desafiará con preguntas socráticas para probar tus supuestos y evaluar cómo revisas tu razonamiento.'
                  : 'MINTI will not ghostwrite. Upon starting, MINTI initiates Socratic inquiry to test your assumptions, evaluate your revision, and measure reasoning growth.'}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] text-scale-xs font-medium cursor-pointer"
            >
              {isSpanish ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              id="start-assessment-task-btn"
              onClick={handleLaunch}
              className="px-4 py-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] text-scale-xs font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer flex items-center gap-1.5 shadow-vintage-xs"
            >
              <span>{isSpanish ? 'Iniciar Tarea Socrática' : 'Start Socratic Task'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
