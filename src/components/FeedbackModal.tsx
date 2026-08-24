import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Star,
  MessageSquareHeart,
  Bug,
  GraduationCap,
  Sparkles,
  Send,
  X,
  Smile,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Draft, FeedbackItem, LanguageMode } from '../types';
import { useFeedbackSubmission } from '../hooks/useFeedbackSubmission';
import { translations } from '../lib/translations';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDraft?: Draft;
  userEmail?: string;
  onFeedbackSubmitted: (feedback: FeedbackItem) => void;
  onOpenProfileReports?: () => void;
  language?: LanguageMode;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  currentDraft,
  userEmail = 'guest@thinkingcopilot.app',
  onFeedbackSubmitted,
  onOpenProfileReports,
  language = 'en',
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [feedbackType, setFeedbackType] = useState<'curriculum' | 'bug' | 'feature' | 'persona'>('curriculum');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(userEmail);
  const t = translations[language];

  const {
    isSubmitting,
    isSubmitted,
    submitFeedback,
    resetSubmission,
  } = useFeedbackSubmission(onFeedbackSubmitted);

  useEffect(() => {
    if (userEmail) {
      setEmail(userEmail);
    }
  }, [userEmail]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSubmitting) return;

    await submitFeedback({
      rating,
      type: feedbackType,
      message,
      userEmail: email,
      draftTitle: currentDraft?.title,
      isGuest: email === 'guest@thinkingcopilot.app',
    });
  };

  const handleClose = () => {
    resetSubmission();
    setMessage('');
    setRating(5);
    onClose();
  };

  const categories = [
    { id: 'curriculum', label: language === 'es' ? 'Metodología y Lógica' : 'Dialectic Rigor & Logic', icon: GraduationCap },
    { id: 'bug', label: language === 'es' ? 'Problema Técnico' : 'Technical Issue / Bug', icon: Bug },
    { id: 'persona', label: language === 'es' ? 'Tono y Asistente MINTI' : 'MINTI Persona & Tone', icon: Smile },
    { id: 'feature', label: language === 'es' ? 'Propuesta de Función' : 'Feature Proposal', icon: Sparkles },
  ] as const;

  return (
    <AnimatePresence>
      <div
        id="feedback-modal-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          id="feedback-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-lg w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <MessageSquareHeart className="w-4 h-4 text-[#FFFFFF]" />
              </div>
              <div>
                <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                  {language === 'es' ? 'Reflexión y Retroalimentación' : 'Dialectic Reflection & Feedback'}
                </h2>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {language === 'es' ? 'Ayuda a perfeccionar el rigor socrático de MINTI' : 'Help refine dialectic models and report platform observations'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4 text-scale-xs text-[#0F172A]">
            {isSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] flex items-center justify-center mx-auto shadow-vintage-xs">
                  <Check className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                    {language === 'es' ? 'Reflexión Registrada' : 'Submission Dispatched'}
                  </h3>
                  <p className="text-scale-xs text-[#475569] max-w-xs mx-auto font-serif-body">
                    {feedbackType === 'bug'
                      ? (language === 'es' ? 'Archivado y enviado a revisión técnica.' : 'Archived and routed directly to technical review.')
                      : (language === 'es' ? 'Guardado en la cola de revisión metodológica.' : 'Saved to the Socratic curriculum review queue.')}
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* Category Selection */}
                <div className="space-y-1.5">
                  <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                    {language === 'es' ? 'Categoría' : 'Feedback Category'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = feedbackType === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setFeedbackType(cat.id)}
                          className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2 cursor-pointer ${
                            isSelected
                              ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A] font-semibold shadow-vintage-xs'
                              : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#FFFFFF]' : 'text-[#94A3B8]'}`} />
                          <span className="text-scale-2xs truncate font-serif-display">{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rating */}
                <div className="space-y-1">
                  <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                    {language === 'es' ? 'Calificación de la Experiencia' : 'Dialectic Experience Rating'}
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= (hoverRating || rating)
                              ? 'text-[#0F172A] fill-[#0F172A]'
                              : 'text-[#E2E8F0]'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-scale-xs text-[#64748B] font-mono font-medium ml-2">
                      {hoverRating || rating} / 5
                    </span>
                  </div>
                </div>

                {/* Feedback Message */}
                <div className="space-y-1">
                  <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                    {language === 'es' ? 'Observaciones y Reflexión' : 'Observations & Reflection'}
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      feedbackType === 'bug'
                        ? (language === 'es' ? 'Describe el problema y cómo reproducirlo...' : 'Describe the issue and steps to reproduce...')
                        : (language === 'es' ? '¿Qué indagación socrática o rigor metodológico podemos afinar?' : 'What Socratic inquiry or reasoning nuance can we sharpen?')
                    }
                    className="w-full p-2.5 rounded-lg border border-[#E2E8F0] text-scale-xs focus:outline-none focus:ring-1 focus:ring-[#0F172A] h-24 resize-none text-[#0F172A] font-serif-body bg-[#F8FAFC]"
                    required
                  />
                </div>

                {/* Contact Email */}
                <div className="space-y-1">
                  <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                    {language === 'es' ? 'Correo de Archivo' : 'Archival Email'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-scale-xs focus:outline-none focus:ring-1 focus:ring-[#0F172A] text-[#0F172A] font-mono bg-[#F8FAFC]"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={!message.trim() || isSubmitting}
                  className="w-full py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  <span>{isSubmitting ? (language === 'es' ? 'Enviando...' : 'Dispatching...') : (language === 'es' ? 'Enviar Reflexión' : 'Submit Reflection')}</span>
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

