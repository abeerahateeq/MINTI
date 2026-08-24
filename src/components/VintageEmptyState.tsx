import React from 'react';
import {
  Feather,
  BookOpen,
  UploadCloud,
  Plus,
  MessageSquareHeart,
  Sparkles,
  Compass,
  ArrowRight,
  Scroll,
  FileText,
  ShieldCheck,
  Award,
} from 'lucide-react';

interface VintageDraftsEmptyStateProps {
  onCreateDraft?: () => void;
  onOpenImport?: () => void;
  onSelectStarter?: (title: string, text: string) => void;
}

export const VintageDraftsIllustration: React.FC<{ className?: string }> = ({
  className = 'w-32 h-32',
}) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle vintage circular glow / parchment stamp backdrop */}
    <circle cx="80" cy="80" r="68" fill="#F4EFE6" stroke="#E6DFD3" strokeWidth="1" strokeDasharray="3 3" />
    <circle cx="80" cy="80" r="54" fill="#FAF7F2" stroke="#D4C9B4" strokeWidth="0.75" />

    {/* Vintage Archival Book / Manuscript */}
    <g transform="translate(38, 48)">
      {/* Book Cover / Spine */}
      <rect x="6" y="8" width="70" height="60" rx="3" fill="#1B382B" stroke="#12251C" strokeWidth="1.5" />
      {/* Book Pages */}
      <rect x="10" y="4" width="66" height="60" rx="2" fill="#FAF7F2" stroke="#D4C9B4" strokeWidth="1" />
      <rect x="12" y="2" width="64" height="60" rx="2" fill="#FFFFFF" stroke="#E6DFD3" strokeWidth="1" />
      
      {/* Manuscript Lined Markings */}
      <line x1="20" y1="16" x2="64" y2="16" stroke="#D4C9B4" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="20" y1="24" x2="60" y2="24" stroke="#E6DFD3" strokeWidth="1" strokeLinecap="round" />
      <line x1="20" y1="30" x2="62" y2="30" stroke="#E6DFD3" strokeWidth="1" strokeLinecap="round" />
      <line x1="20" y1="36" x2="52" y2="36" stroke="#E6DFD3" strokeWidth="1" strokeLinecap="round" />

      {/* Gold Seal / Ribbon */}
      <path d="M50 0 L50 20 L55 16 L60 20 L60 0 Z" fill="#C5A059" stroke="#8C6D37" strokeWidth="0.75" />
      
      {/* Classical Fountain Pen Nib */}
      <g transform="translate(48, 28) rotate(-35)">
        <path d="M0 0 L6 18 L3 38 L0 42 L-3 38 L-6 18 Z" fill="#2A5240" stroke="#1B382B" strokeWidth="1" />
        <path d="M-3 38 L0 44 L3 38" fill="#C5A059" stroke="#8C6D37" strokeWidth="0.75" />
        <circle cx="0" cy="22" r="1.5" fill="#C5A059" />
        <line x1="0" y1="23.5" x2="0" y2="40" stroke="#8C6D37" strokeWidth="0.75" />
      </g>
    </g>
  </svg>
);

