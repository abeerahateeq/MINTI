import { LanguageMode } from '../types';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  researchMode: string;
  studentMode: string;
  researchModeDesc: string;
  studentModeDesc: string;
  guardrailsTitle: string;
  guardrail1Title: string;
  guardrail1Desc: string;
  guardrail2Title: string;
  guardrail2Desc: string;
  guardrail3Title: string;
  guardrail3Desc: string;
  guardrail4Title: string;
  guardrail4Desc: string;
  
  // Workspace Actions
  interrogatePremise: string;
  languagePolish: string;
  defenseCheck: string;
  exportManuscript: string;
  importDocument: string;
  wordCountLabel: string;
  analyzingLabel: string;
  improvingLabel: string;
  unsavedChanges: string;
  readyToInterrogate: string;

  // Tabs
  socraticInquiryTab: string;
  languagePolishTab: string;
  contributionLogTab: string;
  guardrailsTab: string;

  // Contribution Log
  aiContributionLogTitle: string;
  aiContributionLogDesc: string;
  transparencyBadge: string;
  accepted: string;
  rejected: string;
  defended: string;
  modified: string;
  emptyLogTitle: string;
  emptyLogDesc: string;
  exportDisclosure: string;

  // Socratic Copilot
  copilotReady: string;
  copilotReadyDesc: string;
  socraticCheckpoint: string;
  stepOf: string;
  whyItMatters: string;
  chooseYourAngle: string;
  orWriteYourOwn: string;
  submitReasoning: string;
  needHint: string;
  skipForNow: string;

  // Empty states
  noDraftsTitle: string;
  noDraftsDesc: string;
  noSuggestionsTitle: string;
  noSuggestionsDesc: string;
  noFeedbackTitle: string;
  noFeedbackDesc: string;
  createNewDraft: string;

  // Modals & Headers
  scholasitcProfile: string;
  feedbackReports: string;
  signInWithGoogle: string;
  guestMode: string;
  guestNotice: string;
  exportModalTitle: string;
  exportModalDesc: string;
  scholarlyRank: string;
  dialecticXP: string;
  streakDays: string;
  authorshipDefense: string;
}

