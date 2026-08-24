import React from 'react';
import {
  FileText,
  Sparkles,
  BookOpen,
  History,
  ShieldCheck,
  Plus,
  ArrowRight,
  MessageSquare,
  Feather,
  Scale,
  Compass,
  Send,
} from 'lucide-react';
import { LanguageMode } from '../types';

export type EmptyStateType = 'drafts' | 'suggestions' | 'feedback' | 'contribution_log' | 'defense';

interface MinimalistEmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  icon?: 'feedback' | 'drafts' | 'suggestions' | 'contribution_log' | 'defense';
  language?: LanguageMode;
}

export const MinimalistEmptyState: React.FC<MinimalistEmptyStateProps> = ({
  type = 'drafts',
  title,
  description,
  actionLabel,
  onAction,
  className = '',
  icon,
  language = 'en',
}) => {
  const isSpanish = language === 'es';
  const effectiveType = (icon as EmptyStateType) || type;

  // Custom Academic-Toned Vector Illustrations
  const renderAcademicIllustration = () => {
    switch (effectiveType) {
      case 'drafts':
        return (
          <div className="relative w-24 h-24 mx-auto mb-2 flex items-center justify-center">
            <svg
              className="w-24 h-24 text-[#0F172A]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer Academic Seal Ring */}
              <circle cx="50" cy="50" r="44" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="40" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              
              {/* Manuscript Stack */}
              <rect x="28" y="24" width="38" height="50" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <rect x="34" y="28" width="38" height="50" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              
              {/* Manuscript Lines */}
              <line x1="40" y1="36" x2="64" y2="36" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
              <line x1="40" y1="42" x2="60" y2="42" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="40" y1="48" x2="64" y2="48" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="40" y1="54" x2="54" y2="54" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
              
              {/* Feather Quill Accent */}
              <path
                d="M62 68C65 55 72 40 76 32C76 32 70 38 64 45C60 50 58 56 58 60L56 66L62 68Z"
                fill="#0F172A"
                opacity="0.9"
              />
              <circle cx="44" cy="66" r="3" fill="#5B1324" />
            </svg>
          </div>
        );

      case 'feedback':
        return (
          <div className="relative w-24 h-24 mx-auto mb-2 flex items-center justify-center">
            <svg
              className="w-24 h-24 text-[#0F172A]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer Seal */}
              <circle cx="50" cy="50" r="44" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="40" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              
              {/* Dialog Parchment Card */}
              <rect x="26" y="28" width="48" height="38" rx="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              <polygon points="40,66 48,66 38,74" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              
              {/* Socratic Dialogue Waves */}
              <circle cx="38" cy="45" r="2.5" fill="#0F172A" />
              <circle cx="50" cy="45" r="2.5" fill="#0F172A" />
              <circle cx="62" cy="45" r="2.5" fill="#0F172A" />
              
              {/* Quill / Seal Stamp */}
              <circle cx="64" cy="32" r="5" fill="#0F172A" />
              <path d="M62 32L64 34L67 30" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        );

      case 'suggestions':
        return (
          <div className="relative w-24 h-24 mx-auto mb-2 flex items-center justify-center">
            <svg
              className="w-24 h-24 text-[#0F172A]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="50" cy="50" r="44" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="40" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              
              {/* Stylized Inkwell & Dialectic Spark */}
              <path d="M36 64H64L60 48H40L36 64Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              <rect x="44" y="42" width="12" height="6" rx="1" fill="#0F172A" />
              <circle cx="50" cy="28" r="4" fill="#0F172A" />
              <line x1="50" y1="18" x2="50" y2="22" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="42" y1="23" x2="45" y2="25" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="58" y1="23" x2="55" y2="25" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        );

      case 'contribution_log':
        return (
          <div className="relative w-24 h-24 mx-auto mb-2 flex items-center justify-center">
            <svg
              className="w-24 h-24 text-[#0F172A]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="50" cy="50" r="44" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="40" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              
              {/* Balance Scale */}
              <line x1="50" y1="28" x2="50" y2="68" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
              <line x1="30" y1="36" x2="70" y2="36" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
              <line x1="34" y1="68" x2="66" y2="68" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
              
              {/* Left Scale Pan */}
              <line x1="30" y1="36" x2="24" y2="48" stroke="#64748B" strokeWidth="1" />
              <line x1="30" y1="36" x2="36" y2="48" stroke="#64748B" strokeWidth="1" />
              <path d="M22 48C22 52 38 52 38 48H22Z" fill="#0F172A" />
              
              {/* Right Scale Pan */}
              <line x1="70" y1="36" x2="64" y2="48" stroke="#64748B" strokeWidth="1" />
              <line x1="70" y1="36" x2="76" y2="48" stroke="#64748B" strokeWidth="1" />
              <path d="M62 48C62 52 78 52 78 48H62Z" fill="#0F172A" />
            </svg>
          </div>
        );

      case 'defense':
      default:
        return (
          <div className="relative w-24 h-24 mx-auto mb-2 flex items-center justify-center">
            <svg
              className="w-24 h-24 text-[#0F172A]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="50" cy="50" r="44" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="40" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              
              {/* Shield with dialectic check */}
              <path
                d="M50 26L68 34V52C68 62 60 70 50 74C40 70 32 62 32 52V34L50 26Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.5"
              />
              <path d="M43 50L48 55L57 44" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        );
    }
  };

  const getDefaultContent = () => {
    switch (effectiveType) {
      case 'drafts':
        return {
          defaultTitle: isSpanish ? 'Sin Manuscrito Seleccionado' : 'No Manuscript Selected',
          defaultDesc: isSpanish
            ? 'Selecciona un borrador de tu repositorio académico o inicia una nueva tesis para comenzar el andamiaje dialéctico.'
            : 'Select an existing manuscript from your library or initiate a new scholarly inquiry to begin.',
          defaultAction: isSpanish ? 'Crear Nuevo Manuscrito' : 'Create New Manuscript',
          badgeText: isSpanish ? 'Repositorio Académico' : 'Scholarly Repository',
        };
      case 'suggestions':
        return {
          defaultTitle: isSpanish ? 'Redacción Clara y Coherente' : 'Manuscript Language is Clear',
          defaultDesc: isSpanish
            ? 'No se detectaron anomalías sintácticas o de tono inmediatas. Puedes ejecutar «Pulido de Lenguaje» en cualquier momento.'
            : 'No immediate syntax, tone, or clarity anomalies detected. Run "Language Polish" anytime to interrogate vocabulary and phrasing.',
          defaultAction: isSpanish ? 'Ejecutar Pulido' : 'Run Language Polish',
          badgeText: isSpanish ? 'Auditoría de Estilo' : 'Language Audit',
        };
      case 'contribution_log':
        return {
          defaultTitle: isSpanish ? 'Sin Intervenciones de IA Registradas' : 'No AI Interventions Recorded Yet',
          defaultDesc: isSpanish
            ? 'A medida que defiendas hipótesis, respondas interrogaciones o apliques mejoras, las intervenciones quedarán auditadas aquí para divulgación científica.'
            : 'As you accept language suggestions, defend hypotheses, or answer Socratic checkpoints, all contributions are audited here for academic transparency.',
          defaultAction: isSpanish ? 'Explorar Registro' : 'Explore Research Guardrails',
          badgeText: isSpanish ? 'Divulgación Académica' : 'Transparency Disclosure',
        };
      case 'defense':
        return {
          defaultTitle: isSpanish ? 'Tesis en Espera de Defensa' : 'Thesis Awaiting Defense Check',
          defaultDesc: isSpanish
            ? 'Ejecuta una Verificación de Defensa de Autor para extraer tu afirmación principal, contrastarla con objeciones y validar tu autoría cognitiva.'
            : 'Run an Author Defense Audit to extract your primary claim, stress-test premises against counterarguments, and verify intellectual ownership.',
          defaultAction: isSpanish ? 'Auditar Premisa de Tesis' : 'Audit Thesis Premise',
          badgeText: isSpanish ? 'Verificación de Autoría' : 'Authorship Verification',
        };
      case 'feedback':
      default:
        return {
          defaultTitle: isSpanish ? 'Sin Registros de Reflexión' : 'No Feedback Submissions',
          defaultDesc: isSpanish
            ? 'Envía sugerencias metodológicas, observaciones de revisión por pares o notas socráticas para archivarlas en tu perfil de investigador.'
            : 'Submit curriculum suggestions, peer review observations, or dialectic notes to see them indexed in your scholarly profile.',
          defaultAction: isSpanish ? 'Enviar Reflexión Socrática' : 'Submit Socratic Feedback',
          badgeText: isSpanish ? 'Archivo de Reflexiones' : 'Archival Feedback',
        };
    }
  };

  const content = getDefaultContent();
  const displayTitle = title || content.defaultTitle;
  const displayDesc = description || content.defaultDesc;
  const displayAction = actionLabel || content.defaultAction;

  return (
    <div
      className={`rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 text-center flex flex-col items-center justify-center space-y-3 shadow-vintage-xs ${className}`}
    >
      {/* Academic Vector Illustration */}
      {renderAcademicIllustration()}

      {/* Tag Badge */}
      <span className="text-scale-3xs font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]">
        {content.badgeText}
      </span>

      {/* Heading & Prose */}
      <div className="max-w-sm space-y-1">
        <h4 className="text-scale-sm font-serif-display font-bold text-[#0F172A] tracking-tight">
          {displayTitle}
        </h4>
        <p className="text-scale-xs text-[#64748B] font-serif-body leading-relaxed">
          {displayDesc}
        </p>
      </div>

      {/* Action Button */}
      {onAction && (
        <button
          onClick={onAction}
          className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-serif-display font-semibold transition-colors shadow-vintage-xs cursor-pointer"
        >
          {effectiveType === 'drafts' && <Plus className="w-3.5 h-3.5" />}
          {effectiveType === 'feedback' && <Send className="w-3.5 h-3.5" />}
          <span>{displayAction}</span>
          <ArrowRight className="w-3 h-3 text-[#94A3B8]" />
        </button>
      )}
    </div>
  );
};
