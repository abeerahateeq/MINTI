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
} from 'lucide-react';

export type EmptyStateType = 'drafts' | 'suggestions' | 'feedback' | 'contribution_log' | 'defense';

interface MinimalistEmptyStateProps {
  type: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const MinimalistEmptyState: React.FC<MinimalistEmptyStateProps> = ({
  type,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  const getDefaultContent = () => {
    switch (type) {
      case 'drafts':
        return {
          icon: <BookOpen className="w-5 h-5 text-[#334155]" />,
          defaultTitle: 'No Manuscript Selected',
          defaultDesc: 'Select an existing manuscript from your library or initiate a new scholarly inquiry to begin.',
          defaultAction: 'Create New Manuscript',
          badgeText: 'Scholarly Repository',
        };
      case 'suggestions':
        return {
          icon: <Sparkles className="w-5 h-5 text-[#334155]" />,
          defaultTitle: 'Manuscript Language is Clear',
          defaultDesc: 'No immediate syntax, tone, or clarity anomalies detected. Run "Language Polish" anytime to interrogate vocabulary and phrasing.',
          defaultAction: 'Run Language Polish',
          badgeText: 'Language Audit',
        };
      case 'contribution_log':
        return {
          icon: <History className="w-5 h-5 text-[#5B1324]" />,
          defaultTitle: 'No AI Interventions Recorded Yet',
          defaultDesc: 'As you accept language suggestions, defend hypotheses, or answer Socratic checkpoints, all contributions are audited here for academic transparency.',
          defaultAction: 'Explore Research Guardrails',
          badgeText: 'Transparency Disclosure',
        };
      case 'defense':
        return {
          icon: <ShieldCheck className="w-5 h-5 text-[#1B382B]" />,
          defaultTitle: 'Thesis Awaiting Defense Check',
          defaultDesc: 'Run an Author Defense Audit to extract your primary claim, stress-test premises against counterarguments, and verify intellectual ownership.',
          defaultAction: 'Audit Thesis Premise',
          badgeText: 'Authorship Verification',
        };
      case 'feedback':
      default:
        return {
          icon: <MessageSquare className="w-5 h-5 text-[#334155]" />,
          defaultTitle: 'No Feedback Submissions',
          defaultDesc: 'Submit curriculum suggestions, peer review observations, or dialectic notes to see them indexed in your scholarly profile.',
          defaultAction: 'Submit Socratic Feedback',
          badgeText: 'Archival Feedback',
        };
    }
  };

  const content = getDefaultContent();
  const displayTitle = title || content.defaultTitle;
  const displayDesc = description || content.defaultDesc;
  const displayAction = actionLabel || content.defaultAction;

  return (
    <div
      className={`rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 text-center flex flex-col items-center justify-center space-y-3.5 shadow-vintage-xs ${className}`}
    >
      {/* Minimalist Icon Badge with Subtle Double Ring */}
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center shadow-vintage-xs">
          {content.icon}
        </div>
      </div>

      {/* Tag Badge */}
      <span className="text-scale-3xs font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]">
        {content.badgeText}
      </span>

      {/* Heading & Prose */}
      <div className="max-w-sm space-y-1.5">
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
          className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-serif-display font-semibold transition-colors shadow-vintage-xs cursor-pointer"
        >
          {type === 'drafts' && <Plus className="w-3.5 h-3.5" />}
          <span>{displayAction}</span>
          <ArrowRight className="w-3 h-3 text-[#94A3B8]" />
        </button>
      )}
    </div>
  );
};