export const translations: Record<LanguageMode, TranslationDictionary> = {
  en: {
    appName: 'MINTI',
    tagline: 'Socratic Research & Writing Companion',
    researchMode: 'Research Mode',
    studentMode: 'Student Mode',
    researchModeDesc: 'Strict academic guardrails, citation verification & empirical separation for researchers.',
    studentModeDesc: 'Dialectic reasoning scaffolding & premise interrogation for essays and debate.',
    guardrailsTitle: 'Researcher Control & Trust Architecture',
    guardrail1Title: '01 — Human owns the idea',
    guardrail1Desc: 'Your scientific premises stay yours. Minti never generates your core conclusions or claims.',
    guardrail2Title: '02 — AI shows its reasoning role',
    guardrail2Desc: 'Minti acts as a critical interlocutor to stress-test logic, never an unverified authority.',
    guardrail3Title: '03 — Evidence stays separate',
    guardrail3Desc: 'AI suggestions are never treated as verified empirical citations or scientific evidence.',
    guardrail4Title: '04 — You stay accountable',
    guardrail4Desc: 'You approve, modify, or reject every intervention with full contribution audit logging.',

    // Workspace Actions
    interrogatePremise: 'Interrogate Premise',
    languagePolish: 'Language Polish',
    defenseCheck: 'Defense Audit',
    exportManuscript: 'Export / PDF',
    importDocument: 'Import',
    wordCountLabel: 'words',
    analyzingLabel: 'Interrogating Logic...',
    improvingLabel: 'Checking Phrasing...',
    unsavedChanges: 'Unchecked changes',
    readyToInterrogate: 'Ready to interrogate',

    // Tabs
    socraticInquiryTab: 'Socratic Interrogation',
    languagePolishTab: 'Language Polish',
    contributionLogTab: 'AI Contribution Log',
    guardrailsTab: 'Guardrails & Integrity',

    // Contribution Log
    aiContributionLogTitle: 'AI Assistance Disclosure & Log',
    aiContributionLogDesc: 'Transparent record of all AI interventions, grammar checks, and argument defenses.',
    transparencyBadge: 'Transparency Log',
    accepted: 'Accepted',
    rejected: 'Rejected',
    defended: 'Defended',
    modified: 'Refined',
    emptyLogTitle: 'No AI Interventions Logged Yet',
    emptyLogDesc: 'As you accept language suggestions, defend premises, or answer Socratic checkpoints, every contribution is recorded here for journal disclosure.',
    exportDisclosure: 'Copy Journal Disclosure Statement',

    // Socratic Copilot
    copilotReady: 'Minti is listening to your argument',
    copilotReadyDesc: 'Write your claim on the left and click "Interrogate Premise" to stress-test your logic.',
    socraticCheckpoint: 'Socratic Checkpoint',
    stepOf: 'Step',
    whyItMatters: 'Why This Matters to Your Reviewers',
    chooseYourAngle: 'Choose your logical angle or clarify:',
    orWriteYourOwn: 'Or write your precise clarification in your own words:',
    submitReasoning: 'Submit Clarification',
    needHint: 'Need a hint or reasoning ladder?',
    skipForNow: 'Skip for now',

    // Empty states
    noDraftsTitle: 'No Manuscript Selected',
    noDraftsDesc: 'Create a new manuscript or import an existing academic paper to begin.',
    noSuggestionsTitle: 'Language is Polished & Concise',
    noSuggestionsDesc: 'No immediate grammar or phrasing suggestions found. Click "Language Polish" anytime.',
    noFeedbackTitle: 'No Feedback Submissions',
    noFeedbackDesc: 'Submit curriculum suggestions, peer reviews, or dialectic notes to see them archived here.',
    createNewDraft: 'Create New Manuscript',

    // Modals & Headers
    scholasitcProfile: 'Cognitive Profile & Honors',
    feedbackReports: 'Feedback & Archival Logs',
    signInWithGoogle: 'Sign In with Google',
    guestMode: 'Guest Mode',
    guestNotice: 'All data stored locally in your browser. Sign in with Google to sync across sessions.',
    exportModalTitle: 'Export Academic Dossier',
    exportModalDesc: 'Download your manuscript, dialectic journey, defense summary, and AI transparency disclosure.',
    scholarlyRank: 'Scholarly Rank',
    dialecticXP: 'Dialectic XP',
    streakDays: 'Day Streak',
    authorshipDefense: 'Authorship Defenses',
  },

  es: {
    appName: 'MINTI',
    tagline: 'Compañero Socrático de Investigación y Redacción',
    researchMode: 'Modo Investigación',
    studentMode: 'Modo Estudiante',
    researchModeDesc: 'Límites académicos estrictos, verificación de citas y separación empírica.',
    studentModeDesc: 'Andamiaje dialéctico e interrogación de premisas para ensayos y debates.',
    guardrailsTitle: 'Arquitectura de Control del Investigador y Confianza',
    guardrail1Title: '01 — El humano es dueño de la idea',
    guardrail1Desc: 'Tus premisas científicas son tuyas. Minti nunca genera tus conclusiones ni tesis clave.',
    guardrail2Title: '02 — La IA muestra su rol de razonamiento',
    guardrail2Desc: 'Minti actúa como interlocutor crítico para poner a prueba tu lógica, no como autoridad.',
    guardrail3Title: '03 — La evidencia se mantiene separada',
    guardrail3Desc: 'Las sugerencias de la IA nunca se tratan como citas verificadas ni evidencia empírica.',
    guardrail4Title: '04 — Mantienes la responsabilidad total',
    guardrail4Desc: 'Apruebas, modificas o rechazas cada intervención con un registro transparente de auditoría.',

    // Workspace Actions
    interrogatePremise: 'Interrogar Premisa',
    languagePolish: 'Pulir Lenguaje',
    defenseCheck: 'Auditoría de Defensa',
    exportManuscript: 'Exportar / PDF',
    importDocument: 'Importar',
    wordCountLabel: 'palabras',
    analyzingLabel: 'Interrogando Lógica...',
    improvingLabel: 'Revisando Fraseo...',
    unsavedChanges: 'Cambios sin analizar',
    readyToInterrogate: 'Listo para interrogar',

    // Tabs
    socraticInquiryTab: 'Interrogación Socrática',
    languagePolishTab: 'Pulido de Lenguaje',
    contributionLogTab: 'Registro de Contribución IA',
    guardrailsTab: 'Límites e Integridad',

    // Contribution Log
    aiContributionLogTitle: 'Registro y Declaración de Asistencia IA',
    aiContributionLogDesc: 'Registro transparente de todas las intervenciones de IA, gramática y defensas de tesis.',
    transparencyBadge: 'Registro de Transparencia',
    accepted: 'Aceptado',
    rejected: 'Rechazado',
    defended: 'Defendido',
    modified: 'Refinado',
    emptyLogTitle: 'Aún no hay intervenciones de IA registradas',
    emptyLogDesc: 'A medida que aceptes sugerencias, defiendas premisas o respondas preguntas socráticas, cada aporte se registrará aquí para tu divulgación académica.',
    exportDisclosure: 'Copiar Declaración para Publicación',

    // Socratic Copilot
    copilotReady: 'Minti está atento a tu argumento',
    copilotReadyDesc: 'Escribe tu tesis a la izquierda y presiona "Interrogar Premisa" para poner a prueba tu lógica.',
    socraticCheckpoint: 'Punto de Control Socrático',
    stepOf: 'Paso',
    whyItMatters: 'Por qué esto importa a tus revisores',
    chooseYourAngle: 'Elige tu enfoque lógico o clarifica:',
    orWriteYourOwn: 'O escribe tu clarificación precisa con tus propias palabras:',
    submitReasoning: 'Enviar Razonamiento',
    needHint: '¿Necesitas una pista o escalera de ayuda?',
    skipForNow: 'Omitir por ahora',

    // Empty states
    noDraftsTitle: 'Ningún manuscrito seleccionado',
    noDraftsDesc: 'Crea un nuevo manuscrito o importa un artículo académico existente para comenzar.',
    noSuggestionsTitle: 'El lenguaje es conciso y claro',
    noSuggestionsDesc: 'No se detectaron sugerencias gramaticales inmediatas. Pulsa "Pulir Lenguaje" cuando desees.',
    noFeedbackTitle: 'Sin comentarios registrados',
    noFeedbackDesc: 'Envía sugerencias curriculares o revisiones por pares para verlas archivadas aquí.',
    createNewDraft: 'Crear Nuevo Manuscrito',

    // Modals & Headers
    scholasitcProfile: 'Perfil Cognitivo y Honores',
    feedbackReports: 'Historial de Comentarios y Archivo',
    signInWithGoogle: 'Iniciar Sesión con Google',
    guestMode: 'Modo Invitado',
    guestNotice: 'Todos los datos se guardan localmente. Inicia sesión con Google para sincronizar entre sesiones.',
    exportModalTitle: 'Exportar Expediente Académico',
    exportModalDesc: 'Descarga tu manuscrito, trayectoria dialéctica, resumen de defensa y declaración de transparencia de IA.',
    scholarlyRank: 'Rango Académico',
    dialecticXP: 'XP Dialéctico',
    streakDays: 'Días en Racha',
    authorshipDefense: 'Defensas de Autoría',
  },
};

export const defaultGuardrails = [
  {
    code: 'G-01',
    title: 'Human Authorship Primacy',
    principle: 'Human owns the idea',
    description: 'The researcher initiates, drives, and owns all theoretical claims and hypotheses. The AI does not ghostwrite or claim intellectual ownership.',
    verified: true,
  },
  {
    code: 'G-02',
    title: 'Epistemic Role Transparency',
    principle: 'AI shows its reasoning role',
    description: 'Minti acts purely as an interrogative sounding board to surface latent assumptions and stress-test logical coherence.',
    verified: true,
  },
  {
    code: 'G-03',
    title: 'Empirical Evidence Quarantine',
    principle: 'Evidence stays separate',
    description: 'Language or dialectic suggestions are strictly quarantined from empirical data, experimental findings, and factual citations.',
    verified: true,
  },
  {
    code: 'G-04',
    title: 'Researcher Accountability & Audit Log',
    principle: 'User stays accountable',
    description: 'Every AI contribution is timestamped and recorded in the AI Contribution Log, ready for peer review or journal disclosure statements.',
    verified: true,
  },
];
