import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  XCircle,
  AlertTriangle,
  Send,
  X,
  Target,
  ArrowRight,
} from 'lucide-react';
import { DefenseSummary, LanguageMode } from '../types';
import { translations } from '../lib/translations';

interface DefenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  defenseData: DefenseSummary | null;
  isLoading: boolean;
  onConfirmDefense: (choice: 'agree' | 'mostly' | 'disagree', clarification?: string) => void;
  onProceedToExport: () => void;
  language?: LanguageMode;
}

export const DefenseModal: React.FC<DefenseModalProps> = ({
  isOpen,
  onClose,
  defenseData,
  isLoading,
  onConfirmDefense,
  onProceedToExport,
  language = 'en',
}) => {
  const [selectedChoice, setSelectedChoice] = useState<'agree' | 'mostly' | 'disagree' | null>(null);
  const [clarificationText, setClarificationText] = useState('');
  const t = translations[language];

  if (!isOpen) return null;

  const handleSelect = (choice: 'agree' | 'mostly' | 'disagree') => {
    setSelectedChoice(choice);
    if (choice === 'agree') {
      onConfirmDefense('agree');
    }
  };

  const handleClarificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clarificationText.trim() || !selectedChoice) return;
    onConfirmDefense(selectedChoice, clarificationText.trim());
  };

  return (
    <AnimatePresence>
      <div
        id="defense-modal-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          id="defense-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-lg w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <ShieldCheck className="w-4 h-4 text-[#FFFFFF]" />
              </div>
              <div>
                <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                  {language === 'es' ? 'Auditoría de Autoría y Defensa' : 'Author Defense Audit'}
                </h2>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {language === 'es' ? 'Verificando autoría intelectual y rigor metodológico' : 'Verifying dialectic authorship and intellectual ownership'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 overflow-y-auto space-y-4 text-[#0F172A] flex-1 text-scale-xs">
            {isLoading ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-6 h-6 border-2 border-[#0F172A] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-scale-xs text-[#475569] font-serif-body">
                  {language === 'es' ? 'MINTI está examinando la premisa de tu tesis...' : 'MINTI is parsing your thesis premise and validating conclusions...'}
                </p>
              </div>
            ) : defenseData ? (
              <>
                {/* Extracted Thesis & Points */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 shadow-vintage-xs">
                    <div className="flex items-center gap-1.5 text-scale-3xs font-mono font-bold text-[#475569] uppercase tracking-wider">
                      <Target className="w-3.5 h-3.5 text-[#475569]" />
                      <span>{language === 'es' ? 'Afirmación de Tesis Formulada' : 'Formulated Thesis Claim'}</span>
                    </div>
                    <p className="text-scale-xs text-[#0F172A] font-medium leading-relaxed font-serif-body">
                      &ldquo;{defenseData.main_thesis}&rdquo;
                    </p>
                  </div>

                  {defenseData.supporting_points && defenseData.supporting_points.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                        {language === 'es' ? 'Pilares Argumentativos:' : 'Dialectic Pillars:'}
                      </span>
                      <ul className="text-scale-xs text-[#475569] space-y-1 pl-4 list-disc font-serif-body">
                        {defenseData.supporting_points.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {defenseData.possible_weakness && (
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-scale-xs text-[#0F172A] flex items-start gap-2 shadow-vintage-xs">
                      <AlertTriangle className="w-4 h-4 text-[#5B1324] flex-shrink-0 mt-0.5" />
                      <div className="font-serif-body">
                        <strong className="font-serif-display text-[#5B1324]">
                          {language === 'es' ? 'Contraargumento Examinado:' : 'Stress-Tested Counterpoint:'}
                        </strong>{' '}
                        {defenseData.possible_weakness}
                      </div>
                    </div>
                  )}
                </div>

                {/* Socratic Defense Verification Prompt */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 shadow-vintage-xs">
                  <div className="text-scale-xs font-serif-display font-semibold text-[#0F172A]">
                    {language === 'es' ? 'Según tu manuscrito, tu conclusión central es:' : 'Based on your manuscript, MINTI identifies your core dialectic conclusion as:'}
                  </div>
                  <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] font-serif-body text-scale-xs font-semibold text-[#0F172A] leading-snug shadow-vintage-xs">
                    &ldquo;{defenseData.main_conclusion}&rdquo;
                  </div>

                  <div className="text-scale-2xs font-medium text-[#475569] pt-1">
                    {language === 'es' ? '¿Confirmas que esto refleja con precisión tu conclusión intelectual?' : 'Do you confirm this accurately reflects your intellectual conclusion?'}
                  </div>

                  {/* 3 Choices: Yes, Mostly, No */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      id="defense-btn-agree"
                      onClick={() => handleSelect('agree')}
                      className={`p-2.5 rounded-lg border text-scale-xs font-medium transition-colors flex items-center justify-center gap-1.5 shadow-vintage-xs cursor-pointer ${
                        selectedChoice === 'agree'
                          ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]'
                          : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#0F172A] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FFFFFF]" />
                      <span className="font-serif-display">{language === 'es' ? 'Sí, Exacto' : 'Yes, Exactly'}</span>
                    </button>

                    <button
                      id="defense-btn-mostly"
                      onClick={() => handleSelect('mostly')}
                      className={`p-2.5 rounded-lg border text-scale-xs font-medium transition-colors flex items-center justify-center gap-1.5 shadow-vintage-xs cursor-pointer ${
                        selectedChoice === 'mostly'
                          ? 'bg-[#334155] text-[#FFFFFF] border-[#334155]'
                          : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#0F172A] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[#64748B]" />
                      <span className="font-serif-display">{language === 'es' ? 'Mayormente' : 'Mostly (Refine)'}</span>
                    </button>

                    <button
                      id="defense-btn-disagree"
                      onClick={() => handleSelect('disagree')}
                      className={`p-2.5 rounded-lg border text-scale-xs font-medium transition-colors flex items-center justify-center gap-1.5 shadow-vintage-xs cursor-pointer ${
                        selectedChoice === 'disagree'
                          ? 'bg-[#5B1324] text-[#FFFFFF] border-[#5B1324]'
                          : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#0F172A] hover:bg-[#5B1324]/5'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5 text-[#5B1324]" />
                      <span className="font-serif-display">{language === 'es' ? 'No, Aclarar' : 'No, Clarify'}</span>
                    </button>
                  </div>

                  {/* Clarification input if mostly or disagree */}
                  {(selectedChoice === 'mostly' || selectedChoice === 'disagree') && (
                    <form onSubmit={handleClarificationSubmit} className="pt-2 space-y-2">
                      <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                        {selectedChoice === 'mostly'
                          ? (language === 'es' ? 'Aclara qué matiz faltó:' : 'Clarify what nuance Minti missed:')
                          : (language === 'es' ? 'Escribe tu tesis exacta con tus propias palabras:' : 'State your true thesis in your own words:')}
                      </label>
                      <textarea
                        value={clarificationText}
                        onChange={(e) => setClarificationText(e.target.value)}
                        placeholder={language === 'es' ? 'Escribe tu formulación refinada...' : 'Type your refined formulation...'}
                        className="w-full p-2.5 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] text-scale-xs focus:outline-none focus:ring-1 focus:ring-[#0F172A] h-16 resize-none font-serif-body text-[#0F172A]"
                      />
                      <button
                        type="submit"
                        disabled={!clarificationText.trim()}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold disabled:opacity-50 shadow-vintage-xs cursor-pointer"
                      >
                        {language === 'es' ? 'Guardar Formulación' : 'Save Formulation'}
                      </button>
                    </form>
                  )}
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-[#64748B] font-serif-body">
                {language === 'es' ? 'Haz clic en "Verificar Defensa" en el espacio de trabajo.' : 'Click "Defense Check" in your workspace to parse thesis arguments.'}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              onClick={onClose}
              className="text-[#64748B] hover:text-[#0F172A] text-scale-xs font-medium cursor-pointer"
            >
              {language === 'es' ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              onClick={onProceedToExport}
              disabled={!defenseData}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <span>{language === 'es' ? 'Proceder a Exportar' : 'Proceed to Export'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FFFFFF]" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

