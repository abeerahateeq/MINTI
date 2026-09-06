import { FeedbackItem } from '../types';

export interface AdminFeedbackRecord extends FeedbackItem {
  status?: 'new' | 'reviewed' | 'resolved' | 'submitted';
  adminNotes?: string;
}

export const INITIAL_SEED_FEEDBACKS: AdminFeedbackRecord[] = [
  {
    id: 'fb-curriculum-101',
    rating: 5,
    type: 'curriculum',
    message:
      'The counterfactual probing in Socratic Mode is exceptional. It helped identify an unstated premise in my philosophy thesis regarding epistemic justification and modal realism.',
    userEmail: 'scholar.clara@oxford.ac.uk',
    draftTitle: 'Epistemic Boundaries in Contemporary Philosophy',
    status: 'reviewed',
    createdAt: '2026-08-25T14:30:00.000Z',
    adminNotes: 'Validated counterfactual dialectic branch in Stage 3 Socratic interrogation.',
  },
  {
    id: 'fb-bug-102',
    rating: 4,
    type: 'bug',
    message:
      'When pasting bibliography citations formatted with non-breaking spaces in Spanish manuscripts, the premise interrogator occasionally fused consecutive sentence boundaries.',
    userEmail: 'marcos.valle@usal.es',
    draftTitle: 'Deontología y Ética Biomédica',
    status: 'resolved',
    createdAt: '2026-08-26T10:15:00.000Z',
    adminNotes: 'Resolved with Unicode regex whitespace normalization and boundary splitting.',
  },
  {
    id: 'fb-feature-103',
    rating: 5,
    type: 'feature',
    message:
      'Would appreciate an option to export the Socratic dialectic trace alongside BibTeX citation tags for peer-reviewed journal submission bundles.',
    userEmail: 'dr.henderson@berkeley.edu',
    draftTitle: 'Computational Linguistics & Pragmatics',
    status: 'new',
    createdAt: '2026-08-27T09:40:00.000Z',
    adminNotes: 'Added to roadmap for LaTeX and BibTeX export enhancement.',
  },
  {
    id: 'fb-persona-104',
    rating: 5,
    type: 'persona',
    message:
      'The inquisitive tone of MINTI strikes the right balance between intellectual rigor and encouragement. The tone never feels robotic or condescending.',
    userEmail: 'elena.rodriguez@unam.mx',
    draftTitle: 'Teoría Crítica y Posmodernismo',
    status: 'reviewed',
    createdAt: '2026-08-28T16:20:00.000Z',
    adminNotes: 'Noted: Inquisitive persona prompt calibration is delivering positive sentiment.',
  },
  {
    id: 'fb-curriculum-105',
    rating: 5,
    type: 'curriculum',
    message:
      'The Help Ladder scaffolding (Elaboration -> Clue -> Counter-example) is a brilliant pedagogical model for undergraduate researchers tackling informal fallacies.',
    userEmail: 'prof.chen@stanford.edu',
    draftTitle: 'Deductive Logic Seminar Syllabus',
    status: 'new',
    createdAt: '2026-08-29T11:05:00.000Z',
    adminNotes: 'Preparing pedagogical ladder evaluation for classroom pilots.',
  },
  {
    id: 'fb-bug-106',
    rating: 4,
    type: 'bug',
    message:
      'On ultra-wide monitors, the dialectic rigor badge in the top header had 2px excess padding on Safari 17. Render looks crisp on Chrome and Firefox.',
    userEmail: 'dev.audit@minti.internal',
    draftTitle: 'Quantum Epistemology Draft',
    status: 'resolved',
    createdAt: '2026-08-29T18:45:00.000Z',
    adminNotes: 'Adjusted flex alignments and pixel rounding.',
  },
];
