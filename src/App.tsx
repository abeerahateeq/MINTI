import React, { useState, useEffect, useCallback } from 'react';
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
import { LandingPage } from './components/LandingPage';
import { syncUserToFirestore } from './lib/firebase';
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
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { translations } from './lib/translations';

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

const INITIAL_CONTRIBUTION_LOGS: AIContributionLogItem[] = [
  {
    id: 'log-1',
    date: 'Today, 10:30 AM',
    actionType: 'argument_challenge',
    title: 'Causal link vs. Overdependence qualification',
    description: 'Distinguished direct cognitive harm from passive over-reliance in research workflows.',
    status: 'defended',
    category: 'Argument Challenge',
  },
  {
    id: 'log-2',
    date: 'Yesterday, 3:15 PM',
    actionType: 'grammar_improvement',
    title: 'Academic qualification and tone refinement',
    description: 'Adjusted sweeping absolute assertions ("proves") to measured academic qualification.',
    status: 'accepted',
    originalText: 'This proves AI should not be used in education.',
    suggestedText: 'This suggests that AI adoption requires structured critical-thinking boundaries.',
    category: 'Language Polish',
  },
];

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
  const [milestoneCelebration, setMilestoneCelebration] = useState<{
    isOpen: boolean;
    level: string;
    xp: number;
    streak: number;
    milestoneTitle: string;
    milestoneDescription: string;
    badgeIcon?: 'award' | 'brain' | 'shield' | 'flame';
  } | null>(null);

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

  // Contribution Log Helper
  const addContributionLog = (item: Omit<AIContributionLogItem, 'id' | 'date'>) => {
    const newLog: AIContributionLogItem = {
      ...item,
      id: `log-${Date.now()}`,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setContributionLogs((prev) => [newLog, ...prev]);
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
    setFeedbackHistory((prev) => [item, ...prev]);
    awardXP(10, 'Shared Socratic Feedback');
    showToast('Feedback submitted & tracked in profile!', 10);
  };

  const handleQuickFeedback = (feedback: Omit<FeedbackItem, 'id' | 'createdAt'>) => {
    const newFeedback: FeedbackItem = {
      ...feedback,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
      userEmail: profile.email,
      status: 'submitted',
    };
    setFeedbackHistory((prev) => [newFeedback, ...prev]);
    awardXP(15, 'Contributed Scholar Feedback');
    showToast('Feedback recorded! +15 Thinking XP', 15);
  };

  const handleDeleteFeedbackItem = (id: string) => {
    setFeedbackHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Report removed from profile history');
  };

  const handleClearFeedbackHistory = () => {
    setFeedbackHistory([]);
    showToast('Feedback history cleared');
  };

  // 1. Trigger Think Check / Interrogate Premise
  const handleAnalyze = async () => {
    if (!currentDraft.content.trim()) return;

    setIsAnalyzing(true);
    setHelpLadderData(null);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentDraft.content,
          context: currentDraft.title,
          frustration_signals: frustrationSignals,
          language,
          work_mode: workMode,
          minti_mode: isMintiModeActive,
        }),
      });
      const data = await resp.json();

      if (data.status === 'success') {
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
    } catch (err) {
      console.error('Analyze failed:', err);
      showToast('Engine took too long. Retrying...');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Socratic Checkpoint Step Progression
  const handleRespondToCheckpoint = async (answer: string) => {
    if (!activeCheckpoint) return;

    setIsProcessingStep(true);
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
    } catch (err) {
      console.error('Checkpoint progression failed:', err);
    } finally {
      setIsProcessingStep(false);
      setHelpLadderData(null);
    }
  };

  // 3. Skip Checkpoint
  const handleSkipCheckpoint = () => {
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
    } catch (err) {
      console.error('Help ladder request failed:', err);
    }
  };

  // 5. Language Improvement
  const handleImprove = async () => {
    if (!currentDraft.content.trim()) return;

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
    } catch (err) {
      console.error('Improve failed:', err);
    } finally {
      setIsImproving(false);
    }
  };

  // Apply single suggestion
  const handleApplySuggestion = (suggestion: WritingSuggestion) => {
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
    } catch (err) {
      console.error('Defense check failed:', err);
    } finally {
      setIsDefenseLoading(false);
    }
  };

  const handleConfirmDefense = (choice: 'agree' | 'mostly' | 'disagree', clarification?: string) => {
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

  // If user is on the Landing Page view
  if (currentView === 'landing') {
    return (
      <>
        <LandingPage
          onStartWriting={() => setCurrentView('workspace')}
          onOpenGoogleAuth={() => setIsGoogleAuthModalOpen(true)}
          onContinueAsGuest={() => {
            handleContinueAsGuest();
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
            setCurrentView('workspace');
          }}
          onContinueAsGuest={() => {
            handleContinueAsGuest();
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
        onNavigateHome={() => setCurrentView('landing')}
        isAnalyzing={isAnalyzing}
        language={language}
        onToggleLanguage={setLanguage}
        workMode={workMode}
        onToggleWorkMode={setWorkMode}
        isMintiModeActive={isMintiModeActive}
        onToggleMintiMode={() => setIsMintiModeActive((prev) => !prev)}
        onTriggerOceanicDive={() => setIsOceanicEasterEggOpen(true)}
      />

      {/* Main Bento Grid Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        {/* Primary Bento Row: Writing Workspace & Socratic Copilot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-[580px]">
          {/* Bento Card 1: Writing Workspace (7 cols) */}
          <section className="lg:col-span-7 flex flex-col h-full min-h-[520px]">
            <WritingWorkspace
              draft={currentDraft}
              onUpdateDraft={handleUpdateDraft}
              onAnalyze={handleAnalyze}
              onImprove={handleImprove}
              onDefenseCheck={handleDefenseCheck}
              onExport={() => setIsExportModalOpen(true)}
              onOpenImport={() => setIsImportModalOpen(true)}
              isAnalyzing={isAnalyzing}
              isImproving={isImproving}
              hasUnanalyzedChanges={hasUnanalyzedChanges}
              language={language}
              workMode={workMode}
            />
          </section>

          {/* Bento Card 2: Socratic Copilot Panel & Minti (5 cols) */}
          <aside className="lg:col-span-5 flex flex-col h-full min-h-[520px]">
            <CopilotPanel
              currentMode={currentMode}
              activeCheckpoint={activeCheckpoint}
              suggestions={suggestions}
              contributionLogs={contributionLogs}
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
            />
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

            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="mt-4 flex items-center justify-between text-scale-xs font-serif-display font-semibold text-[#0F172A] hover:text-[#334155] pt-3 border-t border-[#E2E8F0] cursor-pointer"
            >
              <span>{language === 'es' ? 'Ver Auditoría de Pensamiento' : 'View Thinking Audit History'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B]" />
            </button>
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
                  {contributionLogs.length} Events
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
        contributionLogs={contributionLogs}
        language={language}
        workMode={workMode}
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
        onToggleThinkingProfile={handleToggleThinkingProfile}
        onResetHistory={handleResetHistory}
        onDeleteFeedbackItem={handleDeleteFeedbackItem}
        onClearFeedbackHistory={handleClearFeedbackHistory}
        onOpenGoogleAuth={() => setIsGoogleAuthModalOpen(true)}
        onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
        language={language}
        onToggleLanguage={setLanguage}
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

      {/* Oceanic Easter Egg */}
      <OceanicEasterEgg
        isOpen={isOceanicEasterEggOpen}
        onClose={() => setIsOceanicEasterEggOpen(false)}
      />
    </div>
  );
}
