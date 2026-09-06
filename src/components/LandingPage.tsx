import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  HelpCircle,
  BookOpen,
  MessageSquare,
  Flame,
  FileText,
  Users,
  Compass,
  Search,
  LifeBuoy,
  Send,
  Bot,
  User,
  GraduationCap,
  Scale,
  Award,
  ChevronRight,
  ShieldAlert,
  Feather,
  Scroll,
  Check,
  Waves,
  Star,
  CheckCheck,
} from 'lucide-react';
import hero3dImg from '../assets/images/copilot_3d_hero_1787498775429.jpg';
import { MintiAvatar } from './MintiAvatar';
import { PersonaMode, FeedbackItem } from '../types';
import { trackWritingEditorOpened, trackSignUpStarted, trackProductHuntClick } from '../lib/analytics';
import { ProductHuntBadge } from './ProductHuntBadge';

interface LandingPageProps {
  onStartWriting: () => void;
  onOpenGoogleAuth: () => void;
  onContinueAsGuest: () => void;
  onOpenFeedback: () => void;
  onSignOutToGuest?: () => void;
  onTriggerOceanicDive?: () => void;
  onSubmitQuickFeedback?: (feedback: Omit<FeedbackItem, 'id' | 'createdAt'>) => void;
  isLoggedIn: boolean;
  userName: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'minti';
  text: string;
  timestamp: string;
}

