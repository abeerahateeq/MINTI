import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Flame,
  FileText,
  Plus,
  MessageSquare,
  User,
  Trash2,
  CheckCircle2,
  UploadCloud,
  Home,
  LogIn,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Feather,
  BookOpen,
  Globe,
  ShieldCheck,
  GraduationCap,
  FlaskConical,
  Waves,
  Compass,
  Activity,
} from 'lucide-react';
import { PersonaMode, Draft, UserProfile, LanguageMode, WorkMode } from '../types';
import { MintiAvatar } from './MintiAvatar';
import { MinimalistEmptyState } from './MinimalistEmptyState';
import { translations } from '../lib/translations';
import { isUserAdmin } from '../lib/firebase';

interface HeaderProps {
  currentMode: PersonaMode;
  profile: UserProfile;
  drafts: Draft[];
  currentDraftId: string;
  onSelectDraft: (id: string) => void;
  onCreateDraft: () => void;
  onDeleteDraft: (id: string) => void;
  onOpenFeedback: () => void;
  onOpenProfile: () => void;
  onOpenImport: () => void;
  onOpenGoogleAuth: () => void;
  onOpenTour?: () => void;
  onOpenAppHealth?: () => void;
  onNavigateHome: () => void;
  isAnalyzing: boolean;
  language: LanguageMode;
  onToggleLanguage: (lang: LanguageMode) => void;
  workMode: WorkMode;
  onToggleWorkMode: (mode: WorkMode) => void;
  isMintiModeActive?: boolean;
  onToggleMintiMode?: () => void;
  onTriggerOceanicDive?: () => void;
  onOpenProductHunt?: () => void;
  onOpenEducatorInsights?: () => void;
  onOpenAssessmentMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  profile,
  drafts,
  currentDraftId,
  onSelectDraft,
  onCreateDraft,
  onDeleteDraft,
  onOpenFeedback,
  onOpenProfile,
  onOpenImport,
  onOpenGoogleAuth,
  onOpenTour,
  onOpenAppHealth,
  onNavigateHome,
  isAnalyzing,
  language,
  onToggleLanguage,
  workMode,
  onToggleWorkMode,
  isMintiModeActive = true,
  onToggleMintiMode,
  onTriggerOceanicDive,
  onOpenProductHunt,
  onOpenEducatorInsights,
  onOpenAssessmentMode,
}) => {
  const [draftMenuOpen, setDraftMenuOpen] = useState(false);
  const t = translations[language];
  const currentDraft = drafts.find((d) => d.id === currentDraftId);

  // Focus session state
  const [focusSeconds, setFocusSeconds] = useState(() => {
    const saved = localStorage.getItem('tc_focus_seconds');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setFocusSeconds((prev) => {
          const next = prev + 1;
          localStorage.setItem('tc_focus_seconds', next.toString());
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResetTimer = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFocusSeconds(0);
    localStorage.setItem('tc_focus_seconds', '0');
  };

  const isGuest = profile.email === 'guest@thinkingcopilot.app' || profile.uid.startsWith('usr-guest');

  return (
    <header
      id="app-header"
      className="w-full bg-[#FFFFFF] border-b border-[#E2E8F0] px-3 sm:px-6 py-2.5 sticky top-0 z-30 shadow-vintage-xs"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
        {/* Left: MINTI Logo + Mascot + Draft Selector + Work Mode Badge */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onNavigateHome}
            title="MINTI Home — Click to return to landing"
            className="flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-[#F8FAFC] transition-colors text-left group"
          >
            <MintiAvatar
              mode={currentMode}
              size="sm"
              isThinking={isAnalyzing}
              showStatusPill={false}
              onDolphinJump={onTriggerOceanicDive}
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-scale-base font-serif-display font-bold tracking-tight text-[#0F172A] group-hover:text-[#1E293B] transition-colors">
                  MINTI
                </span>
                <span className="hidden md:inline-block text-scale-3xs font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF] font-semibold">
                  {workMode === 'research' ? 'Research' : 'Student'}
                </span>
              </div>
            </div>
          </button>

          <span className="text-[#CBD5E1] hidden xs:inline">/</span>

          {/* Draft Selector Dropdown */}
          <div className="flex items-center gap-1">
            <div className="relative">
              <button
                id="draft-selector-btn"
                onClick={() => setDraftMenuOpen(!draftMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-scale-xs font-medium text-[#0F172A] transition-colors shadow-vintage-xs"
              >
                <Feather className="w-3.5 h-3.5 text-[#475569]" />
                <span className="max-w-[90px] sm:max-w-[150px] truncate font-serif-display font-medium">
                  {currentDraft ? currentDraft.title : 'Select Manuscript'}
                </span>
                <span className="text-[#94A3B8] text-scale-3xs">▾</span>
              </button>

              {draftMenuOpen && (
                <div
                  id="draft-dropdown-menu"
                  className="absolute left-0 mt-1.5 w-72 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-vintage-md py-1.5 z-50 text-scale-xs"
                >
                  <div className="px-3.5 py-2 text-scale-3xs font-mono uppercase tracking-wider text-[#475569] flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC]">
                    <span>Manuscripts ({drafts.length})</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onOpenImport();
                          setDraftMenuOpen(false);
                        }}
                        className="text-[#0F172A] hover:text-[#334155] font-semibold flex items-center gap-0.5 text-scale-3xs cursor-pointer"
                      >
                        <UploadCloud className="w-3 h-3" /> import
                      </button>
                      <button
                        id="new-draft-btn"
                        onClick={() => {
                          onCreateDraft();
                          setDraftMenuOpen(false);
                        }}
                        className="text-[#0F172A] hover:text-[#334155] font-semibold flex items-center gap-0.5 text-scale-3xs cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> new
                      </button>
                    </div>
                  </div>

                  {drafts.length === 0 ? (
                    <div className="p-3">
                      <MinimalistEmptyState
                        type="drafts"
                        onAction={() => {
                          onCreateDraft();
                          setDraftMenuOpen(false);
                        }}
                      />
                    </div>
                  ) : (
                    <div className="max-h-56 overflow-y-auto divide-y divide-[#F1F5F9]">
                      {drafts.map((d) => (
                        <div
                          key={d.id}
                          className={`flex items-center justify-between px-3 py-2 hover:bg-[#F8FAFC] transition-colors ${
                            d.id === currentDraftId
                              ? 'bg-[#F1F5F9] font-semibold text-[#0F172A]'
                              : 'text-[#475569]'
                          }`}
                        >
                          <button
                            onClick={() => {
                              onSelectDraft(d.id);
                              setDraftMenuOpen(false);
                            }}
                            className="flex-1 text-left truncate flex items-center gap-1.5 cursor-pointer"
                          >
                            {d.id === currentDraftId && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F172A] flex-shrink-0" />
                            )}
                            <span className="truncate font-serif-display text-scale-xs">{d.title}</span>
                          </button>
                          {drafts.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteDraft(d.id);
                              }}
                              title="Delete manuscript"
                              className="text-[#94A3B8] hover:text-[#8C2D19] p-1 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Direct + New Manuscript Button (Never Hidden) */}
            <button
              id="header-direct-new-draft-btn"
              onClick={onCreateDraft}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs transition-colors cursor-pointer"
              title="Create a new manuscript draft"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === 'es' ? 'Nuevo' : 'New'}</span>
            </button>
          </div>

          {/* Socratic MINTI Mode Toggle Button */}
          <button
            id="minti-companion-mode-toggle"
            onClick={onToggleMintiMode}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-scale-3xs font-mono font-semibold transition-all cursor-pointer border shadow-vintage-xs ${
              isMintiModeActive
                ? 'bg-[#0284C7]/10 text-[#0284C7] border-[#38BDF8]/40 hover:bg-[#0284C7]/20 ring-1 ring-[#38BDF8]/50'
                : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
            }`}
            title="Toggle Minti Socratic Companion persona (proactive dialectic inquiry)"
          >
            <span className="text-xs">🐬</span>
            <span className="hidden sm:inline">
              Minti Mode: {isMintiModeActive ? 'Active' : 'Off'}
            </span>
            <span className="sm:hidden">
              Minti: {isMintiModeActive ? 'ON' : 'OFF'}
            </span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isMintiModeActive ? 'bg-[#0284C7] animate-pulse' : 'bg-[#94A3B8]'
              }`}
            />
          </button>

          {/* Mode Switcher: Research Mode vs Student Mode */}
          <div className="hidden xl:flex items-center rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-0.5 text-scale-3xs font-mono font-semibold">
            <button
              onClick={() => onToggleWorkMode('research')}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                workMode === 'research'
                  ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
              title={t.researchModeDesc}
            >
              <FlaskConical className="w-3 h-3" />
              <span>Research Mode</span>
            </button>
            <button
              onClick={() => onToggleWorkMode('student')}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                workMode === 'student'
                  ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
              title={t.studentModeDesc}
            >
              <GraduationCap className="w-3 h-3" />
              <span>Student Mode</span>
            </button>
          </div>
        </div>

        {/* Center/Right: Ocean Easter Egg + Language Toggle + Focus Timer + XP + Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Prominent Ocean Dive Easter Egg Overlay Trigger Button */}
          {onTriggerOceanicDive && (
            <button
              id="ocean-dive-easter-egg-btn"
              onClick={onTriggerOceanicDive}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] border border-[#334155] text-[#FFFFFF] text-scale-3xs font-mono font-semibold transition-all shadow-vintage-xs cursor-pointer hover:scale-[1.02] group"
              title="Trigger full-screen stylized ocean scene with jumping dolphin mascot!"
            >
              <Waves className="w-3.5 h-3.5 text-[#38BDF8] group-hover:animate-pulse" />
              <span className="hidden sm:inline">Ocean Dive</span>
              <span className="text-xs">🐬</span>
            </button>
          )}

          {/* Language Toggle: EN / ES */}
          <div className="flex items-center rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-0.5 text-scale-3xs font-mono font-semibold">
            <button
              onClick={() => onToggleLanguage('en')}
              className={`px-1.5 sm:px-2 py-0.5 rounded transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
              title="English Interface & Prompts"
            >
              EN
            </button>
            <button
              onClick={() => onToggleLanguage('es')}
              className={`px-1.5 sm:px-2 py-0.5 rounded transition-colors cursor-pointer ${
                language === 'es'
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
              title="Modo en Español"
            >
              ES
            </button>
          </div>

          {/* Focus Session Timer */}
          <div
            id="focus-session-widget"
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-scale-xs text-[#475569] shadow-vintage-xs"
            title="Focus Session — Active scholarly thinking time"
          >
            <Clock className={`w-3.5 h-3.5 ${isTimerRunning ? 'text-[#0F172A]' : 'text-[#94A3B8]'}`} />
            <span className="font-mono font-semibold text-[#0F172A] text-scale-xs">
              {formatTimer(focusSeconds)}
            </span>
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="p-0.5 hover:text-[#0F172A] rounded transition-colors text-[#475569] cursor-pointer"
              title={isTimerRunning ? "Pause" : "Resume"}
            >
              {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              onClick={handleResetTimer}
              className="p-0.5 hover:text-[#0F172A] rounded transition-colors text-[#94A3B8] cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* XP & Streak Indicator */}
          <button
            id="xp-counter-badge"
            onClick={onOpenProfile}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] transition-colors text-scale-xs font-semibold shadow-vintage-xs cursor-pointer"
            title="Critical Thinking XP & Dialectic Streak"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className="font-mono">{profile.xp} XP</span>
            <div className="hidden lg:flex items-center gap-1 pl-1.5 border-l border-[#E2E8F0] text-[#64748B] font-normal">
              <Flame className="w-3 h-3 text-[#0F172A]" />
              <span className="font-mono">{profile.streak}d</span>
            </div>
          </button>

          {/* Auth State Button & Admin Badge */}
          {isUserAdmin(profile.email) && (
            <div
              id="header-admin-badge"
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F172A] border border-[#38BDF8]/50 text-[#38BDF8] text-scale-3xs font-mono font-bold shadow-vintage-xs"
              title="Verified System Administrator Session"
            >
              <ShieldCheck className="w-3 h-3 text-[#38BDF8]" />
              <span>Admin</span>
            </div>
          )}

          {isGuest ? (
            <button
              onClick={onOpenGoogleAuth}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs transition-colors cursor-pointer"
              title={t.signInWithGoogle}
            >
              <LogIn className="w-3 h-3 text-[#CBD5E1]" />
              <span className="hidden md:inline">Sign In</span>
            </button>
          ) : (
            <button
              onClick={onOpenProfile}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] text-scale-xs font-medium hover:bg-[#F1F5F9] transition-colors cursor-pointer"
              title="Signed in"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A]" />
              <span className="truncate max-w-[90px] font-serif-display">{profile.displayName}</span>
            </button>
          )}

          {/* App Health & Capacity Monitor Button (Strictly Restricted to Verified Administrators) */}
          {isUserAdmin(profile.email) && onOpenAppHealth && (
            <button
              id="header-app-health-btn"
              onClick={onOpenAppHealth}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] border border-[#334155] text-scale-xs font-semibold transition-colors shadow-vintage-xs cursor-pointer font-serif-display group"
              title="Admin Health & Feedback Telemetry Console"
            >
              <Activity className="w-3.5 h-3.5 text-[#38BDF8] group-hover:animate-pulse" />
              <span className="hidden xl:inline">App Health</span>
            </button>
          )}

          {/* Product Hunt Launch Button */}
          {onOpenProductHunt && (
            <button
              id="header-product-hunt-btn"
              onClick={onOpenProductHunt}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF6154] hover:bg-[#E04D40] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs transition-colors cursor-pointer"
              title="MINTI is live on Product Hunt! Click to view our launch"
            >
              <span className="font-mono font-bold text-scale-3xs">P</span>
              <span className="hidden sm:inline">Product Hunt</span>
              <span className="text-scale-3xs">🚀</span>
            </button>
          )}

          {/* Educator Insights Button */}
          {onOpenEducatorInsights && (
            <button
              id="header-educator-insights-btn"
              onClick={onOpenEducatorInsights}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0] text-scale-xs font-semibold transition-colors shadow-vintage-xs cursor-pointer font-serif-display"
              title="Classroom Cohort Reasoning Analytics & Formative Instructional Tips"
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#16A34A]" />
              <span className="hidden sm:inline">{language === 'es' ? 'Educador' : 'Educator Insights'}</span>
            </button>
          )}

          {/* Quick Tour Button */}
          {onOpenTour && (
            <button
              id="header-quick-tour-btn"
              onClick={onOpenTour}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer font-serif-display"
              title="Quick Product Tour & Feature Guide"
            >
              <Compass className="w-3.5 h-3.5 text-[#0284C7]" />
              <span className="hidden md:inline">{language === 'es' ? 'Guía' : 'Tour'}</span>
            </button>
          )}

          {/* Feedback Button */}
          <button
            id="open-feedback-btn"
            onClick={onOpenFeedback}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-scale-xs font-medium transition-colors shadow-vintage-xs cursor-pointer font-serif-display"
            title="Feedback & Bug Reports"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#0F172A]" />
            <span className="hidden md:inline">Feedback</span>
          </button>

          {/* User Profile Avatar */}
          <button
            id="open-profile-btn"
            onClick={onOpenProfile}
            className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] transition-colors shadow-vintage-xs cursor-pointer"
            title="Profile & Honors"
          >
            <User className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
