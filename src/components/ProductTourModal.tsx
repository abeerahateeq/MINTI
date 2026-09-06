import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Plus,
  BookOpen,
  ShieldCheck,
  Award,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle2,
  HelpCircle,
  FlaskConical,
  GraduationCap,
  Feather,
  FileCheck,
  Globe,
  Sliders,
  MessageSquare,
  Sparkle,
  Layers,
  FileText,
  Search,
} from 'lucide-react';
import { LanguageMode, WorkMode } from '../types';

interface ProductTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageMode;
  workMode: WorkMode;
  onStartNewDraft?: () => void;
}

export const ProductTourModal: React.FC<ProductTourModalProps> = ({
  isOpen,
  onClose,
  language,
  workMode,
  onStartNewDraft,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const isSpanish = language === 'es';

  if (!isOpen) return null;

  const tourSteps = isSpanish
    ? [
        {
          title: '¡Bienvenido a MINTI!',
          subtitle: 'Tu compañero socrático de investigación y redacción académica',
          badge: 'Paso 1 de 5',
          icon: <Sparkles className="w-6 h-6 text-[#0284C7]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                <strong>MINTI</strong> no es un generador de texto automático que escribe por ti. Es un{' '}
                <em className="text-[#0F172A] font-medium">andamiaje socrático</em> diseñado para preservar la autoría
                humana y someter tus argumentos a pruebas de rigor académico.
              </p>
              <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2">
                <div className="flex items-center gap-2 font-serif-display font-semibold text-[#0F172A] text-scale-xs">
                  <CheckCircle2 className="w-4 h-4 text-[#1B382B]" />
                  <span>Los 4 Principios de Confianza Académica:</span>
                </div>
                <ul className="text-scale-xs list-disc list-inside space-y-1 text-[#475569]">
                  <li>
                    <strong>Primacía Humana:</strong> Tú eres el único autor de tus ideas y textos.
                  </li>
                  <li>
                    <strong>Claridad Epistémica:</strong> Cuestionamos supuestos, no generamos párrafos por ti.
                  </li>
                  <li>
                    <strong>Cuarentena de Evidencia:</strong> Citas reales verificables con búsqueda académica.
                  </li>
                  <li>
                    <strong>Responsabilidad Total:</strong> Registro transparente de todas las intervenciones.
                  </li>
                </ul>
              </div>
            </div>
          ),
        },
        {
          title: 'Crear o Importar Manuscritos',
          subtitle: 'Comienza un nuevo borrador o sube tus archivos existentes',
          badge: 'Paso 2 de 5',
          icon: <Plus className="w-6 h-6 text-[#1B382B]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                Encuentra el botón principal{' '}
                <strong className="text-[#0F172A] font-serif-display">"+ Nuevo Manuscrito"</strong> en la barra superior izquierda.
              </p>
              
              {/* Visual Spotlight Mockup for New Manuscript Button */}
              <div className="p-3.5 bg-[#0F172A]/5 border-2 border-dashed border-[#0F172A]/30 rounded-xl space-y-2">
                <div className="text-scale-3xs font-mono font-bold uppercase text-[#0F172A] flex items-center justify-between">
                  <span>Barra Superior &bull; Ubicación del Botón</span>
                  <span className="text-[#1B382B] bg-[#1B382B]/10 px-1.5 py-0.5 rounded">Destacado</span>
                </div>
                <div className="bg-[#FFFFFF] p-2.5 rounded-lg border border-[#CBD5E1] flex items-center justify-between shadow-vintage-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onStartNewDraft) {
                          onStartNewDraft();
                          onClose();
                        }
                      }}
                      className="px-3 py-1.5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-vintage-sm transition-transform active:scale-95 cursor-pointer ring-2 ring-[#0284C7] ring-offset-2 animate-pulse"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Nuevo Manuscrito</span>
                    </button>
                    <span className="text-scale-2xs text-[#64748B] italic">← Haz clic aquí para empezar</span>
                  </div>
                  <div className="flex items-center gap-1 text-scale-3xs text-[#94A3B8]">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Importar .docx / .md</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-scale-2xs">
                <div className="p-2.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                  <span className="font-semibold text-[#0F172A] font-serif-display block">✍️ Editor Socrático</span>
                  <span className="text-[#64748B]">Escribe fluido con métricas y legibilidad en vivo.</span>
                </div>
                <div className="p-2.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                  <span className="font-semibold text-[#0F172A] font-serif-display block">📂 Importar Documentos</span>
                  <span className="text-[#64748B]">Arrastra archivos .docx, .txt o .md para analizarlos.</span>
                </div>
              </div>
            </div>
          ),
        },
        {
          title: 'Panel Copiloto y Flujo Dialéctico',
          subtitle: 'Las 4 pestañas de trabajo en el panel derecho',
          badge: 'Paso 3 de 5',
          icon: <Sliders className="w-6 h-6 text-[#0284C7]" />,
          content: (
            <div className="space-y-3.5 text-scale-sm font-serif-body text-[#334155]">
              <p>
                El panel derecho contiene las 4 herramientas principales para perfeccionar tu investigación:
              </p>

              {/* Visual Mock of Copilot Panel Tabs */}
              <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#CBD5E1] shadow-vintage-xs space-y-2.5">
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#F1F5F9] rounded-lg text-scale-3xs font-serif-display font-semibold text-center">
                  <div className="p-1.5 rounded bg-[#FFFFFF] text-[#0F172A] shadow-vintage-2xs border border-[#E2E8F0]">
                    Socrático
                  </div>
                  <div className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]">
                    Lenguaje
                  </div>
                  <div className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]">
                    Evidencia
                  </div>
                  <div className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]">
                    Defensa
                  </div>
                </div>

                <div className="space-y-1.5 text-scale-2xs text-[#475569]">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#0284C7]">1. Socrático:</span>
                    <span>Evalúa la consistencia de tu tesis y te hace preguntas desafiantes.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#5B1324]">2. Lenguaje:</span>
                    <span>Corrige faltas ortográficas, spanglish involuntario y tono académico.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1B382B]">3. Evidencia:</span>
                    <span>Busca citas académicas y verifica fuentes empíricas con Google Search.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#C5A059]">4. Defensa:</span>
                    <span>Simula objeciones de revisores por pares para blindar tu argumento.</span>
                  </div>
                </div>
              </div>
            </div>
          ),
        },
        {
          title: 'Defensa de Tesis Adaptativa',
          subtitle: 'Preguntas y evaluaciones específicas a tu tema real',
          badge: 'Paso 4 de 5',
          icon: <ShieldCheck className="w-6 h-6 text-[#C5A059]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                Al hacer clic en <strong>"Analizar Tesis"</strong> o <strong>"Defensa de Tesis"</strong>, MINTI examina el contenido real de tu borrador sin usar plantillas fijas.
              </p>
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#CBD5E1] text-scale-2xs space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A] font-serif-display">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Dinámico &bull; Sin Respuestas Prefabricadas</span>
                </div>
                <p className="text-[#475569]">
                  Si tu texto habla de física cuántica, historia medieval o inteligencia artificial, las preguntas socráticas y el contraargumento evaluarán ese tema específico.
                </p>
                <div className="p-2 bg-[#FFFFFF] rounded border border-[#E2E8F0] font-mono text-scale-3xs text-[#1E293B]">
                  ✓ Detección de premisas &bull; ✓ Identificación de vulnerabilidades &bull; ✓ Puntuación de rigor
                </div>
              </div>
            </div>
          ),
        },
        {
          title: 'Exportación y Certificado de Autoría',
          subtitle: 'Descarga PDFs elegantes, Markdown y tu Declaración Ética',
          badge: 'Paso 5 de 5',
          icon: <Award className="w-6 h-6 text-[#0F172A]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                Una vez completado tu manuscrito, expórtalo en formatos de estándar internacional:
              </p>
              <ul className="text-scale-xs list-disc list-inside space-y-1.5 text-[#475569]">
                <li>
                  <strong>PDF Académico Vintage:</strong> Con membrete, tipografía EB Garamond y sello de certificación.
                </li>
                <li>
                  <strong>Markdown Socrático:</strong> Incluye el dossier de tesis y el registro de razonamiento.
                </li>
                <li>
                  <strong>Declaración Ética:</strong> Texto formal de asistencia IA conforme a normas APA 7ma, IEEE y Nature.
                </li>
              </ul>
            </div>
          ),
        },
      ]
    : [
        {
          title: 'Welcome to MINTI!',
          subtitle: 'Your Socratic Research & Academic Writing Companion',
          badge: 'Step 1 of 5',
          icon: <Sparkles className="w-6 h-6 text-[#0284C7]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                <strong>MINTI</strong> is not a ghostwriting generator: it is an{' '}
                <em className="text-[#0F172A] font-medium">epistemic Socratic scaffolding engine</em> built to preserve human
                authorship while testing and stress-testing your academic claims.
              </p>
              <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2">
                <div className="flex items-center gap-2 font-serif-display font-semibold text-[#0F172A] text-scale-xs">
                  <CheckCircle2 className="w-4 h-4 text-[#1B382B]" />
                  <span>The Four Pillars of Academic Trust:</span>
                </div>
                <ul className="text-scale-xs list-disc list-inside space-y-1 text-[#475569]">
                  <li>
                    <strong>Human Primacy:</strong> You are the sole author of your claims and prose.
                  </li>
                  <li>
                    <strong>Epistemic Role Clarity:</strong> We interrogate premises; we never ghostwrite.
                  </li>
                  <li>
                    <strong>Evidence Quarantine:</strong> Verifiable empirical references with zero hallucinated data.
                  </li>
                  <li>
                    <strong>Full Accountability:</strong> Complete audit logs of all dialectic interactions.
                  </li>
                </ul>
              </div>
            </div>
          ),
        },
        {
          title: 'Create or Import Manuscripts',
          subtitle: 'Start a blank draft or upload your existing documents',
          badge: 'Step 2 of 5',
          icon: <Plus className="w-6 h-6 text-[#1B382B]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                Look for the prominent{' '}
                <strong className="text-[#0F172A] font-serif-display">"+ New Manuscript"</strong> button in the top navigation bar.
              </p>

              {/* Visual Spotlight Mockup for New Manuscript Button */}
              <div className="p-3.5 bg-[#0F172A]/5 border-2 border-dashed border-[#0F172A]/30 rounded-xl space-y-2">
                <div className="text-scale-3xs font-mono font-bold uppercase text-[#0F172A] flex items-center justify-between">
                  <span>Top Navigation Bar &bull; Quick Action</span>
                  <span className="text-[#1B382B] bg-[#1B382B]/10 px-1.5 py-0.5 rounded">Featured</span>
                </div>
                <div className="bg-[#FFFFFF] p-2.5 rounded-lg border border-[#CBD5E1] flex items-center justify-between shadow-vintage-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onStartNewDraft) {
                          onStartNewDraft();
                          onClose();
                        }
                      }}
                      className="px-3 py-1.5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-vintage-sm transition-transform active:scale-95 cursor-pointer ring-2 ring-[#0284C7] ring-offset-2 animate-pulse"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ New Manuscript</span>
                    </button>
                    <span className="text-scale-2xs text-[#64748B] italic">← Click here to start fresh</span>
                  </div>
                  <div className="flex items-center gap-1 text-scale-3xs text-[#94A3B8]">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Import .docx / .md</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-scale-2xs">
                <div className="p-2.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                  <span className="font-semibold text-[#0F172A] font-serif-display block">✍️ Socratic Editor</span>
                  <span className="text-[#64748B]">Write fluid drafts with live word count & readability.</span>
                </div>
                <div className="p-2.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                  <span className="font-semibold text-[#0F172A] font-serif-display block">📂 Import Documents</span>
                  <span className="text-[#64748B]">Drag & drop .docx, .txt, or .md files for immediate analysis.</span>
                </div>
              </div>
            </div>
          ),
        },
        {
          title: 'Copilot Panel & Dialectic Workflow',
          subtitle: 'The 4 specialized workspaces in the right sidebar',
          badge: 'Step 3 of 5',
          icon: <Sliders className="w-6 h-6 text-[#0284C7]" />,
          content: (
            <div className="space-y-3.5 text-scale-sm font-serif-body text-[#334155]">
              <p>
                The right-hand panel provides 4 focused tools to elevate your manuscript:
              </p>

              {/* Visual Mock of Copilot Panel Tabs */}
              <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#CBD5E1] shadow-vintage-xs space-y-2.5">
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#F1F5F9] rounded-lg text-scale-3xs font-serif-display font-semibold text-center">
                  <div className="p-1.5 rounded bg-[#FFFFFF] text-[#0F172A] shadow-vintage-2xs border border-[#E2E8F0]">
                    Socratic
                  </div>
                  <div className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]">
                    Language
                  </div>
                  <div className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]">
                    Evidence
                  </div>
                  <div className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]">
                    Defense
                  </div>
                </div>

                <div className="space-y-1.5 text-scale-2xs text-[#475569]">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#0284C7]">1. Socratic:</span>
                    <span>Examines your thesis and poses counter-questions to deepen logic.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#5B1324]">2. Language:</span>
                    <span>Fixes spelling errors, code-switching/spanglish, and tone drift.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1B382B]">3. Evidence:</span>
                    <span>Discovers verified citations and literature grounding via Google Search.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#C5A059]">4. Defense:</span>
                    <span>Simulates peer review objections to test the resilience of your conclusions.</span>
                  </div>
                </div>
              </div>
            </div>
          ),
        },
        {
          title: 'Adaptive Thesis Defense & Audits',
          subtitle: 'Topic-specific inquiry without static or canned templates',
          badge: 'Step 4 of 5',
          icon: <ShieldCheck className="w-6 h-6 text-[#C5A059]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                Click <strong>"Analyze Thesis"</strong> or <strong>"Defense Check"</strong> to examine your draft's logical spine dynamically.
              </p>
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#CBD5E1] text-scale-2xs space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A] font-serif-display">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>100% Dynamic &bull; Zero Canned Content</span>
                </div>
                <p className="text-[#475569]">
                  Whether your paper is about quantum mechanics, social history, or machine learning ethics, Minti will extract your exact premises and formulate custom counter-arguments.
                </p>
                <div className="p-2 bg-[#FFFFFF] rounded border border-[#E2E8F0] font-mono text-scale-3xs text-[#1E293B]">
                  ✓ Premise Extraction &bull; ✓ Stress-Tested Vulnerability &bull; ✓ Dialectic Rigor Score
                </div>
              </div>
            </div>
          ),
        },
        {
          title: 'Scholarly Export & Audit Certificate',
          subtitle: 'Generate archival PDFs, Socratic Markdown, and AI Disclosures',
          badge: 'Step 5 of 5',
          icon: <Award className="w-6 h-6 text-[#0F172A]" />,
          content: (
            <div className="space-y-4 text-scale-sm font-serif-body text-[#334155]">
              <p>
                When your manuscript is ready, export with confidence for journal submission:
              </p>
              <ul className="text-scale-xs list-disc list-inside space-y-1.5 text-[#475569]">
                <li>
                  <strong>Archival Academic PDF:</strong> Vintage crest, EB Garamond typography & official certification.
                </li>
                <li>
                  <strong>Socratic Markdown:</strong> Full manuscript accompanied by the resolved dialectic checkpoint log.
                </li>
                <li>
                  <strong>Ethical AI Disclosure:</strong> Formatted statement for peer review complying with APA, IEEE, and Nature.
                </li>
              </ul>
            </div>
          ),
        },
      ];

  const step = tourSteps[currentStep];

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('tc_tour_completed', 'true');
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-lg bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FFFFFF] rounded-xl border border-[#CBD5E1] shadow-vintage-xs">
                {step.icon}
              </div>
              <div>
                <span className="text-scale-3xs font-mono font-bold uppercase tracking-wider text-[#0284C7] bg-[#0284C7]/10 px-2 py-0.5 rounded">
                  {step.badge}
                </span>
                <h3 className="text-scale-base font-serif-display font-bold text-[#0F172A] mt-0.5">
                  {step.title}
                </h3>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.setItem('tc_tour_completed', 'true');
                onClose();
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-6 space-y-4 flex-1">
            <p className="text-scale-xs font-serif-display font-medium text-[#475569] italic">
              {step.subtitle}
            </p>
            {step.content}
          </div>

          {/* Footer Navigation */}
          <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            {/* Step Indicators */}
            <div className="flex items-center gap-1.5">
              {tourSteps.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentStep(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentStep ? 'w-6 bg-[#0F172A]' : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                  title={`Go to step ${idx + 1}`}
                />
              ))}
            </div>

            {/* Next / Back Buttons */}
            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <button
                  onClick={handlePrev}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] hover:bg-[#FFFFFF] text-scale-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-vintage-xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isSpanish ? 'Anterior' : 'Back'}</span>
                </button>
              )}
              <button
                onClick={handleNext}
                className="px-4 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-vintage-xs"
              >
                <span>
                  {currentStep === tourSteps.length - 1
                    ? isSpanish
                      ? '¡Comenzar a Escribir!'
                      : 'Get Started!'
                    : isSpanish
                    ? 'Siguiente'
                    : 'Next'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
