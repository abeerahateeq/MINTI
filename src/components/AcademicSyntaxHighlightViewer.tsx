import React, { useMemo } from 'react';
import { tokenizeAcademicText, AcademicToken } from '../lib/academicSyntaxHighlighter';
import { LanguageMode } from '../types';

interface AcademicSyntaxHighlightViewerProps {
  content: string;
  language: LanguageMode;
  fontSerif: boolean;
  onTokenClick?: (token: AcademicToken) => void;
}

export const AcademicSyntaxHighlightViewer: React.FC<AcademicSyntaxHighlightViewerProps> = ({
  content,
  language,
  fontSerif,
  onTokenClick,
}) => {
  const isSpanish = language === 'es';
  const tokens = useMemo(() => tokenizeAcademicText(content), [content]);

  if (!content.trim()) return null;

  return (
    <div
      className={`w-full h-full overflow-y-auto leading-relaxed select-text p-1 ${
        fontSerif ? 'font-serif-body text-scale-base' : 'font-sans text-scale-sm'
      }`}
    >
      <div className="whitespace-pre-wrap break-words">
        {tokens.map((tok, idx) => {
          switch (tok.type) {
            case 'heading':
              return (
                <div
                  key={idx}
                  className="my-3 font-serif-display font-bold text-[#0F172A] border-b border-[#E2E8F0] pb-1 flex items-center gap-2"
                >
                  <span className="text-scale-3xs font-mono font-bold px-1.5 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF]">
                    {tok.label}
                  </span>
                  <span className="text-scale-lg">{tok.content}</span>
                </div>
              );

            case 'quote_block':
              return (
                <blockquote
                  key={idx}
                  className="my-2.5 pl-4 py-1.5 border-l-4 border-[#C5A059] bg-[#FFFBEB] text-[#78350F] rounded-r-lg font-serif-body italic relative group"
                >
                  <span className="inline-flex items-center gap-1 text-scale-3xs font-mono font-bold uppercase tracking-wider text-[#B45309] bg-[#FEF3C7] px-1.5 py-0.5 rounded mr-2 not-italic">
                    📜 {isSpanish ? 'Cita Académica' : 'Academic Quote'}
                  </span>
                  <span>{tok.content}</span>
                </blockquote>
              );

            case 'quote_inline':
              return (
                <span
                  key={idx}
                  className="inline bg-[#FEF3C7]/70 text-[#92400E] border-b-2 border-[#F59E0B] px-1 py-0.5 rounded font-serif-body italic"
                  title={isSpanish ? 'Cita textual entrecomillada' : 'Direct quotation'}
                >
                  {tok.content}
                </span>
              );

            case 'citation':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-0.5 bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] font-mono text-scale-2xs font-semibold px-1.5 py-0.5 rounded-md mx-0.5 shadow-vintage-2xs hover:bg-[#DBEAFE] transition-colors cursor-help"
                  title={isSpanish ? 'Referencia / Cita bibliográfica detectada' : 'Academic Literature Reference'}
                >
                  <span className="text-[#3B82F6]">📚</span>
                  <span>{tok.content}</span>
                </span>
              );

            case 'thesis_tag':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] font-mono text-scale-3xs font-bold px-2 py-0.5 rounded-full mx-1 shadow-vintage-2xs"
                  title={isSpanish ? 'Estructura: Tesis Central del Manuscrito' : 'Structural: Central Manuscript Thesis'}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                  <span>{tok.content}</span>
                </span>
              );

            case 'counterpoint_tag':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] font-mono text-scale-3xs font-bold px-2 py-0.5 rounded-full mx-1 shadow-vintage-2xs"
                  title={isSpanish ? 'Estructura: Contraargumento u Objeción' : 'Structural: Counter-Argument / Dialectic Objection'}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  <span>{tok.content}</span>
                </span>
              );

            case 'premise_tag':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] font-mono text-scale-3xs font-bold px-2 py-0.5 rounded-full mx-1 shadow-vintage-2xs"
                  title={isSpanish ? 'Estructura: Premisa o Garantía' : 'Structural: Logical Premise or Warrant'}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#64748B]" />
                  <span>{tok.content}</span>
                </span>
              );

            case 'evidence_tag':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-[#FAF5FF] text-[#6B21A8] border border-[#E9D5FF] font-mono text-scale-3xs font-bold px-2 py-0.5 rounded-full mx-1 shadow-vintage-2xs"
                  title={isSpanish ? 'Estructura: Evidencia Empírica' : 'Structural: Empirical Evidence'}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#9333EA]" />
                  <span>{tok.content}</span>
                </span>
              );

            case 'conclusion_tag':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] font-mono text-scale-3xs font-bold px-2 py-0.5 rounded-full mx-1 shadow-vintage-2xs"
                  title={isSpanish ? 'Estructura: Conclusión / Síntesis' : 'Structural: Conclusion / Synthesis'}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  <span>{tok.content}</span>
                </span>
              );

            case 'clarification_tag':
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-[#FFF7ED] text-[#C2410C] border border-[#FFEDD5] font-mono text-scale-3xs font-medium px-2 py-0.5 rounded mx-1 shadow-vintage-2xs"
                  title={isSpanish ? 'Marca de revisión para clarificación' : 'Clarification mark'}
                >
                  <span>⚠️</span>
                  <span>{tok.content}</span>
                </span>
              );

            case 'bold_warrant':
              return (
                <strong key={idx} className="font-bold text-[#0F172A] bg-[#F1F5F9]/70 px-1 py-0.2 rounded">
                  {tok.content}
                </strong>
              );

            case 'text':
            default:
              return <span key={idx}>{tok.content}</span>;
          }
        })}
      </div>
    </div>
  );
};