const PRESET_QUERIES = [
  {
    q: 'How does MINTI preserve researcher control?',
    a: 'MINTI operates under four principles of trust: the human owns the idea, AI shows its reasoning role, evidence stays quarantined, and you stay accountable. It acts as an interrogative sounding board rather than an unverified authority.',
  },
  {
    q: 'Why a Dolphin as the Socratic Mascot?',
    a: 'Dolphins possess remarkable social intelligence, self-awareness, and navigate deep waters using acoustic feedback — the aquatic analog of Socratic dialectic questioning!',
  },
  {
    q: 'How does the Socratic Ladder help with logical gaps?',
    a: 'When you encounter writer’s block or an unhedged claim, the 4-Stage Socratic Ladder activates: Stage 1 Clarification → Stage 2 Concrete Counter-options → Stage 3 Structural Dialectic Explanation → Stage 4 Collaborative Bridge based strictly on your premises.',
  },
  {
    q: 'Can I export an academic transparency disclosure?',
    a: 'Yes. MINTI logs every Socratic inquiry, grammar refinement, and counter-argument challenge in a chronological Contribution Log formatted for journal authorship declarations.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartWriting,
  onOpenGoogleAuth,
  onContinueAsGuest,
  onOpenFeedback,
  onSignOutToGuest,
  onTriggerOceanicDive,
  onSubmitQuickFeedback,
  isLoggedIn,
  userName,
}) => {
  const [selectedPersona, setSelectedPersona] = useState<PersonaMode>('curious');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'minti',
      text: 'Greetings. I am MINTI, your Socratic research and critical-thinking dolphin companion. Ask me anything about dialectic inquiry, researcher control, or test an inquiry prompt below.',
      timestamp: 'Just now',
    },
  ]);
  const [userQuery, setUserQuery] = useState('');
  const [isMintiReplying, setIsMintiReplying] = useState(false);

  // Quick Inline Feedback State
  const [quickRating, setQuickRating] = useState(5);
  const [quickCategory, setQuickCategory] = useState<'curriculum' | 'bug' | 'feature' | 'persona'>('curriculum');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickFeedbackSubmitted, setQuickFeedbackSubmitted] = useState(false);

  const personas: Array<{
    mode: PersonaMode;
    title: string;
    description: string;
    quote: string;
    icon: any;
  }> = [
    {
      mode: 'curious',
      title: 'Curious Scholar Dolphin',
      description: 'Asks clarifying Socratic questions to unpack vague concepts and empirical assumptions.',
      quote: '"What leads you to this thesis? Let us examine the underlying premise swimming beneath."',
      icon: Compass,
    },
    {
      mode: 'detective',
      title: 'Dialectic Detective Dolphin',
      description: 'Pinpoints unsupported claims, unhedged assertions, and leap-of-logic fallacies.',
      quote: '"Premise A does not necessitate Conclusion B yet. What is the missing bridge?"',
      icon: Search,
    },
    {
      mode: 'hype',
      title: 'Academic Ally Dolphin',
      description: 'Celebrates your intellectual breakthroughs and airtight counter-arguments.',
      quote: '"A lucid distinction between causality and correlation. Well defended, scholar!"',
      icon: Sparkles,
    },
    {
      mode: 'rescue',
      title: 'Rescue Scaffolding Dolphin',
      description: 'Steps in with structured 4-stage help whenever you encounter friction or frustration.',
      quote: '"Let us proceed deliberately. Here are three distinct angles to evaluate."',
      icon: LifeBuoy,
    },
  ];

  const handleAskMinti = (queryText: string) => {
    if (!queryText.trim() || isMintiReplying) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: queryText.trim(),
      timestamp: 'Just now',
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setUserQuery('');
    setIsMintiReplying(true);

    setTimeout(() => {
      const matched = PRESET_QUERIES.find(
        (p) =>
          p.q.toLowerCase().includes(queryText.toLowerCase()) ||
          queryText.toLowerCase().includes(p.q.toLowerCase().substring(0, 15))
      );

      let reply = matched
        ? matched.a
        : `In MINTI, I inspect your essay's logical chain: Claim → Reason → Evidence → Boundary Condition. If something is unbacked, I guide you with dialectic prompts so your draft is authentically yours.`;

      if (queryText.toLowerCase().includes('dolphin') || queryText.toLowerCase().includes('mascot')) {
        reply = `Dolphins are celebrated for dialectic resonance, curiosity, and high intelligence! Click the 'Ocean Dive' button to dive into deep waters with me!`;
      } else if (queryText.toLowerCase().includes('journal') || queryText.toLowerCase().includes('research')) {
        reply = `Academic journals require disclosure of AI contributions. MINTI generates a verified Contribution Log detailing every accepted polish and defended premise.`;
      } else if (queryText.toLowerCase().includes('guest') || queryText.toLowerCase().includes('privacy')) {
        reply = `Guest mode is 100% private and stores everything in your local browser storage. No account is required to start writing immediately.`;
      }

      const mintiMsg: ChatMessage = {
        id: `minti-${Date.now()}`,
        sender: 'minti',
        text: reply,
        timestamp: 'Just now',
      };

      setChatMessages((prev) => [...prev, mintiMsg]);
      setIsMintiReplying(false);
    }, 600);
  };

  const handleSendQuickFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMessage.trim()) return;

    if (onSubmitQuickFeedback) {
      onSubmitQuickFeedback({
        rating: quickRating,
        type: quickCategory,
        message: quickMessage.trim(),
      });
    }

    setQuickFeedbackSubmitted(true);
    setTimeout(() => {
      setQuickMessage('');
      setQuickFeedbackSubmitted(false);
    }, 3500);
  };

  return (
    <div
      id="landing-page-root"
      className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-serif-body selection:bg-[#CBD5E1]"
    >
      {/* Product Hunt Official Launch Top Announcement Bar */}
      <aside
        id="product-hunt-top-announcement-bar"
        className="w-full bg-[#0F172A] text-[#FFFFFF] py-2 px-4 border-b border-[#334155] text-scale-xs font-serif-body"
      >
        <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FF6154] text-[#FFFFFF] font-mono text-scale-3xs font-bold tracking-wider uppercase shadow-vintage-2xs">
              🚀 PRODUCT HUNT
            </span>
            <span className="text-[#E2E8F0] font-medium text-scale-xs">
              MINTI is officially launching on Product Hunt!
            </span>
          </div>
          <a
            href="https://www.producthunt.com/products/minti-2?embed=true&utm_source=embed&utm_medium=post_embed"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackProductHuntClick('landing_top_banner')}
            className="inline-flex items-center gap-1.5 text-[#FFFFFF] bg-[#FF6154] hover:bg-[#E04D40] px-3 py-1 rounded-full text-scale-3xs font-mono font-semibold transition-colors shadow-vintage-2xs cursor-pointer"
          >
            <span>Support our launch →</span>
          </a>
        </div>
      </aside>

      {/* Top Navigation Bar */}
      <nav className="w-full bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 py-3.5 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MintiAvatar
              mode="curious"
              size="sm"
              onDolphinJump={onTriggerOceanicDive}
            />
            <div>
              <span className="text-scale-base font-serif-display font-bold tracking-tight text-[#0F172A] flex items-center gap-2">
                MINTI
                <span className="text-scale-3xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0F172A] font-mono font-semibold border border-[#CBD5E1]">
                  Socratic Research Companion
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Ocean Dive Easter Egg Button */}
            {onTriggerOceanicDive && (
              <button
                id="nav-ocean-dive-btn"
                onClick={onTriggerOceanicDive}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7]/10 hover:bg-[#0284C7]/20 border border-[#38BDF8]/40 text-[#0284C7] text-scale-xs font-mono font-semibold transition-colors shadow-vintage-xs cursor-pointer"
                title="Dive into deep waters with Minti the Dolphin!"
              >
                <Waves className="w-3.5 h-3.5 text-[#0284C7] animate-pulse" />
                <span className="hidden sm:inline">Ocean Dive</span>
              </button>
            )}

            {/* Direct Feedback Button */}
            <button
              id="landing-nav-feedback-btn"
              onClick={onOpenFeedback}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-scale-xs font-semibold shadow-vintage-xs transition-colors cursor-pointer font-serif-display"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#5B1324]" />
              <span>Feedback</span>
            </button>

            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <span className="text-scale-xs text-[#64748B] hidden md:inline font-mono">
                  {userName}
                </span>
                {onSignOutToGuest && (
                  <button
                    onClick={onSignOutToGuest}
                    className="text-scale-3xs text-[#64748B] hover:text-[#0F172A] font-mono underline cursor-pointer hidden sm:inline"
                    title="Switch back to anonymous Guest Mode"
                  >
                    Guest Mode
                  </button>
                )}
                <button
                  id="landing-open-workspace-btn"
                  onClick={() => {
                    trackWritingEditorOpened('nav_launch_workspace');
                    onStartWriting();
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="landing-nav-guest-btn"
                  onClick={() => {
                    trackWritingEditorOpened('nav_guest_mode');
                    onContinueAsGuest();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer font-serif-display"
                >
                  Guest Mode
                </button>
                <button
                  id="landing-nav-google-btn"
                  onClick={() => {
                    trackSignUpStarted('google');
                    onOpenGoogleAuth();
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-12 pb-20 border-b border-[#E2E8F0] overflow-hidden bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-scale-2xs font-mono font-semibold text-[#0F172A] shadow-vintage-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#0F172A]" />
              <span>Researcher-Controlled Assistance &bull; Anti-Ghostwriting</span>
            </div>

            <h1 className="text-scale-3xl sm:text-scale-4xl font-serif-display font-bold tracking-tight text-[#0F172A] leading-[1.15]">
              Author your ideas.{' '}
              <span className="text-[#334155] italic">
                Interrogate every premise.
              </span>
            </h1>

            <p className="text-scale-base text-[#475569] font-serif-body leading-relaxed max-w-xl">
              Generic AI tools replace human synthesis and invent citations. <strong className="font-serif-display text-[#0F172A]">MINTI</strong>, your scholarly dolphin companion, questions your assumptions, isolates logical leaps, and provides structured Socratic scaffolding under strict academic integrity boundaries.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                id="hero-launch-guest-btn"
                onClick={() => {
                  trackWritingEditorOpened('hero_guest_cta');
                  onContinueAsGuest();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] font-semibold text-scale-xs shadow-vintage-xs transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[#38BDF8]" />
                <span>Start Writing (Private Guest Mode)</span>
              </button>

              <button
                id="hero-google-auth-btn"
                onClick={() => {
                  trackSignUpStarted('google');
                  onOpenGoogleAuth();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] font-medium text-scale-xs shadow-vintage-xs transition-colors flex items-center gap-2 cursor-pointer font-serif-display"
              >
                <span>Sign in with Google</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {onTriggerOceanicDive && (
                <button
                  id="hero-ocean-dive-btn"
                  onClick={onTriggerOceanicDive}
                  className="px-4 py-2.5 rounded-xl bg-[#0284C7]/10 hover:bg-[#0284C7]/20 border border-[#38BDF8]/40 text-[#0284C7] font-semibold text-scale-xs shadow-vintage-xs transition-colors flex items-center gap-1.5 cursor-pointer font-mono"
                >
                  <Waves className="w-4 h-4 text-[#0284C7]" />
                  <span>🐬 Ocean Dive</span>
                </button>
              )}
            </div>

            {/* Academic Integrity & Privacy Guarantees (Zero Misinformation) */}
            <div
              id="landing-trust-signals-bar"
              className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] shadow-vintage-xs space-y-2.5 max-w-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 text-scale-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1B382B]" />
                  <span className="font-serif-display font-semibold text-[#0F172A]">
                    Academic Integrity Guarantee
                  </span>
                  <span className="text-scale-3xs text-[#64748B] font-mono">
                    Zero Ghostwriting
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-scale-3xs font-mono font-semibold text-[#0F172A] bg-[#FFFFFF] px-2.5 py-1 rounded-lg border border-[#CBD5E1] shadow-vintage-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  <span>GA4 Anonymous Session Telemetry Active</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1.5 border-t border-[#E2E8F0] text-scale-3xs text-[#475569] font-mono">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F172A]" />
                  <span>100% Researcher IP Ownership</span>
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F172A]" />
                  <span>Zero Document Text Logged</span>
                </span>
                <span className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-[#0F172A]" />
                  <span>Deterministic Logic Audited</span>
                </span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="pt-2 flex flex-wrap items-center gap-6 text-scale-xs text-[#64748B] font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F172A]" />
                <span>Human Authorship Preservation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0F172A]" />
                <span>Private Local Sandbox</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#0F172A]" />
                <span>Contribution Log Disclosure</span>
              </div>
            </div>
          </div>

          {/* Hero Right Visual */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-[#E2E8F0] shadow-vintage-lg bg-[#0F172A]">
              <img
                src={hero3dImg}
                alt="MINTI Socratic Studio"
                className="w-full h-80 sm:h-96 object-cover object-center opacity-90"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/70 to-transparent text-[#FFFFFF]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
                  <span className="text-scale-xs font-serif-display font-semibold text-[#FFFFFF]">
                    MINTI Socratic Dolphin Companion Active
                  </span>
                </div>
                <p className="text-scale-3xs text-[#CBD5E1] mt-0.5 font-mono">
                  Premise Diagnosis &bull; 4-Stage Help Ladder &bull; Contribution Log
                </p>
              </div>
            </div>

            {/* Product Hunt Official Launch Card */}
            <div className="mt-5 flex flex-col items-center">
              <div className="w-full max-w-[500px] mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-scale-3xs font-mono font-bold text-[#FF6154] uppercase tracking-wider">
                  <span>🚀</span> Featured on Product Hunt
                </span>
                <span className="text-scale-3xs font-mono text-[#64748B]">
                  Support our launch
                </span>
              </div>
              <ProductHuntBadge placement="landing_hero" className="w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* Four Principles of Trust Section */}
      <section className="py-16 px-6 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-scale-3xs font-mono font-semibold">
              <Scale className="w-3.5 h-3.5" />
              <span>Research Integrity Framework</span>
            </div>
            <h2 className="text-scale-2xl sm:text-scale-3xl font-serif-display font-bold text-[#0F172A]">
              The Four Principles of Researcher Trust
            </h2>
            <p className="text-scale-xs text-[#64748B] leading-relaxed">
              Designed around researcher-controlled assistance with explicit verification and boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#FFFFFF] flex items-center justify-center font-mono font-bold text-scale-xs">
                01
              </div>
              <h3 className="text-scale-sm font-serif-display font-bold text-[#0F172A]">
                Human Owns the Idea
              </h3>
              <p className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
                You initiate all hypotheses, arguments, and conclusions. MINTI never ghostwrites or claims intellectual ownership.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#FFFFFF] flex items-center justify-center font-mono font-bold text-scale-xs">
                02
              </div>
              <h3 className="text-scale-sm font-serif-display font-bold text-[#0F172A]">
                AI Shows Reasoning Role
              </h3>
              <p className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
                Interrogative sounding board that reveals latent assumptions and stress-tests logic, never an unverified authority.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#FFFFFF] flex items-center justify-center font-mono font-bold text-scale-xs">
                03
              </div>
              <h3 className="text-scale-sm font-serif-display font-bold text-[#0F172A]">
                Evidence Stays Separate
              </h3>
              <p className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
                AI suggestions are quarantined from empirical facts and citations to prevent fabricated research claims.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#FFFFFF] flex items-center justify-center font-mono font-bold text-scale-xs">
                04
              </div>
              <h3 className="text-scale-sm font-serif-display font-bold text-[#0F172A]">
                You Stay Accountable
              </h3>
              <p className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
                Every suggestion requires explicit acceptance or rejection, with full contribution logging for publication transparency.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Socratic Companion Preview (Q&A Bot) */}
      <section className="py-16 px-6 bg-[#FFFFFF] border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-scale-3xs font-mono font-semibold">
              <Bot className="w-3.5 h-3.5" />
              <span>Interactive Dialogue</span>
            </div>
            <h2 className="text-scale-xl sm:text-scale-2xl font-serif-display font-bold tracking-tight text-[#0F172A]">
              Engage in a Dialectic Exchange with MINTI
            </h2>
            <p className="text-scale-xs text-[#64748B] max-w-lg mx-auto leading-relaxed">
              Discover how Socratic reasoning works, or test the inquiry prompt interface below.
            </p>
          </div>

          {/* Interactive Chat Window */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-sm overflow-hidden flex flex-col h-[400px]">
            <div className="px-5 py-3 bg-[#0F172A] text-[#FFFFFF] flex items-center justify-between border-b border-[#1E293B]">
              <div className="flex items-center gap-2.5">
                <MintiAvatar mode="curious" size="sm" />
                <div>
                  <div className="text-scale-xs font-serif-display font-bold">MINTI Dolphin Companion</div>
                  <div className="text-scale-3xs text-[#94A3B8] font-mono">Ready for inquiry</div>
                </div>
              </div>
              <span className="text-scale-3xs px-2 py-0.5 rounded bg-[#1E293B] text-[#38BDF8] font-mono border border-[#334155]">
                Interactive Preview
              </span>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-scale-xs bg-[#F8FAFC]">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    msg.sender === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-scale-xs font-semibold flex-shrink-0 shadow-vintage-xs ${
                      msg.sender === 'user'
                        ? 'bg-[#0F172A] text-[#FFFFFF]'
                        : 'bg-[#E2E8F0] text-[#0F172A]'
                    }`}
                  >
                    {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : '🐬'}
                  </div>
                  <div
                    className={`p-3 rounded-xl max-w-md text-scale-xs leading-relaxed font-serif-body shadow-vintage-xs ${
                      msg.sender === 'user'
                        ? 'bg-[#0F172A] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isMintiReplying && (
                <div className="flex items-center gap-2 text-[#64748B] text-scale-xs pl-9">
                  <div className="w-3 h-3 border-2 border-[#0F172A] border-t-transparent rounded-full animate-spin" />
                  <span className="font-serif-body italic">MINTI is formulating an inquiry...</span>
                </div>
              )}
            </div>

            {/* Presets & Input */}
            <div className="p-3 border-t border-[#E2E8F0] bg-[#FFFFFF] space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-scale-3xs">
                {PRESET_QUERIES.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAskMinti(preset.q)}
                    className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] whitespace-nowrap transition-colors flex-shrink-0 shadow-vintage-xs cursor-pointer font-serif-display"
                  >
                    {preset.q}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskMinti(userQuery);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Ask MINTI about Socratic inquiry or argument defense..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-scale-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                />
                <button
                  type="submit"
                  disabled={!userQuery.trim() || isMintiReplying}
                  className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold disabled:opacity-50 transition-colors shadow-vintage-xs cursor-pointer flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Ask</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Socratic Personas Showcase */}
      <section className="py-16 px-6 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <h2 className="text-scale-2xl font-serif-display font-bold text-[#0F172A]">
              Adaptive Socratic Personas
            </h2>
            <p className="text-scale-xs text-[#64748B]">
              MINTI shifts dolphin personas dynamically based on your reasoning gaps, writer friction, and logical consistency.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {personas.map((persona) => {
              const Icon = persona.icon;
              const isSelected = selectedPersona === persona.mode;
              return (
                <div
                  key={persona.mode}
                  onClick={() => setSelectedPersona(persona.mode)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-vintage-xs flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#FFFFFF] border-[#0F172A] ring-1 ring-[#0F172A]'
                      : 'bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <MintiAvatar mode={persona.mode} size="sm" />
                    </div>
                    <div>
                      <h3 className="text-scale-sm font-serif-display font-bold text-[#0F172A]">
                        {persona.title}
                      </h3>
                      <p className="text-scale-xs text-[#64748B] mt-1 font-serif-body leading-relaxed">
                        {persona.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] text-scale-3xs italic text-[#475569] font-serif-body">
                    {persona.quote}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured on Product Hunt Section */}
      <section
        id="product-hunt-spotlight-section"
        className="py-16 px-6 bg-[#FFFFFF] border-b border-[#E2E8F0]"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6154]/10 border border-[#FF6154]/30 text-[#FF6154] text-scale-3xs font-mono font-bold uppercase tracking-wider shadow-vintage-2xs">
              <span>🚀</span> Product Hunt Community Launch
            </div>
            <h2 className="text-scale-2xl sm:text-scale-3xl font-serif-display font-bold text-[#0F172A]">
              We Are Live on Product Hunt
            </h2>
            <p className="text-scale-xs text-[#64748B] leading-relaxed font-serif-body">
              MINTI is built to protect human authorship and critical thinking against unverified ghostwriting. Check out our launch, share your thoughts, and support our mission.
            </p>
          </div>

          <div className="flex justify-center">
            <ProductHuntBadge placement="landing_community_section" className="w-full shadow-vintage-sm" />
          </div>
        </div>
      </section>

      {/* Direct, Simple Scholar Feedback Section on Landing Page */}
      <section id="scholar-feedback-section" className="py-16 px-6 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] text-[#FFFFFF] text-scale-3xs font-mono font-semibold shadow-vintage-xs">
              <MessageSquare className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Direct Scholar Feedback</span>
            </div>
            <h2 className="text-scale-2xl font-serif-display font-bold text-[#0F172A]">
              Send Comments Directly to the Minti Team
            </h2>
            <p className="text-scale-xs text-[#475569] leading-relaxed font-serif-body">
              No account, sign-in, or modal required. Share what you think about Socratic inquiry, suggestions, or bug reports.
            </p>
          </div>

          {/* Quick Feedback Form Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F8FAFC] border-2 border-[#CBD5E1] shadow-vintage-md space-y-5">
            {quickFeedbackSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center space-y-3 bg-[#FFFFFF] rounded-xl border border-[#CBD5E1]"
              >
                <div className="w-12 h-12 rounded-full bg-[#0F172A] text-[#FFFFFF] mx-auto flex items-center justify-center shadow-vintage-xs">
                  <CheckCheck className="w-6 h-6 text-[#38BDF8]" />
                </div>
                <div className="font-serif-display font-bold text-scale-base text-[#0F172A]">
                  Thank You for Your Feedback!
                </div>
                <p className="text-scale-xs text-[#475569] font-serif-body">
                  Your comment has been transmitted to the Minti engineering &amp; academic integrity team.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSendQuickFeedback} className="space-y-4">
                {/* 1-Click Star Rating */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1]">
                  <span className="text-scale-xs font-serif-display font-semibold text-[#0F172A]">
                    Overall Experience Rating:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setQuickRating(star)}
                        className="p-1 text-[#CBD5E1] hover:text-[#0F172A] transition-colors cursor-pointer"
                        title={`${star} star${star > 1 ? 's' : ''}`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= quickRating
                              ? 'text-[#0F172A] fill-[#0F172A]'
                              : 'text-[#CBD5E1]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Topic Chips */}
                <div className="space-y-2">
                  <span className="text-scale-2xs font-mono uppercase text-[#475569] font-semibold">
                    Topic Category:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'curriculum', label: 'Socratic Logic' },
                      { id: 'persona', label: 'Dolphin Persona' },
                      { id: 'feature', label: 'Feature Request' },
                      { id: 'bug', label: 'Issue / Bug' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setQuickCategory(cat.id as any)}
                        className={`px-3 py-1.5 rounded-lg text-scale-2xs font-mono font-semibold transition-all cursor-pointer border text-center ${
                          quickCategory === cat.id
                            ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A] shadow-vintage-xs'
                            : 'bg-[#FFFFFF] text-[#475569] border-[#CBD5E1] hover:border-[#0F172A] hover:text-[#0F172A]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* High-visibility Message Input */}
                <div className="space-y-1.5">
                  <label htmlFor="landing-feedback-input" className="text-scale-2xs font-mono uppercase text-[#475569] font-semibold flex items-center justify-between">
                    <span>Your Thoughts &amp; Suggestions:</span>
                    <span className="text-scale-3xs text-[#94A3B8] font-normal">{quickMessage.length}/1000</span>
                  </label>
                  <textarea
                    id="landing-feedback-input"
                    rows={4}
                    maxLength={1000}
                    value={quickMessage}
                    onChange={(e) => setQuickMessage(e.target.value)}
                    placeholder="Type your feedback, feature idea, or comments directly to the Minti team..."
                    className="w-full p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#CBD5E1] text-scale-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A] font-serif-body resize-none leading-relaxed transition-all"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <span className="text-scale-3xs font-mono text-[#64748B] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-[#0F172A]" />
                    <span>Instant submission &bull; No login required</span>
                  </span>
                  <button
                    id="landing-submit-feedback-btn"
                    type="submit"
                    disabled={!quickMessage.trim()}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-vintage-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Send Feedback to Minti</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-[#FFFFFF] border-t border-[#E2E8F0] text-center text-scale-xs text-[#64748B] font-serif-body">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MintiAvatar mode="curious" size="sm" onDolphinJump={onTriggerOceanicDive} />
            <span className="font-serif-display font-bold text-[#0F172A]">MINTI</span>
            <span>&bull; Socratic Research &amp; Academic Integrity Companion</span>
          </div>
          <div className="flex items-center gap-4 text-scale-3xs font-mono text-[#94A3B8]">
            {onTriggerOceanicDive && (
              <button
                onClick={onTriggerOceanicDive}
                className="text-[#0284C7] hover:underline cursor-pointer flex items-center gap-1"
              >
                <Waves className="w-3 h-3" />
                <span>Ocean Dive</span>
              </button>
            )}
            <span>Human-in-the-loop AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
