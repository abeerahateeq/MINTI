export type PersonaMode = 'curious' | 'detective' | 'hype' | 'rescue';

export type LanguageMode = 'en' | 'es';

export type WorkMode = 'research' | 'student';

export type IssueType =
  | 'none'
  | 'ambiguity'
  | 'contradiction'
  | 'unsupported_claim'
  | 'missing_connection'
  | 'weak_thesis'
  | 'argument_shift';

export type Severity = 'low' | 'medium' | 'high';

export type QuestionStage = 'clarify' | 'connect' | 'challenge' | 'constructive_support' | 'none';

export type HelpStage = 1 | 2 | 3 | 4;

export interface GroundingSource {
  title: string;
  uri: string;
  snippet?: string;
  sourceDomain?: string;
}

export type GroundingStatus =
  | 'empirically_supported'
  | 'contested_in_literature'
  | 'unsupported_in_literature'
  | 'consensus_established';

export interface SocraticCheckpoint {
  id: string;
  status: 'active' | 'resolved' | 'skipped';
  mode: PersonaMode;
  severity: Severity;
  issue_type: IssueType;
  issue: string;
  why_it_matters: string;
  question: string | null;
  options: string[];
  can_skip: boolean;
  question_stage: QuestionStage;
  question_count: number;
  max_questions: number;
  xp_awarded: number;
  hint?: string | null;
  guided_options?: string[];
  explanation?: string | null;
  collaborative_draft?: string | null;
  grounding_verified?: boolean;
  grounding_status?: GroundingStatus;
  grounding_sources?: GroundingSource[];
  literature_context?: string;
  history: Array<{
    stage: QuestionStage;
    question: string;
    answer: string;
    timestamp: number;
    aiFeedback?: string;
  }>;
}

export interface WritingSuggestion {
  id: string;
  original: string;
  replacement: string;
  category: 'grammar' | 'spelling' | 'vocabulary' | 'clarity' | 'tone';
  reason: string;
  applied?: boolean;
}

export interface DefenseSummary {
  main_thesis: string;
  supporting_points: string[];
  main_conclusion: string;
  possible_weakness: string;
  confidence: number;
  student_status?: 'agree' | 'mostly' | 'disagree' | 'pending';
  student_clarification?: string;
}

export interface AIContributionLogItem {
  id: string;
  date: string;
  timestamp?: number;
  actionType:
    | 'grammar_improvement'
    | 'argument_challenge'
    | 'clarity_suggestion'
    | 'counterpoint_test'
    | 'vocabulary_polish'
    | 'socratic_inquiry'
    | 'thesis_defense';
  title: string;
  description: string;
  originalText?: string;
  suggestedText?: string;
  status: 'accepted' | 'rejected' | 'defended' | 'modified';
  stage?: string;
  category?: string;
}

export interface ResearchGuardrail {
  code: string;
  title: string;
  principle: string;
  description: string;
  verified: boolean;
}

export interface RigorDataPoint {
  id: string;
  date: string;
  timestamp: number;
  rigorScore: number; // 0 - 100
  dialecticDepth: number; // 0 - 100
  claimClarity: number; // 0 - 100
  counterpointResilience: number; // 0 - 100
  sessionTitle: string;
  checkpointsCompleted: number;
  workMode: WorkMode;
}

export interface Draft {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  abstract?: string;
  keywords?: string[];
  affiliation?: string;
  createdAt: string;
  updatedAt: string;
  lastAnalysis?: {
    issueType: IssueType;
    mode: PersonaMode;
    timestamp: string;
  };
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  isGuest?: boolean;
  avatarUrl?: string;
  xp: number;
  level: string;
  streak: number;
  thinking_profile_enabled: boolean;
  xpHistory: Array<{
    id: string;
    action: string;
    amount: number;
    timestamp: string;
  }>;
  rigorTrajectory?: RigorDataPoint[];
}

export interface FrustrationSignals {
  skip_count: number;
  stuck_count: number;
  direct_answer_requests: number;
  checkpoint_abandonments: number;
  rapid_edit_events: number;
}

export interface FeedbackItem {
  id: string;
  rating: number;
  type: 'curriculum' | 'bug' | 'feature' | 'persona';
  message: string;
  userEmail?: string;
  draftTitle?: string;
  createdAt: string;
  status?: 'submitted' | 'reviewed' | 'resolved';
  responseNotes?: string;
}
