import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  PersonaMode,
  Draft,
  UserProfile,
  SocraticCheckpoint,
  WritingSuggestion,
  DefenseSummary,
  FrustrationSignals,
  HelpStage,
  FeedbackItem,
  LanguageMode,
  WorkMode,
  AIContributionLogItem,
  ReasoningAssessmentRecord,
  TaskMetadata,
} from './types';
import { Header } from './components/Header';
import { WritingWorkspace } from './components/WritingWorkspace';
import { CopilotPanel } from './components/CopilotPanel';
import { DefenseModal } from './components/DefenseModal';
import { ExportModal } from './components/ExportModal';
import { FeedbackModal } from './components/FeedbackModal';
import { ProfileModal } from './components/ProfileModal';
import { ImportModal } from './components/ImportModal';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { MilestoneCelebrationModal } from './components/MilestoneCelebrationModal';
import { OceanicEasterEgg } from './components/OceanicEasterEgg';
import { ProductTourModal } from './components/ProductTourModal';
import { AppHealthModal } from './components/AppHealthModal';
import { ProductHuntModal } from './components/ProductHuntModal';
import { AssessmentModeModal } from './components/AssessmentModeModal';
import { ReasoningAssessmentModal } from './components/ReasoningAssessmentModal';
import { EducatorInsightsModal } from './components/EducatorInsightsModal';
import { evaluateReasoningProcess } from './lib/reasoningAssessmentEngine';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { syncUserToFirestore, recordFeedbackToFirestore } from './lib/firebase';
import {
  Sparkles,
  CheckCircle2,
  TrendingUp,
  MessageSquareHeart,
  Lightbulb,
  ArrowUpRight,
  ShieldCheck,
  Scale,
  FlaskConical,
  GraduationCap,
  FileCheck,
  ArrowRight,
  X,
  Target,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { translations } from './lib/translations';
import {
  initGA4,
  trackPageView,
  trackWritingEditorOpened,
  trackDocumentCreated,
  trackDocumentImported,
  trackAiAnalysisRequested,
  trackAiSuggestionGenerated,
  trackAiSuggestionAccepted,
  trackAiSuggestionRejected,
  trackIssueDetected,
  trackCriticalThinkingInteraction,
  trackThesisDefenseConfirmed,
  trackLogin,
  trackMainFeatureUsed,
} from './lib/analytics';
import {
  detectDocumentLanguage,
  runMultiStageWritingPipeline,
} from './lib/writingEngine';

const DEFAULT_PROFILE: UserProfile = {
  uid: 'usr-guest-scholar',
  displayName: 'Guest Scholar',
  email: 'guest@thinkingcopilot.app',
  isGuest: true,
  xp: 160,
  level: 'Lv. 2 Socratic Thinker',
  streak: 5,
  thinking_profile_enabled: true,
  xpHistory: [
    { id: '1', action: 'Interrogated Premise', amount: 15, timestamp: 'Today' },
    { id: '2', action: 'Defended Academic Thesis', amount: 20, timestamp: 'Today' },
  ],
};

const INITIAL_DRAFTS: Draft[] = [
  {
    id: 'sample-canonical',
    title: 'AI in Academic Research Debate',
    content:
      'AI tools reduce independent critical thinking in researchers because automating synthesis eliminates necessary cognitive struggle. Therefore, generative AI should be strictly prohibited in scientific writing.',
    wordCount: 28,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-climate',
    title: 'Renewable Energy Incentives & Subsidies',
    content:
      'Governments must mandate clean energy subsidies immediately because ecological disruption is accelerating and fossil fuel corporations prioritize quarterly margins.',
    wordCount: 22,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Clean baseline - no pre-seeded test logs polluting new documents
const INITIAL_CONTRIBUTION_LOGS: AIContributionLogItem[] = [];

export default function App() {
  // Navigation View: 'landing' (default) | 'workspace'
  const [currentView, setCurrentView] = useState<'workspace' | 'landing'>('landing');

  // Language & WorkMode state
  const [language, setLanguage] = useState<LanguageMode>(() => {
    const saved = localStorage.getItem('tc_language');
    return saved === 'es' ? 'es' : 'en';
  });

  const [workMode, setWorkMode] = useState<WorkMode>(() => {
    const saved = localStorage.getItem('tc_work_mode');
    return saved === 'student' ? 'student' : 'research';
  });

  // Minti Companion Mode (Socratic Dolphin Persona toggle)
  const [isMintiModeActive, setIsMintiModeActive] = useState<boolean>(() => {
    const saved = localStorage.getItem('tc_minti_mode');
    return saved !== null ? saved === 'true' : true;
  });

  // Oceanic Dive / Dolphin Jump Easter Egg
  const [isOceanicEasterEggOpen, setIsOceanicEasterEggOpen] = useState(false);

  const [drafts, setDrafts] = useState<Draft[]>(() => {
    const saved = localStorage.getItem('tc_drafts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_DRAFTS;
  });

  const [currentDraftId, setCurrentDraftId] = useState<string>(() => {
    return drafts[0]?.id || 'sample-canonical';
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('tc_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_PROFILE;
  });

  const [contributionLogs, setContributionLogs] = useState<AIContributionLogItem[]>(() => {
    const saved = localStorage.getItem('tc_contribution_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_CONTRIBUTION_LOGS;
  });

  const [feedbackHistory, setFeedbackHistory] = useState<FeedbackItem[]>(() => {
    const saved = localStorage.getItem('tc_feedback_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: 'fb-initial-1',
        rating: 5,
        type: 'curriculum',
        message: 'Minti identified a hidden causal assumption in my education manuscript. Really helped strengthen my thesis defense!',
        draftTitle: 'AI in Academic Research Debate',
        userEmail: 'guest@thinkingcopilot.app',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        status: 'reviewed',
        responseNotes: 'Indexed in Socratic logic library.',
      },
    ];
  });

  const [currentMode, setCurrentMode] = useState<PersonaMode>('curious');
  const [activeCheckpoint, setActiveCheckpoint] = useState<SocraticCheckpoint | null>(null);
  const [suggestions, setSuggestions] = useState<WritingSuggestion[]>([]);
  const [defenseData, setDefenseData] = useState<DefenseSummary | null>(null);
  const [helpLadderData, setHelpLadderData] = useState<{
    stage: number;
    content: string;
    options?: string[];
  } | null>(null);

  const [frustrationSignals, setFrustrationSignals] = useState<FrustrationSignals>({
    skip_count: 0,
    stuck_count: 0,
    direct_answer_requests: 0,
    checkpoint_abandonments: 0,
    rapid_edit_events: 0,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [isProcessingStep, setIsProcessingStep] = useState(false);
  const [isDefenseLoading, setIsDefenseLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'socratic' | 'language' | 'contributions' | 'guardrails'>('socratic');
  const [hasUnanalyzedChanges, setHasUnanalyzedChanges] = useState(false);

  // Modals
  const [isDefenseModalOpen, setIsDefenseModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isGoogleAuthModalOpen, setIsGoogleAuthModalOpen] = useState(false);
  const [isTourModalOpen, setIsTourModalOpen] = useState(false);
  const [isAppHealthModalOpen, setIsAppHealthModalOpen] = useState(false);
  const [isProductHuntModalOpen, setIsProductHuntModalOpen] = useState(false);
  const [showProductHuntBanner, setShowProductHuntBanner] = useState(() => {
    return localStorage.getItem('minti_ph_banner_dismissed') !== 'true';
  });

  // Reasoning Formative Assessment states
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);
  const [isAssessmentModeModalOpen, setIsAssessmentModeModalOpen] = useState(false);
  const [isEducatorModalOpen, setIsEducatorModalOpen] = useState(false);
  const [currentAssessmentRecord, setCurrentAssessmentRecord] = useState<ReasoningAssessmentRecord | null>(null);
  const [assessmentRecords, setAssessmentRecords] = useState<ReasoningAssessmentRecord[]>(() => {
    const saved = localStorage.getItem('minti_reasoning_assessments');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });
  const [isEvaluatingReasoning, setIsEvaluatingReasoning] = useState(false);
  const [isAssessmentModeActive, setIsAssessmentModeActive] = useState(false);
  const [assessmentTaskMetadata, setAssessmentTaskMetadata] = useState<TaskMetadata | null>(null);
  const [previousDraftContent, setPreviousDraftContent] = useState<string>('');

  // Fetch longitudinal reasoning assessment history
  useEffect(() => {
    fetch('/api/assessment/history')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.assessments && data.assessments.length > 0) {
          setAssessmentRecords(data.assessments);
          localStorage.setItem('minti_reasoning_assessments', JSON.stringify(data.assessments));
        }
      })
      .catch((err) => console.log('Notice: local storage assessment history used:', err));
  }, []);
  const [milestoneCelebration, setMilestoneCelebration] = useState<{
    isOpen: boolean;
    level: string;
    xp: number;
    streak: number;
    milestoneTitle: string;
    milestoneDescription: string;
    badgeIcon?: 'award' | 'brain' | 'shield' | 'flame';
  } | null>(null);

  // Auto-launch product tour on initial visit
  useEffect(() => {
    const tourDone = localStorage.getItem('tc_tour_completed');
    if (!tourDone) {
      const timer = setTimeout(() => {
        setIsTourModalOpen(true);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, []);

  // Google Analytics 4 (GA4) Tracking Initialization & Page View Tracking
  useEffect(() => {
    initGA4();
    trackPageView(currentView === 'landing' ? 'MINTI Landing Page' : 'MINTI Workspace');
  }, []);

  useEffect(() => {
    trackPageView(currentView === 'landing' ? 'MINTI Landing Page' : 'MINTI Workspace');
  }, [currentView]);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<{ text: string; xp?: number } | null>(null);

  const showToast = (text: string, xp?: number) => {
    setToastMessage({ text, xp });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('tc_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('tc_work_mode', workMode);
  }, [workMode]);

  useEffect(() => {
    localStorage.setItem('tc_minti_mode', isMintiModeActive.toString());
  }, [isMintiModeActive]);

  useEffect(() => {
    localStorage.setItem('tc_drafts', JSON.stringify(drafts));
  }, [drafts]);

  useEffect(() => {
    localStorage.setItem('tc_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('tc_contribution_logs', JSON.stringify(contributionLogs));
  }, [contributionLogs]);

  useEffect(() => {
    localStorage.setItem('tc_feedback_history', JSON.stringify(feedbackHistory));
  }, [feedbackHistory]);

  const currentDraft = drafts.find((d) => d.id === currentDraftId) || drafts[0];

  // Isolated Contribution Logs for active document (Zero Cross-Session Bleeding)
  const currentDraftLogs = useMemo(
    () => contributionLogs.filter((log) => log.draftId === currentDraftId),
    [contributionLogs, currentDraftId]
  );

  // Frustration Engine Check
  const isRescueMode =
    frustrationSignals.direct_answer_requests >= 2 ||
    frustrationSignals.skip_count >= 3 ||
    frustrationSignals.stuck_count >= 2;

  useEffect(() => {
    if (isRescueMode && currentMode !== 'rescue') {
      setCurrentMode('rescue');
    }
  }, [isRescueMode, currentMode]);

  // Contribution Log Helper (Explicitly tagged with current draftId)
  const addContributionLog = (item: Omit<AIContributionLogItem, 'id' | 'date'>) => {
    const newLog: AIContributionLogItem = {
      ...item,
      id: `log-${Date.now()}`,
      draftId: item.draftId || currentDraftId,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setContributionLogs((prev) => [newLog, ...prev]);
  };

  // Helper to integrate reasoning bridges directly into the manuscript
  const handleIntegrateBridge = (bridgeText: string) => {
    if (!bridgeText || !currentDraft) return;
    trackCriticalThinkingInteraction({ action: 'integrate_bridge' });
    trackMainFeatureUsed('integrate_bridge');
    const cleanBridge = bridgeText.trim().replace(/^["“]|["”]$/g, '');
    const updatedContent = currentDraft.content.trim()
      ? `${currentDraft.content.trim()}\n\n${cleanBridge}`
      : cleanBridge;

    handleUpdateDraft({ content: updatedContent });

    addContributionLog({
      draftId: currentDraftId,
      actionType: 'socratic_inquiry',
      title: 'Integrated Socratic Reasoning Bridge',
      description: `Integrated bridge: "${cleanBridge.slice(0, 80)}${cleanBridge.length > 80 ? '...' : ''}"`,
      status: 'accepted',
      category: 'Socratic Inquiry',
    });

    if (activeCheckpoint) {
      setActiveCheckpoint((prev) =>
        prev
          ? {
              ...prev,
              status: 'resolved',
            }
          : null
      );
    }
    setHelpLadderData(null);
    awardXP(20, 'Integrated Reasoning Bridge');
    showToast(
      language === 'es'
        ? 'Puente de razonamiento integrado en tu borrador'
        : 'Reasoning bridge integrated into your manuscript',
      20
    );
    try {
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });
    } catch {}
  };

  // Explicit Purge of Current Document Logs
  const handlePurgeCurrentDocumentLogs = () => {
    setContributionLogs((prev) => prev.filter((l) => l.draftId && l.draftId !== currentDraftId));
    showToast(language === 'es' ? 'Historial del documento actual depurado' : 'Active document logs purged');
  };

  // Award XP helper
  const awardXP = useCallback(
    (amount: number, reason: string) => {
      setProfile((prev) => {
        const prevXP = prev.xp;
        const newXP = prev.xp + amount;
        let newLevel = prev.level;
        let milestoneTrigger: { title: string; desc: string; icon: 'award' | 'brain' | 'shield' | 'flame' } | null = null;

        if (prevXP < 300 && newXP >= 300) {
          newLevel = 'Lv. 4 Master of Dialectic';
          milestoneTrigger = {
            title: 'Master of Dialectic Achieved',
            desc: 'You have mastered counter-argument anticipation, boundary condition defense, and deep Socratic reasoning!',
            icon: 'award',
          };
        } else if (prevXP < 200 && newXP >= 200) {
          newLevel = 'Lv. 3 Logic Defender';
          milestoneTrigger = {
            title: 'Level 3 Milestone Reached',
            desc: 'Outstanding critical inquiry! You have earned the Logic Defender credential.',
            icon: 'shield',
          };
        } else if (prevXP < 100 && newXP >= 100) {
          newLevel = 'Lv. 2 Socratic Thinker';
          milestoneTrigger = {
            title: 'Level 2 Milestone Reached',
            desc: 'You have established a rigorous foundation for dialectic essay structuring.',
            icon: 'brain',
          };
        }

        if (milestoneTrigger) {
          setMilestoneCelebration({
            isOpen: true,
            level: newLevel,
            xp: newXP,
            streak: prev.streak,
            milestoneTitle: milestoneTrigger.title,
            milestoneDescription: milestoneTrigger.desc,
            badgeIcon: milestoneTrigger.icon,
          });
        }

        return {
          ...prev,
          xp: newXP,
          level: newLevel,
          xpHistory: [
            {
              id: `xp-${Date.now()}`,
              action: reason,
              amount,
              timestamp: 'Just now',
            },
            ...prev.xpHistory,
          ],
        };
      });
      showToast(`+${amount} Thinking XP: ${reason}`, amount);
    },
    []
  );

  // Update current draft
  const handleUpdateDraft = (updates: Partial<Draft>) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.id === currentDraftId) {
          const updatedContent = updates.content !== undefined ? updates.content : d.content;
          const wordCount = updatedContent.trim().split(/\s+/).filter(Boolean).length;
          return {
            ...d,
            ...updates,
            wordCount,
            updatedAt: new Date().toISOString(),
          };
        }
        return d;
      })
    );
    if (updates.content !== undefined) {
      setHasUnanalyzedChanges(true);
    }
  };

  // Create new draft
  const handleCreateDraft = () => {
    trackDocumentCreated('new_scholar_draft');
    trackMainFeatureUsed('create_document');
    const newDraft: Draft = {
      id: `draft-${Date.now()}`,
      title: language === 'es' ? 'Nuevo Manuscrito' : 'New Manuscript Draft',
      content: '',
      wordCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDrafts([newDraft, ...drafts]);
    setCurrentDraftId(newDraft.id);
    setActiveCheckpoint(null);
    setSuggestions([]);
    setHelpLadderData(null);
    setCurrentMode('curious');
  };

  // Delete draft
  const handleDeleteDraft = (id: string) => {
    const remaining = drafts.filter((d) => d.id !== id);
    if (remaining.length > 0) {
      setDrafts(remaining);
      if (currentDraftId === id) {
        setCurrentDraftId(remaining[0].id);
      }
    }
  };

  // Import document handler
  const handleImportDocument = (title: string, content: string, asNewDraft: boolean) => {
    trackDocumentImported(asNewDraft ? 'new_draft' : 'merge_current');
    trackMainFeatureUsed('import_document');
    if (asNewDraft) {
      const newDraft: Draft = {
        id: `draft-${Date.now()}`,
        title: title || (language === 'es' ? 'Manuscrito Importado' : 'Imported Manuscript'),
        content,
        wordCount: content.trim().split(/\s+/).filter(Boolean).length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setDrafts([newDraft, ...drafts]);
      setCurrentDraftId(newDraft.id);
    } else {
      handleUpdateDraft({
        title: title || currentDraft.title,
        content,
      });
    }
    setActiveCheckpoint(null);
    setSuggestions([]);
    setHelpLadderData(null);
    showToast(`Imported "${title || 'document'}" into workspace`);
  };

  // Google Sign In handler
  const handleGoogleSignIn = (account: { displayName: string; email: string; avatarUrl?: string }) => {
    trackLogin('google');
    const updated = {
      ...profile,
      uid: `usr-google-${Date.now()}`,
      displayName: account.displayName,
      email: account.email,
      isGuest: false,
      avatarUrl: account.avatarUrl,
    };
    setProfile(updated);
    syncUserToFirestore(updated);
    showToast(`Signed in as ${account.displayName} & synced to Firebase`);
    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    } catch (e) {}
  };

  // Guest handler
  const handleContinueAsGuest = () => {
    trackLogin('session_restore');
    const guestProfile = {
      ...DEFAULT_PROFILE,
      uid: 'usr-guest-scholar',
      displayName: 'Guest Scholar',
      email: 'guest@thinkingcopilot.app',
      isGuest: true,
      xp: profile.xp || 160,
      streak: profile.streak || 5,
    };
    setProfile(guestProfile);
    localStorage.setItem('tc_profile', JSON.stringify(guestProfile));
    showToast('Operating in Private Guest Mode');
  };

  const handleSignOutToGuest = () => {
    const guestProfile = {
      ...DEFAULT_PROFILE,
      uid: 'usr-guest-scholar',
      displayName: 'Guest Scholar',
      email: 'guest@thinkingcopilot.app',
      isGuest: true,
    };
    setProfile(guestProfile);
    localStorage.setItem('tc_profile', JSON.stringify(guestProfile));
    showToast('Signed out & restored Guest Scholar profile');
  };

  // Feedback report handlers
  const handleFeedbackSubmitted = (item: FeedbackItem) => {
    setFeedbackHistory((prev) => {
      const updated = [item, ...prev];
      try {
        localStorage.setItem('tc_feedback_history', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    awardXP(10, 'Shared Socratic Feedback');
    showToast('Feedback submitted & tracked in profile!', 10);
  };

  const handleQuickFeedback = async (feedback: Omit<FeedbackItem, 'id' | 'createdAt'>) => {
    const feedbackId = `fb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newFeedback: FeedbackItem = {
      ...feedback,
      id: feedbackId,
      createdAt: new Date().toISOString(),
      userEmail: profile.email || 'guest@thinkingcopilot.app',
      status: 'submitted',
    };
    setFeedbackHistory((prev) => [newFeedback, ...prev]);

    // Persist to localStorage
    try {
      const stored = localStorage.getItem('tc_feedback_history');
      const list = stored ? JSON.parse(stored) : [];
      localStorage.setItem('tc_feedback_history', JSON.stringify([newFeedback, ...list]));
    } catch {}

    // Persist to Firestore
    recordFeedbackToFirestore({
      id: feedbackId,
      rating: feedback.rating,
      type: feedback.type,
      message: feedback.message,
      userEmail: profile.email,
      draftTitle: feedback.draftTitle || currentDraft.title,
    }).catch(() => {});

    // Sync to backend
    fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: feedbackId,
        rating: feedback.rating,
        type: feedback.type,
        message: feedback.message,
        userEmail: profile.email || 'guest@thinkingcopilot.app',
        draftTitle: feedback.draftTitle || currentDraft.title,
        status: 'new',
        createdAt: newFeedback.createdAt,
      }),
    }).catch(() => {});

    awardXP(15, 'Contributed Scholar Feedback');
    showToast('Feedback recorded & archived! +15 Thinking XP', 15);
  };

  const handleDeleteFeedbackItem = (id: string) => {
    setFeedbackHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Report removed from profile history');
  };

  const handleClearFeedbackHistory = () => {
    setFeedbackHistory([]);
    showToast('Feedback history cleared');
  };

  // 1. Trigger Think Check / Interrogate Premise with Multi-Stage Pipeline:
  // Language Detection -> Deterministic Checks -> Contextual AI Analysis -> Confidence Filtering
  const handleAnalyze = async () => {
    if (!currentDraft.content.trim()) return;

    setIsAnalyzing(true);
    setHelpLadderData(null);

    const rawText = currentDraft.content;

    // Multi-stage Stage 1: Fast deterministic language detection
    const langDetection = detectDocumentLanguage(
      rawText,
      language
    );
    const targetLang = langDetection.detected_language;

    // GA4 Analytics: Track AI Analysis Request with word count range
    const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;
    const wordCountRange =
      wordCount < 50
        ? '<50'
        : wordCount < 150
        ? '50-150'
        : wordCount < 500
        ? '150-500'
        : '500+';

    trackAiAnalysisRequested({
      workMode,
      language: targetLang,
      wordCountRange,
    });
    trackMainFeatureUsed('socratic_ai_analyze');

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawText,
          context: currentDraft.title,
          frustration_signals: frustrationSignals,
          language: targetLang,
          work_mode: workMode,
          minti_mode: isMintiModeActive,
        }),
      });
      const data = await resp.json();

      if (data.status === 'success') {
        // Multi-stage Stage 4: Confidence Filtering
        // Confidence < 0.70 ignored, 0.70–0.89 'possible_issue', >= 0.90 'direct_correction'
        let incomingIssues: any[] = [];
        if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          incomingIssues = data.suggestions;
        } else if (Array.isArray(data.issues) && data.issues.length > 0) {
          incomingIssues = data.issues;
        } else {
          // Client-side deterministic pipeline fallback
          const pipelineResult = runMultiStageWritingPipeline(rawText, {
            languageContext: targetLang,
          });
          incomingIssues = pipelineResult.issues.map((iss) => ({
            id: iss.id,
            original: iss.original,
            replacement: iss.replacement,
            reason: iss.explanation,
            category: iss.category,
            confidence: iss.confidence,
            confidenceTier: iss.confidenceTier,
          }));
        }

        const filteredSuggestions: WritingSuggestion[] = incomingIssues
          .filter((sug: any) => (sug.confidence ?? 0.85) >= 0.70)
          .map((sug: any) => {
            const conf = sug.confidence ?? 0.85;
            const confidenceTier =
              sug.confidenceTier ||
              (conf >= 0.90 ? 'direct_correction' : 'possible_issue');
            return {
              id:
                sug.id ||
                `sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              original: sug.original,
              replacement: sug.replacement,
              reason:
                sug.reason ||
                sug.explanation ||
                'Linguistic & stylistic refinement',
              category: sug.category || 'grammar',
              confidence: conf,
              confidenceTier,
            };
          });

        if (filteredSuggestions.length > 0) {
          setSuggestions(filteredSuggestions);
          trackAiSuggestionGenerated({
            category: filteredSuggestions[0].category,
            confidenceTier: filteredSuggestions[0].confidenceTier,
            count: filteredSuggestions.length,
          });
          filteredSuggestions.forEach((sug) => {
            trackIssueDetected({
              category: sug.category,
              severity:
                sug.confidenceTier === 'direct_correction' ? 'high' : 'medium',
              confidenceTier: sug.confidenceTier,
            });
          });
        }

        const newCheckpoint: SocraticCheckpoint = {
          id: `chk-${Date.now()}`,
          status: data.issue_type === 'none' ? 'resolved' : 'active',
          mode: isRescueMode ? 'rescue' : data.mode || 'curious',
          severity: data.severity || 'medium',
          issue_type: data.issue_type,
          issue: data.issue,
          why_it_matters: data.why_it_matters,
          question: data.question,
          options: data.options || [],
          can_skip: data.can_skip ?? true,
          question_stage: data.question_stage || 'clarify',
          question_count: data.question_count || 1,
          max_questions: data.max_questions || 3,
          xp_awarded: data.xp_awarded || 15,
          history: [],
        };

        setActiveCheckpoint(newCheckpoint);
        setCurrentMode(newCheckpoint.mode);
        setHasUnanalyzedChanges(false);
        setActiveTab('socratic');

        if (data.issue_type === 'none') {
          awardXP(10, 'Sound Initial Premise');
          try {
            confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });
          } catch (e) {}
        }
      }
    } catch {
      // Graceful client-side fallback preserving UTF-8 integrity and confidence filtering
      const pipelineResult = runMultiStageWritingPipeline(rawText, {
        languageContext: targetLang,
      });
      const filtered: WritingSuggestion[] = pipelineResult.issues
        .filter((i) => i.confidence >= 0.70)
        .map((i) => ({
          id: i.id,
          original: i.original,
          replacement: i.replacement,
          reason: i.explanation,
          category: i.category as any,
          confidence: i.confidence,
          confidenceTier: i.confidenceTier,
        }));
      if (filtered.length > 0) {
        setSuggestions(filtered);
      }
      showToast('Engine running offline pipeline fallback.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Socratic Checkpoint Step Progression
  const handleRespondToCheckpoint = async (answer: string) => {
    if (!activeCheckpoint) return;

    // Check if the user is accepting a constructive support bridge
    if (
      activeCheckpoint.question_stage === 'constructive_support' ||
      answer.toLowerCase().includes('integrate') ||
      answer.toLowerCase().includes('integrar')
    ) {
      if (answer.toLowerCase().includes('integrate') || answer.toLowerCase().includes('integrar')) {
        const quoteMatch = activeCheckpoint.question.match(/["“](.+?)["”]/);
        const bridgeText = quoteMatch ? quoteMatch[1] : activeCheckpoint.question.replace(/^Suggested reasoning bridge:\s*/i, '');
        handleIntegrateBridge(bridgeText);
        return;
      }
    }

    setIsProcessingStep(true);
    trackCriticalThinkingInteraction({
      stage: activeCheckpoint.question_stage,
      action: 'respond',
      issueType: activeCheckpoint.issue_type,
    });
    trackMainFeatureUsed('socratic_dialogue');
    try {
      const currentHistory = [
        ...activeCheckpoint.history,
        {
          stage: activeCheckpoint.question_stage,
          question: activeCheckpoint.question || '',
          answer,
          timestamp: Date.now(),
        },
      ];

      const resp = await fetch('/api/checkpoint/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentDraft.content,
          checkpoint_id: activeCheckpoint.id,
          stage: activeCheckpoint.question_stage,
          question_count: activeCheckpoint.question_count,
          answer,
          action: 'answer',
          history: currentHistory,
          issue_type: activeCheckpoint.issue_type,
          language,
          work_mode: workMode,
          minti_mode: isMintiModeActive,
        }),
      });
      const data = await resp.json();

      // Log the Socratic action into Contribution Log for audit transparency
      addContributionLog({
        actionType: 'socratic_inquiry',
        title: `Interrogated ${activeCheckpoint.issue_type.replace('_', ' ')}`,
        description: `Author defended reasoning: "${answer.slice(0, 80)}${answer.length > 80 ? '...' : ''}"`,
        status: 'defended',
        category: 'Socratic Inquiry',
      });

      if (data.status === 'completed') {
        setActiveCheckpoint({
          ...activeCheckpoint,
          question_stage: 'constructive_support',
          question_count: 3,
          why_it_matters: data.synthesis || activeCheckpoint.why_it_matters,
          question: data.suggested_bridge
            ? `Suggested reasoning bridge: "${data.suggested_bridge}"`
            : 'You have clarified your key nuance.',
          options: [
            language === 'es' ? 'Integrar esto en mi manuscrito' : 'Integrate this into my draft',
            language === 'es' ? 'Escribiré mi propia redacción' : 'I will write my own phrasing',
          ],
          history: currentHistory,
        });
        setCurrentMode('hype');
        awardXP(25, 'Completed Socratic Scaffolding');
        try {
          confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
        } catch (e) {}
      } else if (data.status === 'success') {
        setActiveCheckpoint({
          ...activeCheckpoint,
          mode: isRescueMode ? 'rescue' : data.mode || 'curious',
          question_stage: data.question_stage,
          question_count: data.question_count,
          question: data.question,
          options: data.options || [],
          why_it_matters: data.feedback_on_answer || activeCheckpoint.why_it_matters,
          history: currentHistory,
        });
        setCurrentMode(isRescueMode ? 'rescue' : data.mode || 'curious');
        awardXP(data.xp_awarded || 15, `Clarified ${data.question_stage}`);
      }
    } catch {
      // Step progression handled gracefully
    } finally {
      setIsProcessingStep(false);
      setHelpLadderData(null);
    }
  };

  // 3. Skip Checkpoint
  const handleSkipCheckpoint = () => {
    trackCriticalThinkingInteraction({
      stage: activeCheckpoint?.question_stage || 'clarify',
      action: 'skip',
      issueType: activeCheckpoint?.issue_type || 'none',
    });
    setFrustrationSignals((prev) => ({
      ...prev,
      skip_count: prev.skip_count + 1,
    }));
    if (activeCheckpoint) {
      addContributionLog({
        actionType: 'socratic_inquiry',
        title: `Skipped ${activeCheckpoint.issue_type.replace('_', ' ')}`,
        description: 'Checkpoint deferred by author to preserve writing momentum.',
        status: 'rejected',
        category: 'Socratic Inquiry',
      });
      setActiveCheckpoint({
        ...activeCheckpoint,
        status: 'skipped',
      });
    }
    showToast('Checkpoint skipped for now');
  };

  // 4. Help Ladder Request
  const handleRequestHelpLadder = async (stage: HelpStage) => {
    if (!activeCheckpoint) return;

    trackCriticalThinkingInteraction({
      stage: `help_ladder_${stage}`,
      action: 'help_ladder',
      issueType: activeCheckpoint.issue_type,
    });

    setFrustrationSignals((prev) => ({
      ...prev,
      stuck_count: prev.stuck_count + 1,
    }));

    try {
      const resp = await fetch('/api/help-ladder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentDraft.content,
          question: activeCheckpoint.question,
          issue: activeCheckpoint.issue,
          stage,
          history: activeCheckpoint.history,
          language,
          work_mode: workMode,
          minti_mode: isMintiModeActive,
        }),
      });
      const data = await resp.json();
      setHelpLadderData(data);
    } catch {
      // Help ladder error handled gracefully
    }
  };

  // 5. Language Improvement
  const handleImprove = async () => {
    if (!currentDraft.content.trim()) return;

    trackMainFeatureUsed('language_improve');
    setIsImproving(true);
    try {
      const resp = await fetch('/api/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentDraft.content,
          language,
          work_mode: workMode,
        }),
      });
      const data = await resp.json();
      if (data.status === 'success') {
        setSuggestions(data.suggestions || []);
        setActiveTab('language');
        showToast(`Found ${data.suggestions?.length || 0} language suggestions`);
      }
    } catch {
      // Improve handled gracefully
    } finally {
      setIsImproving(false);
    }
  };

  // Apply single suggestion
  const handleApplySuggestion = (suggestion: WritingSuggestion) => {
    trackAiSuggestionAccepted(
      suggestion.category,
      (suggestion as any).confidenceTier || 'direct_correction'
    );
    trackMainFeatureUsed('apply_suggestion');

    const updated = currentDraft.content.replace(suggestion.original, suggestion.replacement);
    handleUpdateDraft({ content: updated });
    setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id));

    // Audit log entry
    addContributionLog({
      actionType: 'grammar_improvement',
      title: `${suggestion.category.toUpperCase()} Polish: "${suggestion.replacement}"`,
      description: suggestion.reason,
      status: 'accepted',
      originalText: suggestion.original,
      suggestedText: suggestion.replacement,
      category: 'Language Polish',
    });

    showToast(`Applied polish: "${suggestion.replacement}"`);
  };

  // Dismiss single suggestion
  const handleDismissSuggestion = (id: string) => {
    const sug = suggestions.find((s) => s.id === id);
    if (sug) {
      trackAiSuggestionRejected(
        sug.category,
        (sug as any).confidenceTier || 'possible_issue'
      );
      addContributionLog({
        actionType: 'grammar_improvement',
        title: `Rejected ${sug.category} suggestion`,
        description: `Author rejected replacement "${sug.replacement}" to preserve original text.`,
        status: 'rejected',
        originalText: sug.original,
        suggestedText: sug.replacement,
        category: 'Language Polish',
      });
    }
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  // 6. Author Defense Check
  const handleDefenseCheck = async () => {
    if (!currentDraft.content.trim()) return;

    trackCriticalThinkingInteraction({ action: 'defend' });
    trackMainFeatureUsed('author_defense_check');
    setIsDefenseModalOpen(true);
    setIsDefenseLoading(true);
    try {
      const resp = await fetch('/api/defense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentDraft.content,
          history: activeCheckpoint?.history || [],
          language,
          work_mode: workMode,
        }),
      });
      const data = await resp.json();
      setDefenseData(data);
    } catch {
      // Defense check handled gracefully
    } finally {
      setIsDefenseLoading(false);
    }
  };

  const handleConfirmDefense = (choice: 'agree' | 'mostly' | 'disagree', clarification?: string) => {
    trackCriticalThinkingInteraction({ action: 'defend' });
    trackThesisDefenseConfirmed({ choice, stage: 'author_defense' });
    addContributionLog({
      actionType: 'thesis_defense',
      title: `Thesis Defense Check (${choice.toUpperCase()})`,
      description: clarification
        ? `Defended core thesis with clarification: "${clarification}"`
        : 'Author affirmed central thesis structure and counter-arguments.',
      status: 'defended',
      category: 'Author Defense',
    });

    if (choice === 'agree') {
      awardXP(20, 'Defended Core Argument Thesis');
      setCurrentMode('hype');
      try {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}
    } else {
      awardXP(15, 'Clarified Argument Defense Nuance');
      if (clarification) {
        showToast('Clarification recorded in your Thinking Certificate');
      }
    }
  };

  // Profile modal actions
  const handleToggleThinkingProfile = () => {
    setProfile((prev) => ({
      ...prev,
      thinking_profile_enabled: !prev.thinking_profile_enabled,
    }));
  };

  const handleResetHistory = () => {
    setProfile(DEFAULT_PROFILE);
    setContributionLogs([]);
    setFrustrationSignals({
      skip_count: 0,
      stuck_count: 0,
      direct_answer_requests: 0,
      checkpoint_abandonments: 0,
      rapid_edit_events: 0,
    });
    showToast('Thinking history reset');
  };

  // Assessment task startup handler
  const handleStartAssessmentTask = ({
    initialText,
    taskMetadata,
  }: {
    initialText: string;
    taskMetadata: TaskMetadata;
  }) => {
    const newDraftId = `draft-eval-${Date.now()}`;
    const newDraft: Draft = {
      id: newDraftId,
      title: taskMetadata.title || (language === 'es' ? 'Tarea de Evaluación Socrática' : 'Socratic Assessment Task'),
      content: initialText,
      wordCount: initialText.trim().split(/\s+/).filter(Boolean).length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDrafts((prev) => [newDraft, ...prev]);
    setCurrentDraftId(newDraftId);
    setPreviousDraftContent('');
    setIsAssessmentModeActive(true);
    setAssessmentTaskMetadata(taskMetadata);
    setIsAssessmentModeModalOpen(false);
    setCurrentView('workspace');
    showToast(language === 'es' ? 'Modo de Evaluación Socrática Activado' : 'Socratic Assessment Mode Activated', 15);
  };

  // Comprehensive Formative Reasoning Evaluation handler
  const handleEvaluateReasoning = async () => {
    if (!currentDraft.content.trim()) return;
    setIsEvaluatingReasoning(true);

    const latestStudentAnswer = activeCheckpoint?.history?.length
      ? activeCheckpoint.history[activeCheckpoint.history.length - 1]?.answer || ''
      : '';

    try {
      const response = await fetch('/api/assessment/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentText: currentDraft.content,
          earlierDraft: previousDraftContent || '',
          socraticPrompt: activeCheckpoint?.question || '',
          studentResponse: latestStudentAnswer,
          metadata: {
            title: currentDraft.title,
            learningLevel: assessmentTaskMetadata?.learningLevel || 'undergraduate',
            skillPracticed: assessmentTaskMetadata?.targetSkill || 'Critical Thesis Defense',
            difficulty: assessmentTaskMetadata?.difficulty || 'intermediate',
            isAssessmentMode: isAssessmentModeActive,
          },
          language,
        }),
      });

      let record: ReasoningAssessmentRecord;
      if (response.ok) {
        const json = await response.json();
        record = json.record;
      } else {
        // Fallback to client-side assessment engine
        record = evaluateReasoningProcess({
          draftText: currentDraft.content,
          earlierText: previousDraftContent || '',
          socraticHistory: activeCheckpoint?.history || [],
          issueType: activeCheckpoint?.issue_type || 'premise_clarity',
          taskMetadata: assessmentTaskMetadata || undefined,
          language,
        });
      }

      setCurrentAssessmentRecord(record);
      setAssessmentRecords((prev) => {
        const next = [record, ...prev];
        localStorage.setItem('minti_reasoning_assessments', JSON.stringify(next));
        return next;
      });
      setIsAssessmentModalOpen(true);
      awardXP(25, 'Completed Formative Reasoning Assessment');
      setPreviousDraftContent(currentDraft.content);
    } catch (err) {
      console.error('Failed evaluating reasoning process:', err);
      // Client-side fallback
      const record = evaluateReasoningProcess({
        draftText: currentDraft.content,
        earlierText: previousDraftContent || '',
        socraticHistory: activeCheckpoint?.history || [],
        issueType: activeCheckpoint?.issue_type || 'premise_clarity',
        taskMetadata: assessmentTaskMetadata || undefined,
        language,
      });
      setCurrentAssessmentRecord(record);
      setAssessmentRecords((prev) => [record, ...prev]);
      setIsAssessmentModalOpen(true);
    } finally {
      setIsEvaluatingReasoning(false);
    }
  };

  // Metacognitive feedback on evaluation
  const handleAssessmentFeedback = async (
    assessmentId: string,
    agreement: 'agree' | 'partly' | 'disagree',
    feedbackNote?: string
  ) => {
    try {
      await fetch('/api/assessment/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentId, agreement, feedbackNote }),
      });
      showToast(language === 'es' ? 'Reflexión metacognitiva guardada' : 'Metacognitive reflection saved', 10);
    } catch (err) {
      console.error('Feedback recording failed:', err);
    }
  };

  // If user is on the Landing Page view
  if (currentView === 'landing') {
    return (
      <>
        <LandingPage
          onStartWriting={() => {
            trackWritingEditorOpened('landing_cta');
            setCurrentView('workspace');
          }}
          onOpenGoogleAuth={() => setIsGoogleAuthModalOpen(true)}
          onContinueAsGuest={() => {
            handleContinueAsGuest();
            trackWritingEditorOpened('guest_cta');
            setCurrentView('workspace');
          }}
          onOpenFeedback={() => setIsFeedbackModalOpen(true)}
          onSignOutToGuest={handleSignOutToGuest}
          onTriggerOceanicDive={() => setIsOceanicEasterEggOpen(true)}
          onSubmitQuickFeedback={handleQuickFeedback}
          isLoggedIn={profile.email !== 'guest@thinkingcopilot.app'}
          userName={profile.displayName}
        />

        <GoogleAuthModal
          isOpen={isGoogleAuthModalOpen}
          onClose={() => setIsGoogleAuthModalOpen(false)}
          currentProfile={profile}
          onSignInWithGoogle={(acc) => {
            handleGoogleSignIn(acc);
            trackWritingEditorOpened('google_auth');
            setCurrentView('workspace');
          }}
          onContinueAsGuest={() => {
            handleContinueAsGuest();
            trackWritingEditorOpened('guest_auth_modal');
            setCurrentView('workspace');
          }}
        />

        <FeedbackModal
          isOpen={isFeedbackModalOpen}
          onClose={() => setIsFeedbackModalOpen(false)}
          currentDraft={currentDraft}
          userEmail={profile.email}
          onFeedbackSubmitted={handleFeedbackSubmitted}
          onOpenProfileReports={() => {
            setIsFeedbackModalOpen(false);
            setIsProfileModalOpen(true);
          }}
          language={language}
        />

        {/* Oceanic Easter Egg with jumping dolphin */}
        <OceanicEasterEgg
          isOpen={isOceanicEasterEggOpen}
          onClose={() => setIsOceanicEasterEggOpen(false)}
        />
      </>
    );
  }

  // Workspace View (Bento Grid Architecture in Scholarly Vintage Tone)
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-serif-body select-text selection:bg-[#CBD5E1]">
      {/* Header Bar */}
      <Header
        currentMode={currentMode}
        profile={profile}
        drafts={drafts}
        currentDraftId={currentDraftId}
        onSelectDraft={setCurrentDraftId}
        onCreateDraft={handleCreateDraft}
        onDeleteDraft={handleDeleteDraft}
        onOpenFeedback={() => setIsFeedbackModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenImport={() => setIsImportModalOpen(true)}
        onOpenGoogleAuth={() => setIsGoogleAuthModalOpen(true)}
        onOpenTour={() => setIsTourModalOpen(true)}
        onOpenAppHealth={() => setIsAppHealthModalOpen(true)}
        onNavigateHome={() => setCurrentView('landing')}
        isAnalyzing={isAnalyzing}
        language={language}
        onToggleLanguage={setLanguage}
        workMode={workMode}
        onToggleWorkMode={setWorkMode}
        isMintiModeActive={isMintiModeActive}
        onToggleMintiMode={() => setIsMintiModeActive((prev) => !prev)}
        onTriggerOceanicDive={() => setIsOceanicEasterEggOpen(true)}
        onOpenProductHunt={() => setIsProductHuntModalOpen(true)}
        onOpenEducatorInsights={() => setIsEducatorModalOpen(true)}
        onOpenAssessmentMode={() => setIsAssessmentModeModalOpen(true)}
      />

      {/* Main Bento Grid Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        {/* Workspace Product Hunt Launch Banner */}
        {showProductHuntBanner && (
          <div
            id="workspace-product-hunt-banner"
            className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-2xl p-3.5 sm:p-4 shadow-vintage-xs flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#FF6154] text-[#FFFFFF] text-scale-xs font-mono font-bold flex items-center justify-center shadow-vintage-2xs">
                P
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-scale-xs font-serif-display font-bold text-[#0F172A]">
                    MINTI is officially launching on Product Hunt!
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FF6154]/10 text-[#FF6154] text-scale-3xs font-mono font-bold">
                    🚀 Launch
                  </span>
                </div>
                <p className="text-scale-3xs text-[#64748B] font-serif-body mt-0.5">
                  Check out the community launch, share your thoughts, and help support Socratic inquiry.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsProductHuntModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#FF6154] hover:bg-[#E04D40] text-[#FFFFFF] text-scale-xs font-semibold transition-colors cursor-pointer shadow-vintage-2xs flex items-center gap-1.5"
              >
                <span>View Launch Embed</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setShowProductHuntBanner(false);
                  localStorage.setItem('minti_ph_banner_dismissed', 'true');
                }}
                className="p-1 text-[#94A3B8] hover:text-[#0F172A] rounded-md transition-colors cursor-pointer"
                title="Dismiss launch banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Primary Bento Row: Writing Workspace & Socratic Copilot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-[580px]">
          {/* Bento Card 1: Writing Workspace (7 cols) */}
          <section className="lg:col-span-7 flex flex-col h-full min-h-[520px]">
            <ErrorBoundary fallbackTitle="Manuscript Editor Recovery">
              <WritingWorkspace
                draft={currentDraft}
                onUpdateDraft={handleUpdateDraft}
                onAnalyze={handleAnalyze}
                onImprove={handleImprove}
                onDefenseCheck={handleDefenseCheck}
                onExport={() => setIsExportModalOpen(true)}
                onOpenImport={() => setIsImportModalOpen(true)}
                onCreateNewDraft={handleCreateDraft}
                onOpenTour={() => setIsTourModalOpen(true)}
                onOpenAssessmentMode={() => setIsAssessmentModeModalOpen(true)}
                onEvaluateReasoning={handleEvaluateReasoning}
                isEvaluatingReasoning={isEvaluatingReasoning}
                isAssessmentMode={isAssessmentModeActive}
                assessmentTaskMetadata={assessmentTaskMetadata}
                isAnalyzing={isAnalyzing}
                isImproving={isImproving}
                hasUnanalyzedChanges={hasUnanalyzedChanges}
                language={language}
                workMode={workMode}
              />
            </ErrorBoundary>
          </section>

          {/* Bento Card 2: Socratic Copilot Panel & Minti (5 cols) */}
          <aside className="lg:col-span-5 flex flex-col h-full min-h-[520px]">
            <ErrorBoundary fallbackTitle="Socratic Copilot Panel Recovery">
              <CopilotPanel
                currentMode={currentMode}
                activeCheckpoint={activeCheckpoint}
                suggestions={suggestions}
                contributionLogs={currentDraftLogs}
                onRespondToCheckpoint={handleRespondToCheckpoint}
                onSkipCheckpoint={handleSkipCheckpoint}
                onRequestHelpLadder={handleRequestHelpLadder}
                helpLadderData={helpLadderData}
                onApplySuggestion={handleApplySuggestion}
                onDismissSuggestion={handleDismissSuggestion}
                isAnalyzing={isAnalyzing}
                isProcessingStep={isProcessingStep}
                onTriggerAnalyze={handleAnalyze}
                isRescueMode={isRescueMode}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                language={language}
                workMode={workMode}
                onToggleWorkMode={setWorkMode}
                onIntegrateBridge={handleIntegrateBridge}
              />
            </ErrorBoundary>
          </aside>
        </div>

        {/* Secondary Bento Row: Analytics, Daily Maxim & Academic Transparency */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Bento Card 3: Dialectic Rigor Score */}
          <div
            id="bento-card-score"
            className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[#0F172A] text-scale-3xs font-mono font-semibold uppercase tracking-wider">
                  {language === 'es' ? 'Rigor Dialéctico' : 'Dialectic Rigor'}
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <h3 className="text-scale-2xl font-serif-display font-bold tracking-tight text-[#0F172A]">
                    {Math.min(99, 65 + Math.floor(profile.xp / 10))}%
                  </h3>
                  <span className="text-scale-3xs bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1] px-1.5 py-0.5 rounded font-mono font-semibold">
                    {language === 'es' ? '+8% este periodo' : '+8% this term'}
                  </span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] shadow-vintage-xs">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-scale-3xs text-[#64748B] font-mono mb-1.5">
                <span>{language === 'es' ? 'Puntaje de Pensamiento Crítico' : 'Critical Thinking Benchmark'}</span>
                <span className="text-[#0F172A] font-semibold">Top 5% Cohort</span>
              </div>
              <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0F172A] rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, 65 + Math.floor(profile.xp / 10))}%` }}
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
              <button
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center gap-1.5 text-scale-xs font-serif-display font-semibold text-[#0F172A] hover:text-[#334155] cursor-pointer"
              >
                <span>{language === 'es' ? 'Trayectoria & Matriz de Razonamiento' : 'Reasoning Trajectory & Matrix'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B]" />
              </button>
              {assessmentRecords.length > 0 && (
                <button
                  onClick={() => {
                    setCurrentAssessmentRecord(assessmentRecords[0]);
                    setIsAssessmentModalOpen(true);
                  }}
                  className="px-2 py-0.5 rounded bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] text-scale-3xs font-mono font-semibold hover:bg-[#E0F2FE] cursor-pointer"
                >
                  {language === 'es' ? 'Último Informe' : 'Latest Report'}
                </button>
              )}
            </div>
          </div>

          {/* Bento Card 4: Socratic Maxim & Four Principles */}
          <div
            id="bento-card-spark"
            className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#0F172A] text-scale-3xs font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#0F172A]" />
                  {language === 'es' ? 'Máxima Socrática' : "Minti's Socratic Maxim"}
                </span>
                <span className="text-scale-3xs font-mono font-semibold px-2 py-0.5 rounded bg-[#0F172A] text-[#FFFFFF]">
                  {workMode === 'research' ? 'Research Trust' : 'Student Logic'}
                </span>
              </div>

              <p className="mt-3 text-scale-xs text-[#0F172A] font-serif-body leading-relaxed italic">
                {language === 'es'
                  ? '«Los argumentos científicos sólidos no descartan la contraevidencia: la anticipan, desmantelan supuestos implícitos y delimitan sus condiciones de frontera.»'
                  : '“Strong arguments do not dismiss counter-evidence — they anticipate it, dismantle implicit assumptions, and establish boundary conditions.”'}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-scale-xs">
              <span className="text-[#64748B] text-scale-3xs font-mono">Principle #1: Human Authorship</span>
              <button
                onClick={handleDefenseCheck}
                className="text-[#0F172A] font-serif-display font-semibold hover:text-[#334155] flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'es' ? 'Auditar Premisa' : 'Audit Premise'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B]" />
              </button>
            </div>
          </div>

          {/* Bento Card 5: AI Contribution & Journal Transparency */}
          <div
            id="bento-card-feedback"
            className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 shadow-vintage-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#0F172A] text-scale-3xs font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-[#0F172A]" />
                  {language === 'es' ? 'Divulgación Académica' : 'Academic Disclosure'}
                </span>
                <span className="text-scale-3xs font-mono font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1]">
                  {currentDraftLogs.length} Events
                </span>
              </div>

              <h4 className="mt-2.5 text-scale-xs font-serif-display font-bold text-[#0F172A]">
                {language === 'es' ? 'Registro de Contribución IA' : 'AI Contribution Transparency'}
              </h4>
              <p className="mt-1 text-scale-xs text-[#475569] leading-relaxed font-serif-body">
                {language === 'es'
                  ? 'Historial de intervenciones y rechazos listo para declaraciones de autoría en revistas científicas.'
                  : 'Chronological history of AI interventions ready for academic integrity journal declarations.'}
              </p>
            </div>

            <button
              id="bento-open-profile-btn"
              onClick={() => setIsProfileModalOpen(true)}
              className="mt-4 w-full py-2 px-3 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-scale-xs font-serif-display font-semibold text-[#0F172A] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-vintage-xs"
            >
              <span>{language === 'es' ? 'Ver Registro de Contribución' : 'View Contribution Log'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#0F172A]" />
            </button>
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            id="toast-notification"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#0F172A] text-[#FFFFFF] border border-[#334155] shadow-vintage-lg flex items-center gap-2.5 text-scale-xs font-serif-display font-semibold"
          >
            {toastMessage.xp ? (
              <Sparkles className="w-4 h-4 text-[#38BDF8] animate-bounce" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />
            )}
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportDocument}
        language={language}
      />

      <GoogleAuthModal
        isOpen={isGoogleAuthModalOpen}
        onClose={() => setIsGoogleAuthModalOpen(false)}
        currentProfile={profile}
        onSignInWithGoogle={handleGoogleSignIn}
        onContinueAsGuest={handleContinueAsGuest}
        language={language}
      />

      <DefenseModal
        isOpen={isDefenseModalOpen}
        onClose={() => setIsDefenseModalOpen(false)}
        defenseData={defenseData}
        isLoading={isDefenseLoading}
        onConfirmDefense={handleConfirmDefense}
        onProceedToExport={() => {
          setIsDefenseModalOpen(false);
          setIsExportModalOpen(true);
        }}
        language={language}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        draft={currentDraft}
        defenseData={defenseData}
        checkpoint={activeCheckpoint}
        xpEarned={profile.xp}
        contributionLogs={currentDraftLogs}
        language={language}
        workMode={workMode}
        userEmail={profile.email}
      />

      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        currentDraft={currentDraft}
        userEmail={profile.email}
        onFeedbackSubmitted={handleFeedbackSubmitted}
        onOpenProfileReports={() => {
          setIsFeedbackModalOpen(false);
          setIsProfileModalOpen(true);
        }}
        language={language}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={profile}
        feedbackHistory={feedbackHistory}
        contributionLogs={contributionLogs}
        assessments={assessmentRecords}
        onToggleThinkingProfile={handleToggleThinkingProfile}
        onResetHistory={handleResetHistory}
        onDeleteFeedbackItem={handleDeleteFeedbackItem}
        onClearFeedbackHistory={handleClearFeedbackHistory}
        onOpenGoogleAuth={() => setIsGoogleAuthModalOpen(true)}
        onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
        onOpenAppHealth={() => setIsAppHealthModalOpen(true)}
        language={language}
        onToggleLanguage={setLanguage}
      />

      <AppHealthModal
        isOpen={isAppHealthModalOpen}
        onClose={() => setIsAppHealthModalOpen(false)}
        profile={profile}
        language={language}
      />

      {/* Socratic Formative Assessment Modals */}
      <AssessmentModeModal
        isOpen={isAssessmentModeModalOpen}
        onClose={() => setIsAssessmentModeModalOpen(false)}
        onStartAssessmentTask={handleStartAssessmentTask}
        language={language}
      />

      <ReasoningAssessmentModal
        isOpen={isAssessmentModalOpen}
        onClose={() => setIsAssessmentModalOpen(false)}
        assessment={currentAssessmentRecord}
        onProvideFeedback={handleAssessmentFeedback}
        language={language}
      />

      <EducatorInsightsModal
        isOpen={isEducatorModalOpen}
        onClose={() => setIsEducatorModalOpen(false)}
        language={language}
      />

      {milestoneCelebration && (
        <MilestoneCelebrationModal
          isOpen={milestoneCelebration.isOpen}
          onClose={() => setMilestoneCelebration(null)}
          level={milestoneCelebration.level}
          xp={milestoneCelebration.xp}
          streak={milestoneCelebration.streak}
          milestoneTitle={milestoneCelebration.milestoneTitle}
          milestoneDescription={milestoneCelebration.milestoneDescription}
          badgeIcon={milestoneCelebration.badgeIcon}
          language={language}
        />
      )}

      {/* Product Onboarding Tour Modal */}
      <ProductTourModal
        isOpen={isTourModalOpen}
        onClose={() => {
          setIsTourModalOpen(false);
          localStorage.setItem('tc_tour_completed', 'true');
        }}
        language={language}
        workMode={workMode}
      />

      {/* Oceanic Easter Egg */}
      <OceanicEasterEgg
        isOpen={isOceanicEasterEggOpen}
        onClose={() => setIsOceanicEasterEggOpen(false)}
      />

      {/* Product Hunt Launch Modal */}
      <ProductHuntModal
        isOpen={isProductHuntModalOpen}
        onClose={() => setIsProductHuntModalOpen(false)}
      />
    </div>
  );
}
