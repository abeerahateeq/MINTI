import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Sparkles,
  ShieldCheck,
  Download,
  BookOpen,
  Type,
  UploadCloud,
  FileText,
  AlertCircle,
  Bold,
  Italic,
  Heading2,
  List,
  Quote,
  ShieldAlert,
  HelpCircle,
  Compass,
  Feather,
  FlaskConical,
  GraduationCap,
} from 'lucide-react';
import { Draft, LanguageMode, WorkMode } from '../types';
import { MinimalistEmptyState } from './MinimalistEmptyState';
import { translations } from '../lib/translations';

interface WritingWorkspaceProps {
  draft: Draft;
  onUpdateDraft: (updates: Partial<Draft>) => void;
  onAnalyze: () => void;
  onImprove: () => void;
  onDefenseCheck: () => void;
  onExport: () => void;
  onOpenImport: () => void;
  isAnalyzing: boolean;
  isImproving: boolean;
  lastAnalysisStatus?: string;
  hasUnanalyzedChanges: boolean;
  language: LanguageMode;
  workMode: WorkMode;
}

export const WritingWorkspace: React.FC<WritingWorkspaceProps> = ({
  draft,
  onUpdateDraft,
  onAnalyze,
  onImprove,
  onDefenseCheck,
  onExport,
  onOpenImport,
  isAnalyzing,
  isImproving,
  lastAnalysisStatus,
  hasUnanalyzedChanges,
  language,
  workMode,
}) => {
  const [fontSerif, setFontSerif] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const t = translations[language];

  const wordCount = (draft.content || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const charCount = (draft.content || '').length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const starterExamples = language === 'es' ? [
    {
      title: 'IA en la Educación Superior',
      text: 'La generación indiscriminada de IA reduce el pensamiento crítico en estudiantes universitarios debido a que la síntesis automatizada elimina la fricción cognitiva necesaria para el aprendizaje profundo.',
    },
    {
      title: 'Política Climática y Externalidades',
      text: 'Los mecanismos de mercado fallan al internalizar las externalidades ambientales. Un dividendo de carbono neutral en ingresos es indispensable para una política industrial sostenible.',
    },
    {
      title: 'Privacidad Digital y Seguridad Pública',
      text: 'El cifrado de extremo a extremo debe preservarse sin excepciones ya que cualquier puerta trasera crea vulnerabilidades sistémicas explotables por actores maliciosos.',
    },
    {
      title: 'Validez de Evaluaciones Estandarizadas',
      text: 'Las pruebas estandarizadas fallan al medir la inteligencia multifacética debido a factores de estrés ambiental no controlados.',
    },
  ] : [
    {
      title: 'AI in Higher Education',
      text: 'AI generation diminishes critical thinking in collegiate students because reliance on pre-computed synthesis removes cognitive struggle. Therefore institutions must restrict automated output in foundational courses.',
    },
    {
      title: 'Climate Policy & Externalities',
      text: 'Market pricing mechanisms fail to internalize environmental externalities. A revenue-neutral carbon dividend is therefore ethically and economically imperative for sustainable industrial policy.',
    },
    {
      title: 'Digital Privacy vs. Public Safety',
      text: 'End-to-end encryption should remain completely uncompromised because backdoors create systemic vulnerabilities that malicious actors inevitably exploit.',
    },
    {
      title: 'Standardized Testing Validity',
      text: 'Standardized testing fails to measure multidimensional intelligence because testing environments produce high confounding stress. Therefore universities should transition to holistic portfolio review.',
    },
  ];

  const insertFormatting = (prefix: string, suffix = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = draft.content || '';
    const selectedText = currentText.substring(start, end);

    const replacement = `${prefix}${selectedText || 'argument'}${suffix}`;
    const newContent =
      currentText.substring(0, start) + replacement + currentText.substring(end);

    onUpdateDraft({ content: newContent });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selectedText.length || 8)
      );
    }, 50);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragOver(true);
    } else if (e.type === 'dragleave') {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const titleFromName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      file.text().then((text) => {
        onUpdateDraft({
          title: titleFromName || draft.title,
          content: text,
        });
      });
    }
  };

  return (
    <div
      id="writing-workspace"
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className="relative flex flex-col h-full bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-xs overflow-hidden"
    >
      {/* Drag and drop overlay */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 bg-[#0F172A]/90 backdrop-blur-xs flex flex-col items-center justify-center text-[#FFFFFF] p-6"
          >
            <div className="w-12 h-12 rounded-xl bg-[#FFFFFF]/10 border border-[#E2E8F0]/30 flex items-center justify-center mb-2">
              <UploadCloud className="w-6 h-6 text-[#FFFFFF]" />
            </div>
            <p className="text-scale-sm font-serif-display font-semibold">Drop document to import</p>
            <p className="text-scale-xs text-[#94A3B8] mt-0.5 font-mono">
              Supports .txt, .md, .docx, .json files
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Workspace Header / Title & Document Controls */}
      <div className="px-5 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex-1 min-w-0">
          <input
            id="draft-title-input"
            type="text"
            value={draft.title}
            onChange={(e) => onUpdateDraft({ title: e.target.value })}
            placeholder={language === 'es' ? 'Título del manuscrito / ensayo socrático...' : 'Untitled Manuscript / Academic Thesis...'}
            className="w-full text-scale-base font-serif-display font-bold text-[#0F172A] bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-[#94A3B8] tracking-tight"
          />
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto text-scale-xs">
          {/* Import Document Button */}
          <button
            id="import-doc-btn"
            onClick={onOpenImport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer"
            title="Import an existing manuscript"
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#475569]" />
            <span>{t.importDocument}</span>
          </button>

          {/* Serif / Sans Toggle */}
          <button
            id="toggle-font-btn"
            onClick={() => setFontSerif(!fontSerif)}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              fontSerif
                ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A] font-semibold'
                : 'bg-[#FFFFFF] text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
            title="Toggle Classical Serif / Sans Typography"
          >
            <Type className="w-3.5 h-3.5" />
          </button>

          {/* Academic Prompts Dropdown */}
          <div className="relative group">
            <button
              id="starter-presets-btn"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#475569]" />
              <span>{language === 'es' ? 'Ejemplos' : 'Starters'}</span>
            </button>
            <div className="absolute right-0 top-full mt-1 w-80 bg-[#FFFFFF] rounded-xl shadow-vintage-md border border-[#E2E8F0] py-1.5 hidden group-hover:block z-30">
              <div className="px-3.5 py-1.5 text-scale-3xs font-mono uppercase tracking-wider text-[#475569] bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold">
                {language === 'es' ? 'Tesis Académicas Curadas' : 'Curated Socratic Theses'}
              </div>
              {starterExamples.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() =>
                    onUpdateDraft({
                      title: item.title,
                      content: item.text,
                    })
                  }
                  className="w-full text-left px-3.5 py-2.5 text-scale-xs hover:bg-[#F8FAFC] text-[#475569] border-t border-[#F1F5F9] transition-colors cursor-pointer"
                >
                  <p className="font-serif-display font-semibold text-[#0F172A] text-scale-xs">{item.title}</p>
                  <p className="text-scale-3xs text-[#64748B] line-clamp-1 mt-0.5 font-serif-body">{item.text}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* QUICK-ACTIONS FORMATTING & SOCRATIC TOOLBAR */}
      <div
        id="quick-actions-toolbar"
        className="px-4 py-1.5 border-b border-[#E2E8F0] bg-[#FAFAFA] flex items-center justify-between gap-2 overflow-x-auto text-scale-xs"
      >
        {/* Formatting Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => insertFormatting('**', '**')}
            className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Bold (**text**)"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertFormatting('*', '*')}
            className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Italic (*text*)"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertFormatting('\n## ', '\n')}
            className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Heading 2 (## Section)"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertFormatting('\n- ', '')}
            className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Bullet List (- item)"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertFormatting('\n> ', '')}
            className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Blockquote (> quote)"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-4 w-px bg-[#E2E8F0]" />

        {/* Socratic Dialectic Triggers */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => insertFormatting(language === 'es' ? '\n> **[Contraargumento]**: ' : '\n> **[Counter-Argument]**: ', '\n')}
            className="px-2.5 py-1 rounded bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-scale-3xs font-medium text-[#0F172A] transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
            title="Insert counter-argument block"
          >
            <ShieldAlert className="w-3 h-3 text-[#5B1324]" />
            <span>{language === 'es' ? 'Contraargumento' : 'Counterpoint'}</span>
          </button>

          <button
            onClick={() => insertFormatting(language === 'es' ? '\n> **[Tesis Central]**: ' : '\n> **[Thesis Claim]**: ', '\n')}
            className="px-2.5 py-1 rounded bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-scale-3xs font-medium text-[#0F172A] transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
            title="Insert structured dialectic thesis anchor"
          >
            <Compass className="w-3 h-3 text-[#0F172A]" />
            <span>{language === 'es' ? 'Tesis' : 'Thesis Block'}</span>
          </button>

          <button
            onClick={() => insertFormatting(language === 'es' ? ' [Definición requerida: ' : ' [Clarification needed: ', ']')}
            className="px-2.5 py-1 rounded bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-scale-3xs font-medium text-[#0F172A] transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
            title="Mark text for clarification"
          >
            <HelpCircle className="w-3 h-3 text-[#64748B]" />
            <span>{language === 'es' ? 'Clarificar' : 'Clarify'}</span>
          </button>
        </div>
      </div>

      {/* Main Textarea Writing Area / Minimalist Empty State */}
      <div className="flex-1 relative flex flex-col p-5 overflow-y-auto">
        {!draft.content.trim() ? (
          <div className="my-auto py-4 max-w-lg mx-auto w-full">
            <MinimalistEmptyState
              type="drafts"
              title={t.noDraftsTitle}
              description={language === 'es' ? 'Escribe tu tesis o selecciona uno de nuestros ejemplos académicos para comenzar el andamiaje socrático.' : 'Write your core thesis or choose from curated academic starters below to begin Socratic interrogation.'}
              actionLabel={language === 'es' ? 'Iniciar con Tesis Base' : 'Start with Base Thesis'}
              onAction={() => onUpdateDraft({ content: language === 'es' ? 'Tesis Principal: ' : 'Primary Thesis: ' })}
            />
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            id="main-writing-textarea"
            value={draft.content}
            onChange={(e) => onUpdateDraft({ content: e.target.value })}
            placeholder={
              language === 'es'
                ? 'Escribe tu tesis, evidencia y contraargumentos aquí... Presiona "Interrogar Premisa" para que MINTI analice tus supuestos y fortalezca tu lógica.'
                : "Compose your thesis statement, supporting logic, and counter-arguments here... Click 'Interrogate Premise' to let MINTI analyze your reasoning, uncover hidden assumptions, and sharpen your logic."
            }
            className={`w-full flex-1 resize-none bg-transparent focus:outline-none text-[#0F172A] leading-relaxed placeholder:text-[#94A3B8] selection:bg-[#E2E8F0] ${
              fontSerif
                ? 'font-serif-body text-scale-base'
                : 'font-sans text-scale-sm'
            }`}
            spellCheck="false"
          />
        )}

        {/* Change status badge if unanalyzed */}
        {hasUnanalyzedChanges && draft.content.trim().length > 15 && (
          <div className="absolute top-3 right-5 flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] text-scale-3xs font-mono font-medium shadow-vintage-xs">
            <AlertCircle className="w-3 h-3 text-[#5B1324]" />
            <span>{t.unsavedChanges}</span>
          </div>
        )}
      </div>

      {/* Bottom Action & Metrics Toolbar */}
      <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        {/* Left: Metrics */}
        <div className="flex items-center gap-2 text-scale-xs text-[#475569] font-mono">
          <span id="word-count-badge" className="font-semibold text-[#0F172A]">
            {wordCount} {t.wordCountLabel}
          </span>
          <span className="text-[#CBD5E1]">•</span>
          <span>{charCount} chars</span>
          <span className="text-[#CBD5E1] hidden sm:inline">•</span>
          <span className="hidden sm:inline">~{readingTime} min read</span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Analyze Thinking Button (Interrogate Premise) */}
          <button
            id="analyze-thinking-btn"
            onClick={onAnalyze}
            disabled={isAnalyzing || !draft.content.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-scale-xs bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-vintage-xs"
          >
            <Brain className="w-3.5 h-3.5 text-[#CBD5E1]" />
            <span>{isAnalyzing ? t.analyzingLabel : t.interrogatePremise}</span>
          </button>

          {/* Improve Language Button */}
          <button
            id="improve-language-btn"
            onClick={onImprove}
            disabled={isImproving || !draft.content.trim()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-medium text-scale-xs disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-vintage-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5B1324]" />
            <span>{isImproving ? t.improvingLabel : t.languagePolish}</span>
          </button>

          {/* Author Defense Check Button */}
          <button
            id="defense-check-btn"
            onClick={onDefenseCheck}
            disabled={!draft.content.trim()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] font-medium text-scale-xs disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-vintage-xs cursor-pointer"
            title="Verify intellectual ownership and defense"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#1B382B]" />
            <span className="hidden sm:inline">{t.defenseCheck}</span>
          </button>

          {/* Export Button */}
          <button
            id="export-document-btn"
            onClick={onExport}
            disabled={!draft.content.trim()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] hover:bg-[#F1F5F9] text-[#0F172A] font-medium text-scale-xs border border-[#E2E8F0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-vintage-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#475569]" />
            <span>{t.exportManuscript}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