export const VintageDraftsEmptyState: React.FC<VintageDraftsEmptyStateProps> = ({
  onCreateDraft,
  onOpenImport,
  onSelectStarter,
}) => {
  return (
    <div
      id="vintage-drafts-empty-state"
      className="flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-[#FAF7F2] rounded-2xl border border-[#E6DFD3] shadow-vintage-xs"
    >
      <div className="mb-4 relative">
        <VintageDraftsIllustration className="w-28 h-28 sm:w-32 sm:h-32 mx-auto" />
      </div>

      <div className="max-w-md space-y-2 mb-6">
        <span className="text-scale-3xs font-mono uppercase tracking-widest text-[#8C6D37] bg-[#F4E8D0] px-2.5 py-1 rounded border border-[#C5A059]/40 font-semibold">
          Archival Repository Empty
        </span>
        <h3 className="text-scale-xl font-serif-display font-semibold text-[#1C1917] tracking-tight pt-1">
          No Manuscripts in Current Log
        </h3>
        <p className="text-scale-xs text-[#57534E] leading-relaxed">
          Cultivate your thesis statement or upload an existing manuscript. The Socratic engine will inspect premises, uncover hidden assumptions, and strengthen your argument.
        </p>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-5 w-full max-w-sm">
        {onCreateDraft && (
          <button
            id="empty-state-create-draft-btn"
            onClick={onCreateDraft}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B382B] hover:bg-[#12251C] text-[#FAF7F2] text-scale-xs font-semibold shadow-vintage-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>New Manuscript</span>
          </button>
        )}

        {onOpenImport && (
          <button
            id="empty-state-import-btn"
            onClick={onOpenImport}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-[#F4EFE6] border border-[#E6DFD3] text-[#1C1917] text-scale-xs font-semibold transition-colors cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#57534E]" />
            <span>Import Document</span>
          </button>
        )}
      </div>

      {/* Guided Starter Prompts */}
      {onSelectStarter && (
        <div className="w-full max-w-md pt-4 border-t border-[#E6DFD3]/80 text-left">
          <div className="text-scale-3xs font-mono uppercase tracking-wider text-[#8C6D37] mb-2 font-semibold flex items-center justify-between">
            <span>Quick Scholarly Starters</span>
            <span className="text-[#A8A29E]">Select to load</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() =>
                onSelectStarter(
                  'AI in Higher Education',
                  'AI generation diminishes critical thinking in collegiate students because reliance on pre-computed synthesis removes cognitive struggle. Therefore institutions must restrict automated output in foundational courses.'
                )
              }
              className="p-2.5 rounded-lg bg-white hover:bg-[#F4EFE6] border border-[#E6DFD3] text-left transition-colors group"
            >
              <div className="text-scale-2xs font-serif-display font-semibold text-[#1B382B] group-hover:text-[#12251C] flex items-center justify-between">
                <span>AI &amp; Cognitive Agency</span>
                <ArrowRight className="w-3 h-3 text-[#A8A29E] group-hover:text-[#1B382B] transition-colors" />
              </div>
              <p className="text-scale-3xs text-[#57534E] mt-0.5 line-clamp-1">
                Epistemology of automated learning
              </p>
            </button>

            <button
              onClick={() =>
                onSelectStarter(
                  'Climate Carbon Taxation',
                  'Market pricing mechanisms fail to internalize environmental externalities. A revenue-neutral carbon dividend is therefore ethically and economically imperative for sustainable industrial policy.'
                )
              }
              className="p-2.5 rounded-lg bg-white hover:bg-[#F4EFE6] border border-[#E6DFD3] text-left transition-colors group"
            >
              <div className="text-scale-2xs font-serif-display font-semibold text-[#1B382B] group-hover:text-[#12251C] flex items-center justify-between">
                <span>Carbon Dividend Policy</span>
                <ArrowRight className="w-3 h-3 text-[#A8A29E] group-hover:text-[#1B382B] transition-colors" />
              </div>
              <p className="text-scale-3xs text-[#57534E] mt-0.5 line-clamp-1">
                Market externalities &amp; state action
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const VintageFeedbackIllustration: React.FC<{ className?: string }> = ({
  className = 'w-32 h-32',
}) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle vintage circular glow / parchment stamp backdrop */}
    <circle cx="80" cy="80" r="68" fill="#F4EFE6" stroke="#E6DFD3" strokeWidth="1" strokeDasharray="3 3" />
    <circle cx="80" cy="80" r="54" fill="#FAF7F2" stroke="#D4C9B4" strokeWidth="0.75" />

    {/* Vintage Archival Letter Scroll & Wax Seal */}
    <g transform="translate(36, 42)">
      {/* Scroll Parchment Body */}
      <path
        d="M10 6 C20 2, 70 2, 80 6 C84 6, 86 10, 86 16 L86 64 C86 70, 78 74, 70 72 C60 70, 20 70, 10 74 C4 76, 2 70, 2 64 L2 16 C2 10, 4 6, 10 6 Z"
        fill="#FFFFFF"
        stroke="#D4C9B4"
        strokeWidth="1.2"
      />
      
      {/* Scroll Rolled Edges */}
      <ellipse cx="45" cy="8" rx="38" ry="4" fill="#FAF7F2" stroke="#E6DFD3" strokeWidth="1" />
      <ellipse cx="45" cy="70" rx="38" ry="4" fill="#FAF7F2" stroke="#E6DFD3" strokeWidth="1" />

      {/* Script lines */}
      <line x1="16" y1="20" x2="60" y2="20" stroke="#D4C9B4" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="28" x2="72" y2="28" stroke="#E6DFD3" strokeWidth="1" strokeLinecap="round" />
      <line x1="16" y1="35" x2="68" y2="35" stroke="#E6DFD3" strokeWidth="1" strokeLinecap="round" />
      <line x1="16" y1="42" x2="54" y2="42" stroke="#E6DFD3" strokeWidth="1" strokeLinecap="round" />

      {/* Archival Red Wax Seal with Brass Stamp Crest */}
      <circle cx="68" cy="56" r="14" fill="#8C2D19" stroke="#681F10" strokeWidth="1.2" />
      <circle cx="68" cy="56" r="11" fill="#A5351E" />
      <path
        d="M68 49 L70 54 L75 54 L71 57 L73 62 L68 59 L63 62 L65 57 L61 54 L66 54 Z"
        fill="#C5A059"
      />

      {/* Feather Quill */}
      <g transform="translate(62, 10) rotate(22)">
        <path
          d="M0 0 C4 12, 12 28, 14 42 C12 40, 8 36, 4 30 C2 24, 0 16, 0 0 Z"
          fill="#1B382B"
          stroke="#12251C"
          strokeWidth="0.8"
        />
        <path d="M0 0 L14 42 L16 48 L14 44" stroke="#8C6D37" strokeWidth="0.8" />
      </g>
    </g>
  </svg>
);

interface VintageFeedbackEmptyStateProps {
  onOpenFeedbackModal?: () => void;
}

export const VintageFeedbackEmptyState: React.FC<VintageFeedbackEmptyStateProps> = ({
  onOpenFeedbackModal,
}) => {
  return (
    <div
      id="vintage-feedback-empty-state"
      className="flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-[#FAF7F2] rounded-2xl border border-[#E6DFD3] shadow-vintage-xs"
    >
      <div className="mb-4 relative">
        <VintageFeedbackIllustration className="w-28 h-28 sm:w-32 sm:h-32 mx-auto" />
      </div>

      <div className="max-w-md space-y-2 mb-6">
        <span className="text-scale-3xs font-mono uppercase tracking-widest text-[#8C6D37] bg-[#F4E8D0] px-2.5 py-1 rounded border border-[#C5A059]/40 font-semibold">
          Dialectic Log Clear
        </span>
        <h3 className="text-scale-xl font-serif-display font-semibold text-[#1C1917] tracking-tight pt-1">
          No Reports or Socratic Reflections Logged
        </h3>
        <p className="text-scale-xs text-[#57534E] leading-relaxed">
          Your feedback sharpens Minti&apos;s questioning rigor, curriculum scaffolding, and dialectic defenses. Share insights from your essay writing sessions.
        </p>
      </div>

      {/* Action CTA */}
      {onOpenFeedbackModal && (
        <button
          id="empty-state-submit-feedback-btn"
          onClick={onOpenFeedbackModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B382B] hover:bg-[#12251C] text-[#FAF7F2] text-scale-xs font-semibold shadow-vintage-xs transition-colors cursor-pointer"
        >
          <MessageSquareHeart className="w-4 h-4 text-[#C5A059]" />
          <span>Submit Socratic Reflection</span>
        </button>
      )}

      {/* Philosophical guidance */}
      <div className="mt-5 pt-4 border-t border-[#E6DFD3]/80 w-full max-w-sm text-center">
        <p className="text-scale-3xs text-[#78716C] font-serif-body italic">
          &ldquo;True inquiry thrives through continuous revision and rigorous critique.&rdquo;
        </p>
      </div>
    </div>
  );
};
