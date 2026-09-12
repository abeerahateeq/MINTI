import React, { useState, useRef, useEffect } from 'react';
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
  Mic,
  MicOff,
  Wand2,
  Square,
  Check,
  Volume2,
  Layers,
  Globe,
  Target,
} from 'lucide-react';
import { Draft, LanguageMode, WorkMode, TaskMetadata } from '../types';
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
  onCreateNewDraft?: () => void;
  onOpenTour?: () => void;
  onOpenAssessmentMode?: () => void;
  onEvaluateReasoning?: () => void;
  isEvaluatingReasoning?: boolean;
  isAssessmentMode?: boolean;
  assessmentTaskMetadata?: TaskMetadata | null;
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
  onCreateNewDraft,
  onOpenTour,
  onOpenAssessmentMode,
  onEvaluateReasoning,
  isEvaluatingReasoning = false,
  isAssessmentMode = false,
  assessmentTaskMetadata = null,
  isAnalyzing,
  isImproving,
  lastAnalysisStatus,
  hasUnanalyzedChanges,
  language,
  workMode,
}) => {
  const [fontSerif, setFontSerif] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [speechInterim, setSpeechInterim] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [showDictationBar, setShowDictationBar] = useState(false);
  const [isStructuringSpeech, setIsStructuringSpeech] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const t = translations[language];

  // Initialize and manage Web Speech API
  const toggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError(
        language === 'es'
          ? 'El reconocimiento de voz no es compatible con este navegador. Por favor usa Google Chrome o Microsoft Edge.'
          : 'Web Speech API is not supported in this browser. Please use Chrome or Edge.'
      );
      setShowDictationBar(true);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      setSpeechError(null);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === 'es' ? 'es-ES' : 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setShowDictationBar(true);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptChunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcriptChunk + ' ';
          } else {
            interim += transcriptChunk;
          }
        }

        if (final) {
          setSpeechTranscript((prev) => (prev ? `${prev} ${final.trim()}` : final.trim()));
        }
        setSpeechInterim(interim);
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          setSpeechError(
            language === 'es'
              ? 'Permiso de micrófono denegado. Permite el acceso al micrófono en la barra del navegador.'
              : 'Microphone permission denied. Please allow microphone access in browser settings.'
          );
        } else if (event.error !== 'no-speech') {
          setSpeechError(
            language === 'es'
              ? `Aviso de dictado: ${event.error}`
              : `Speech notice: ${event.error}`
          );
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setSpeechError(err.message || 'Failed to start speech recognition');
      setIsListening(false);
    }
  };

  // Insert transcribed speech directly into current cursor position
  const handleInsertRawSpeech = () => {
    const combined = `${speechTranscript} ${speechInterim}`.trim();
    if (!combined) return;

    const textarea = textareaRef.current;
    if (!textarea) {
      onUpdateDraft({
        content: draft.content ? `${draft.content}\n\n${combined}` : combined,
      });
    } else {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const current = draft.content || '';
      const newText =
        current.substring(0, start) +
        (start > 0 && !current.endsWith('\n') ? ' ' : '') +
        combined +
        current.substring(end);

      onUpdateDraft({ content: newText });
    }

    setSpeechTranscript('');
    setSpeechInterim('');
    setShowDictationBar(false);
  };

  // Socratic Argument Structuring Engine: Formats spoken discourse into scholarly sections
  const handleStructureAndInsertSpeech = () => {
    const combined = `${speechTranscript} ${speechInterim}`.trim();
    if (!combined) return;

    setIsStructuringSpeech(true);
    const isSpanish = language === 'es';

    // Parse sentences to construct a robust dialectical structure
    const sentences = combined.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 5);
    const thesisSentence = sentences[0] || combined;
    const warrantSentences = sentences.slice(1, 3).join('. ') || combined;
    const qualificationSentence = sentences.slice(3).join('. ');

    const structuredBlock = isSpanish
      ? `\n\n### Argumento Dictado & Estructurado\n> **[Tesis Central]**: ${thesisSentence}.\n\n**Garantía Dialéctica & Evidencia**: ${warrantSentences}${warrantSentences.endsWith('.') ? '' : '.'}\n\n${
          qualificationSentence
            ? `*Calificación / Posible Objeción*: ${qualificationSentence}.\n`
            : '*Anticipación de Objeción*: Requiere delimitar el alcance causal frente a contraejemplos metodológicos.\n'
        }`
      : `\n\n### Dictated & Structured Argument\n> **[Primary Thesis]**: ${thesisSentence}.\n\n**Dialectical Warrant & Mechanism**: ${warrantSentences}${warrantSentences.endsWith('.') ? '' : '.'}\n\n${
          qualificationSentence
            ? `*Counter-Qualification*: ${qualificationSentence}.\n`
            : '*Anticipated Counterpoint*: Requires empirical boundary definition against alternative causal explanations.\n'
        }`;

    const current = draft.content || '';
    onUpdateDraft({
      content: current ? `${current}${structuredBlock}` : structuredBlock.trimStart(),
    });

    setSpeechTranscript('');
    setSpeechInterim('');
    setIsStructuringSpeech(false);
    setShowDictationBar(false);
  };

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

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

        <div className="flex items-center gap-1.5 self-end sm:self-auto text-scale-xs flex-wrap">
          {/* New Manuscript Button */}
          {onCreateNewDraft && (
            <button
              id="workspace-new-draft-btn"
              onClick={onCreateNewDraft}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold transition-colors shadow-vintage-xs cursor-pointer"
              title="Create a new blank manuscript"
            >
              <Feather className="w-3.5 h-3.5" />
              <span>{language === 'es' ? '+ Nuevo Manuscrito' : '+ New Manuscript'}</span>
            </button>
          )}

          {/* Import Document Button */}
          <button
            id="import-doc-btn"
            onClick={onOpenImport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer"
            title="Import an existing manuscript (.docx, .txt, .md)"
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#475569]" />
            <span>{t.importDocument}</span>
          </button>

          {/* Quick Product Tour Button */}
          {onOpenTour && (
            <button
              id="workspace-quick-tour-btn"
              onClick={onOpenTour}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer"
              title="Quick Tour & Guide"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#0284C7]" />
              <span className="hidden md:inline">{language === 'es' ? 'Guía Rápida' : 'Quick Tour'}</span>
            </button>
          )}

          {/* Assessment Mode Trigger */}
          {onOpenAssessmentMode && (
            <button
              id="workspace-assessment-mode-btn"
              onClick={onOpenAssessmentMode}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-scale-xs font-semibold transition-colors shadow-vintage-xs cursor-pointer ${
                isAssessmentMode
                  ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]'
                  : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] border-[#CBD5E1] text-[#0F172A]'
              }`}
              title="Select a structured Socratic assessment topic with defined criteria"
            >
              <Target className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>{language === 'es' ? 'Modo Evaluación' : 'Assessment Mode'}</span>
            </button>
          )}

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

        {/* Right: Voice Dictation Action Trigger */}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            id="voice-dictate-btn"
            onClick={toggleListening}
            className={`px-3 py-1 rounded-lg text-scale-3xs font-mono font-semibold transition-all flex items-center gap-1.5 shadow-vintage-xs cursor-pointer ${
              isListening
                ? 'bg-[#DC2626] text-[#FFFFFF] animate-pulse ring-2 ring-[#DC2626]/30'
                : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF]'
            }`}
            title="Dictate complex academic arguments using browser speech recognition"
          >
            {isListening ? (
              <>
                <MicOff className="w-3 h-3 text-[#FFFFFF]" />
                <span>{language === 'es' ? 'Grabando Voz...' : 'Listening...'}</span>
              </>
            ) : (
              <>
                <Mic className="w-3 h-3 text-[#38BDF8]" />
                <span>{language === 'es' ? 'Dictar Argumento' : 'Dictate Argument'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* LIVE VOICE DICTATION & SOCRATIC STRUCTURING BAR */}
      <AnimatePresence>
        {showDictationBar && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-4 py-3 bg-[#0F172A] text-[#FFFFFF] border-b border-[#1E293B] shadow-vintage-md flex flex-col gap-2.5 z-20"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="relative flex items-center justify-center">
                  <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-[#EF4444] animate-ping' : 'bg-[#94A3B8]'}`} />
                  <Mic className="w-4 h-4 text-[#FFFFFF] absolute" />
                </div>
                <div>
                  <span className="font-serif-display font-bold text-scale-xs text-[#FFFFFF]">
                    {language === 'es' ? 'Dictado por Voz Socrático' : 'Socratic Voice Dictation'}
                  </span>
                  <span className="ml-2 font-mono text-scale-3xs text-[#38BDF8]">
                    {language === 'es' ? 'Español (es-ES)' : 'English (en-US)'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {isListening && (
                  <button
                    onClick={toggleListening}
                    className="px-2.5 py-1 rounded bg-[#334155] hover:bg-[#475569] text-[#FFFFFF] text-scale-3xs font-mono font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    <span>{language === 'es' ? 'Pausar' : 'Pause'}</span>
                  </button>
                )}

                <button
                  id="insert-raw-speech-btn"
                  onClick={handleInsertRawSpeech}
                  disabled={!speechTranscript.trim() && !speechInterim.trim()}
                  className="px-3 py-1 rounded bg-[#1E293B] hover:bg-[#334155] text-[#CBD5E1] hover:text-[#FFFFFF] text-scale-3xs font-mono font-semibold border border-[#334155] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {language === 'es' ? 'Insertar Directo' : 'Insert Direct'}
                </button>

                <button
                  id="structure-speech-btn"
                  onClick={handleStructureAndInsertSpeech}
                  disabled={isStructuringSpeech || (!speechTranscript.trim() && !speechInterim.trim())}
                  className="px-3 py-1 rounded bg-[#C5A059] hover:bg-[#D4AF37] text-[#0F172A] text-scale-3xs font-mono font-bold flex items-center gap-1 shadow-vintage-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  title="Structure spoken argument into formal academic thesis and warrants"
                >
                  <Wand2 className="w-3 h-3 text-[#0F172A]" />
                  <span>{language === 'es' ? 'Estructurar & Añadir' : 'Structure & Insert'}</span>
                </button>

                <button
                  onClick={() => {
                    if (isListening) toggleListening();
                    setShowDictationBar(false);
                  }}
                  className="text-[#94A3B8] hover:text-[#FFFFFF] p-1 text-scale-3xs font-mono cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Error Notice */}
            {speechError && (
              <div className="p-2 rounded bg-[#7F1D1D]/80 border border-[#991B1B] text-scale-2xs text-[#FECACA] font-serif-body">
                {speechError}
              </div>
            )}

            {/* Live Audio Visualizer & Real-time Transcript Preview */}
            <div className="p-2.5 rounded-lg bg-[#020617] border border-[#1E293B] flex flex-col gap-1">
              <div className="flex items-center justify-between text-scale-3xs font-mono text-[#64748B]">
                <span className="flex items-center gap-1">
                  <Volume2 className="w-3 h-3 text-[#38BDF8]" />
                  <span>{language === 'es' ? 'Transcripción en tiempo real:' : 'Live spoken stream:'}</span>
                </span>
                <span>
                  {(`${speechTranscript} ${speechInterim}`).trim().split(/\s+/).filter(Boolean).length} {language === 'es' ? 'palabras' : 'words'}
                </span>
              </div>
              <p className="font-serif-body text-scale-xs text-[#F1F5F9] leading-relaxed min-h-6 italic">
                {speechTranscript || speechInterim ? (
                  <>
                    <span>{speechTranscript}</span>{' '}
                    <span className="text-[#38BDF8] not-italic">{speechInterim}</span>
                  </>
                ) : (
                  <span className="text-[#64748B] not-italic">
                    {language === 'es'
                      ? 'Habla al micrófono. Puedes decir: "Mi tesis principal es que el cifrado protege la democracia porque..."'
                      : 'Speak clearly into your microphone. Say: "My core thesis asserts that digital encryption safeguards democratic discourse because..."'}
                  </span>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assessment Mode Context Banner */}
      {isAssessmentMode && assessmentTaskMetadata && (
        <div className="px-5 py-2.5 bg-[#F0F9FF] border-b border-[#BAE6FD] flex items-center justify-between gap-3 text-scale-xs flex-wrap">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#0284C7] text-[#FFFFFF] text-scale-3xs font-mono font-bold uppercase">
              {language === 'es' ? 'Tarea de Evaluación' : 'Assessment Task'}
            </span>
            <span className="font-serif-display font-semibold text-[#0F172A]">
              {assessmentTaskMetadata.title}
            </span>
          </div>
          <div className="flex items-center gap-3 text-scale-3xs font-mono text-[#0369A1]">
            {assessmentTaskMetadata.targetSkill && (
              <span>
                <strong>{language === 'es' ? 'Foco:' : 'Target:'}</strong> {assessmentTaskMetadata.targetSkill}
              </span>
            )}
            <span className="capitalize px-1.5 py-0.5 rounded bg-[#E0F2FE] border border-[#BAE6FD]">
              {assessmentTaskMetadata.difficulty || 'intermediate'}
            </span>
          </div>
        </div>
      )}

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

          {/* Formative Reasoning Assessment Button */}
          {onEvaluateReasoning && (
            <button
              id="assess-reasoning-btn"
              onClick={onEvaluateReasoning}
              disabled={isEvaluatingReasoning || !draft.content.trim()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-[#FFFFFF] font-semibold text-scale-xs disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-vintage-xs"
              title="Assess 8 reasoning dimensions across revisions"
            >
              <Target className="w-3.5 h-3.5 text-[#FFFFFF]" />
              <span>
                {isEvaluatingReasoning
                  ? (language === 'es' ? 'Evaluando...' : 'Assessing...')
                  : (language === 'es' ? 'Evaluar Razonamiento' : 'Assess Reasoning')}
              </span>
            </button>
          )}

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

