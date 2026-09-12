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
  | 'argument_shift'
  | 'garbled_input';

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

export type WritingSuggestionCategory =
  | 'grammar'
  | 'spelling'
  | 'punctuation'
  | 'agreement'
  | 'redundancy'
  | 'clarity'
  | 'word_choice'
  | 'sentence_structure'
  | 'style'
  | 'vocabulary'
  | 'tone'
  | 'code_switching';

export type ConfidenceTier = 'direct_correction' | 'possible_issue';

export interface WritingSuggestion {
  id: string;
  original: string;
  replacement: string;
  suggestion?: string;
  category: WritingSuggestionCategory;
  reason: string;
  explanation?: string;
  confidence?: number;
  confidenceTier?: ConfidenceTier;
  confidence_tier?: ConfidenceTier;
  presentation_label?: string;
  severity?: 'low' | 'medium' | 'high';
  start?: number;
  end?: number;
  applied?: boolean;
}

export interface PrecisionRecallMetrics {
  totalDetected: number;
  acceptedCount: number; // True Positives (TP)
  rejectedCount: number; // False Positives (FP)
  defendedCount: number; // Active Socratic Defenses
  pendingCount: number;
  precision: number; // TP / (TP + FP) in range 0-100%
  acceptanceRate: number; // TP / total
  rejectionRate: number; // FP / total
  directCorrectionsCount: number; // confidence >= 0.90
  possibleIssuesCount: number; // confidence 0.70 - 0.89
  categoryBreakdown: Record<
    string,
    { detected: number; accepted: number; rejected: number; precision: number }
  >;
}

export interface TopicDetectionResult {
  detected_language: 'en' | 'es';
  topic: string;
  topic_confidence: number;
  main_idea: string;
  writing_type: string;
  needs_clarification: boolean;
  clarification_question: string | null;
}

export interface DefenseSummary {
  main_thesis: string;
  supporting_points: string[];
  main_conclusion: string;
  possible_weakness: string;
  confidence: number;
  socratic_defense_questions?: string[];
  dialectic_stage?: string;
  student_status?: 'agree' | 'mostly' | 'disagree' | 'pending';
  student_clarification?: string;
}

export interface AIContributionLogItem {
  id: string;
  draftId?: string;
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
  assessments?: ReasoningAssessmentRecord[];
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
  status?: 'new' | 'submitted' | 'reviewed' | 'resolved';
  responseNotes?: string;
}

// =============================================================================
// REASONING ASSESSMENT & FORMATIVE GROWTH PLATFORM TYPES
// =============================================================================

export type ReasoningDimensionLevel = 'emerging' | 'developing' | 'proficient' | 'strong';

export type ReasoningDimensionKey =
  | 'claimClarity'
  | 'evidenceUse'
  | 'logicalConnection'
  | 'assumptionAwareness'
  | 'counterargumentConsideration'
  | 'problemDecomposition'
  | 'reflectionMetacognition'
  | 'revisionQuality';

export interface ReasoningDimensionAssessment {
  key: ReasoningDimensionKey;
  label: string;
  level: ReasoningDimensionLevel;
  reason: string; // Observable evidence from the interaction
  whyDetected: string; // Why MINTI detected this
  suggestedNextStep?: string; // Targeted next step
}

export interface DialecticRigorBreakdown {
  premiseCoherence: number; // 0 - 100
  evidenceBacking: number; // 0 - 100
  counterargumentHandling: number; // 0 - 100
  logicalConsistency: number; // 0 - 100
  revisionQuality: number; // 0 - 100
}

export interface ReasoningAssessmentRecord {
  id: string;
  sessionId: string;
  timestamp: number;
  date: string;
  draftId?: string;
  draftTitle?: string;
  topic?: string;
  learningLevel?: 'introductory' | 'undergraduate' | 'advanced';
  skillPracticed?: string;
  difficulty?: 'introductory' | 'intermediate' | 'advanced';
  isAssessmentMode?: boolean;

  // 8 Observable Reasoning Dimensions
  dimensions: Record<ReasoningDimensionKey, ReasoningDimensionAssessment>;

  // Formative feedback
  detectedStrengths: string[];
  detectedAreasForGrowth: string[];

  // 1-2 Concrete Targeted Next Steps
  nextSteps: string[];

  // Evidence of Growth grounded in the learner's actual text
  earlierReasoning: string;
  socraticChallenge: string;
  revisedReasoning: string;
  observedChange: string;

  // Dialectic Rigor Score for this current piece of reasoning (NOT permanent intelligence!)
  rigorScore: number;
  rigorBreakdown: DialecticRigorBreakdown;

  // Metacognitive validation & AI assessment uncertainty
  learnerAgreement?: 'agree' | 'partly' | 'disagree';
  learnerFeedbackNote?: string;
}

export interface AssessmentTopicTemplate {
  id: string;
  title: string;
  category: string;
  prompt: string;
  initialPremise: string;
  targetSkill: string;
  difficulty: 'introductory' | 'intermediate' | 'advanced';
  learningLevel: 'introductory' | 'undergraduate' | 'advanced';
}

export interface ClassReasoningOverview {
  totalLearners: number;
  totalAssessments: number;
  timestamp: string;
  dimensionDistributions: Record<
    ReasoningDimensionKey,
    {
      label: string;
      counts: Record<ReasoningDimensionLevel, number>;
      predominantLevel: ReasoningDimensionLevel;
      summaryStatement: string; // e.g., "14 of 25 learners are currently developing in evidence use."
    }
  >;
  suggestedInstructionalFocus: string; // e.g., "Ask learners to distinguish between a claim and the evidence supporting it."
  instructionalTips: string[];
}

export interface TaskMetadata {
  title?: string;
  learningLevel?: 'introductory' | 'undergraduate' | 'advanced';
  difficulty?: 'introductory' | 'intermediate' | 'advanced';
  targetSkill?: string;
}

export type EducatorClassOverview = ClassReasoningOverview;


