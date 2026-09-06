// Production-Grade Hybrid Writing & Grammar Intelligence Engine for MINTI
// Combines deterministic linguistic rules, contextual redundancy verification,
// language-aware heuristics, false-positive filters, and structured suggestion schemas.

import {
  detectDocumentLanguage,
  type DetectedLanguage,
  segmentSentences,
} from './languageDetector';

export { detectDocumentLanguage, segmentSentences };
export type { DetectedLanguage };

export type IssueCategory =
  | 'grammar'
  | 'spelling'
  | 'punctuation'
  | 'agreement'
  | 'redundancy'
  | 'clarity'
  | 'word_choice'
  | 'sentence_structure'
  | 'style'
  | 'code_switching';

export interface StructuredWritingIssue {
  id: string;
  original: string;
  suggestion: string;
  replacement: string; // Backwards-compatible alias for suggestion
  category: IssueCategory;
  explanation: string;
  reason: string; // Backwards-compatible alias for explanation
  confidence: number; // 0.0 to 1.0
  confidenceTier?: 'direct_correction' | 'possible_issue';
  confidence_tier?: 'direct_correction' | 'possible_issue';
  presentation_label?: string;
  severity: 'low' | 'medium' | 'high';
  start?: number;
  end?: number;
}

export interface WritingAnalysisResponse {
  status: 'success';
  language: DetectedLanguage;
  issues: StructuredWritingIssue[];
  suggestions: StructuredWritingIssue[]; // Backwards-compatible alias for issues
}

interface DeterministicRule {
  id: string;
  pattern: RegExp;
  category: IssueCategory;
  getReplacement: (match: RegExpMatchArray, text: string) => string;
  getExplanation: (match: RegExpMatchArray, isSpanish: boolean) => string;
  confidence: number;
  severity: 'low' | 'medium' | 'high';
  language: 'en' | 'es' | 'both';
  validateContext?: (match: RegExpMatchArray, fullText: string, sentence: string) => boolean;
}

// -----------------------------------------------------------------------------
// REDUNDANCY & FALSE-POSITIVE CONTEXTUAL VERIFIER
// -----------------------------------------------------------------------------

/**
 * Contextual verification for redundant phrase pairs (e.g. "at any moment" + "at any time").
 * Verifies whether the phrases are functioning as duplicate modifiers on the same predicate,
 * or whether they occupy distinct syntactic clauses separated by contrasting conjunctions or distinct subjects.
 */
function verifyRedundancyContext(
  phrase1: string,
  phrase2: string,
  fullMatch: string,
  fullText: string,
  sentence: string
): boolean {
  const sLower = sentence.toLowerCase();

  // If the two phrases are separated by contrasting/subordinating conjunctions or distinct subjects:
  // e.g. "At any moment, the system could fail, while researchers may intervene at any time..."
  const separatingConjunctions = [
    'while',
    'whereas',
    'although',
    'though',
    'but',
    'however',
    'on the other hand',
    'pero',
    'mientras que',
    'aunque',
    'sin embargo',
    'en cambio',
    'por otra parte',
  ];

  for (const conj of separatingConjunctions) {
    const pattern = new RegExp(
      `${phrase1}[^.!?]*?\\b${conj}\\b[^.!?]*?${phrase2}|${phrase2}[^.!?]*?\\b${conj}\\b[^.!?]*?${phrase1}`,
      'i'
    );
    if (pattern.test(sLower)) {
      // Different clauses with distinct syntactic scope -> DO NOT flag as redundancy (False Positive Rejected)
      return false;
    }
  }

  // Check if they modify separate verbs in a compound sentence with distinct subjects:
  // e.g. "The server can crash at any moment, and the admin can restart it at any time."
  const compoundPattern = new RegExp(
    `${phrase1}[^.!?]*?,\\s*(and|or|y|o)\\s+[a-z0-9\\s]{3,30}\\b(can|could|may|might|will|should|puede|pueden|podría)\\b[^.!?]*?${phrase2}`,
    'i'
  );
  if (compoundPattern.test(sLower)) {
    return false;
  }

  // If both phrases appear in immediate proximity or modify the same single predicate:
  // e.g. "You can contact me at any moment at any time." -> TRUE REDUNDANCY!
  return true;
}

// -----------------------------------------------------------------------------
// DETERMINISTIC LINGUISTIC RULES REPOSITORY
// -----------------------------------------------------------------------------

const DETERMINISTIC_RULES: DeterministicRule[] = [
  // ===========================================================================
  // ENGLISH RULES
  // ===========================================================================

  // 1. Redundancy: "at any moment at any time" / "at any moment / any time" / "at any time at any moment"
  {
    id: 'en-redundancy-any-moment-any-time',
    pattern: /\b(?:at\s+any\s+moment(?:\s*[\/,\-]?\s*(?:or\s+)?(?:at\s+)?any\s+time|\s+at\s+any\s+time)|at\s+any\s+time(?:\s*[\/,\-]?\s*(?:or\s+)?(?:at\s+)?any\s+moment|\s+at\s+any\s+moment))\b/gi,
    category: 'redundancy',
    getReplacement: () => 'at any time',
    getExplanation: (_m, isSpanish) =>
      isSpanish
        ? 'Las expresiones "at any moment" y "at any time" expresan exactamente la misma idea en este contexto. Usar ambas es redundante.'
        : '\'At any moment\' and \'at any time\' express essentially the same idea in this context. Using both is redundant.',
    confidence: 0.98,
    severity: 'medium',
    language: 'en',
    validateContext: (match, fullText, sentence) =>
      verifyRedundancyContext('at any moment', 'any time', match[0], fullText, sentence),
  },

  // 2. Redundancy: Common contextual semantic redundancies
  {
    id: 'en-redundancy-advance-planning',
    pattern: /\b(advance\s+planning|plan\s+in\s+advance|future\s+plans)\b/gi,
    category: 'redundancy',
    getReplacement: (m) => (m[0].toLowerCase().includes('plan in advance') ? 'plan' : 'plans / planning'),
    getExplanation: (_m, isSpanish) =>
      isSpanish
        ? 'Planificar implica inherentemente anticipación; "advance planning" o "future plans" es redundante.'
        : 'Planning inherently involves the future or advance preparation. Use "planning" or "plans".',
    confidence: 0.92,
    severity: 'low',
    language: 'en',
  },
  {
    id: 'en-redundancy-completely-finished',
    pattern: /\b(completely\s+finished|completely\s+eliminate|completely\s+destroyed)\b/gi,
    category: 'redundancy',
    getReplacement: (m) => m[0].replace(/completely\s+/i, ''),
    getExplanation: () =>
      'The verb already denotes complete action. "Completely" is semantically redundant here.',
    confidence: 0.9,
    severity: 'low',
    language: 'en',
  },
  {
    id: 'en-redundancy-basic-fundamentals',
    pattern: /\b(basic\s+fundamentals|essential\s+fundamentals)\b/gi,
    category: 'redundancy',
    getReplacement: () => 'fundamentals / basics',
    getExplanation: () =>
      'Fundamentals are basic by definition. Use either "fundamentals" or "basics".',
    confidence: 0.94,
    severity: 'low',
    language: 'en',
  },
  {
    id: 'en-redundancy-end-result',
    pattern: /\b(end\s+result|final\s+outcome)\b/gi,
    category: 'redundancy',
    getReplacement: () => 'result / outcome',
    getExplanation: () =>
      'Results and outcomes occur at the end of a process. "End result" is redundant.',
    confidence: 0.88,
    severity: 'low',
    language: 'en',
    validateContext: (_match, fullText) => {
      // Negative check: If text is describing comparing intermediate results vs final result in research, allow it
      if (/\b(intermediate|preliminary)\s+(results?|data)\b/i.test(fullText)) return false;
      return true;
    },
  },
  {
    id: 'en-redundancy-past-history',
    pattern: /\b(past\s+history|past\s+memories|previous\s+experience)\b/gi,
    category: 'redundancy',
    getReplacement: (m) => m[0].replace(/^(past|previous)\s+/i, ''),
    getExplanation: () =>
      'History and experience inherently refer to the past. The modifier is redundant.',
    confidence: 0.9,
    severity: 'low',
    language: 'en',
  },
  {
    id: 'en-redundancy-repeat-again',
    pattern: /\b(repeat\s+again|reiterate\s+again|revert\s+back|return\s+back|join\s+together)\b/gi,
    category: 'redundancy',
    getReplacement: (m) => {
      const lower = m[0].toLowerCase();
      if (lower.includes('repeat again')) return 'repeat';
      if (lower.includes('reiterate again')) return 'reiterate';
      if (lower.includes('revert back')) return 'revert';
      if (lower.includes('return back')) return 'return';
      if (lower.includes('join together')) return 'join';
      return m[0];
    },
    getExplanation: () =>
      'The prefix "re-" or verb meaning already indicates repetition or return. The following adverb is redundant.',
    confidence: 0.93,
    severity: 'medium',
    language: 'en',
  },
  {
    id: 'en-redundancy-free-gift',
    pattern: /\b(free\s+gift|sum\s+total|close\s+proximity|unintentional\s+mistake)\b/gi,
    category: 'redundancy',
    getReplacement: (m) => {
      const lower = m[0].toLowerCase();
      if (lower.includes('free gift')) return 'gift';
      if (lower.includes('sum total')) return 'total';
      if (lower.includes('close proximity')) return 'proximity / nearby';
      if (lower.includes('unintentional mistake')) return 'mistake';
      return m[0];
    },
    getExplanation: () =>
      'This phrase is a tautology; the modifier repeats the essential definition of the noun.',
    confidence: 0.95,
    severity: 'low',
    language: 'en',
  },

  // 3. Subject-Verb Agreement (English)
  {
    id: 'en-agreement-she-go',
    pattern: /\b(she|he|it)\s+(go|do|make|have|take|see|write|know|think|use|need|want)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      const subj = parts[0];
      const verb = parts[1].toLowerCase();
      const sForm: Record<string, string> = {
        go: 'goes',
        do: 'does',
        make: 'makes',
        have: 'has',
        take: 'takes',
        see: 'sees',
        write: 'writes',
        know: 'knows',
        think: 'thinks',
        use: 'uses',
        need: 'needs',
        want: 'wants',
      };
      return `${subj} ${sForm[verb] || verb + 's'}`;
    },
    getExplanation: (m) =>
      `Subject-verb agreement: third-person singular pronoun "${m[0].split(/\s+/)[0]}" requires the singular verb form.`,
    confidence: 0.97,
    severity: 'high',
    language: 'en',
  },
  {
    id: 'en-agreement-students-was',
    pattern: /\b(the\s+students|the\s+researchers|the\s+participants|the\s+authors|they|we)\s+was\b/gi,
    category: 'agreement',
    getReplacement: (m) => m[0].replace(/\bwas\b/i, 'were'),
    getExplanation: () =>
      'Subject-verb agreement: plural subjects require the plural past verb form "were".',
    confidence: 0.98,
    severity: 'high',
    language: 'en',
  },
  {
    id: 'en-agreement-student-were',
    pattern: /\b(the\s+student|the\s+researcher|the\s+participant|the\s+author|she|he|it)\s+were\b/gi,
    category: 'agreement',
    getReplacement: (m) => m[0].replace(/\bwere\b/i, 'was'),
    getExplanation: () =>
      'Subject-verb agreement: singular subjects require the singular past verb form "was".',
    confidence: 0.95,
    severity: 'high',
    language: 'en',
    validateContext: (match, fullText, sentence) => {
      // Subjunctive conditional check: "if I/he/she were" is valid subjunctive
      if (/\b(if|as\s+if|as\s+though|wish\s+(?:that\s+)?)\b/i.test(sentence)) return false;
      return true;
    },
  },
  {
    id: 'en-agreement-this-make',
    pattern: /\b(this|that)\s+(make|show|prove|lead|mean|indicate|suggest)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      return `${parts[0]} ${parts[1]}s`;
    },
    getExplanation: () =>
      'Subject-verb agreement: singular demonstrative pronoun requires third-person singular verb ending in "-s".',
    confidence: 0.95,
    severity: 'high',
    language: 'en',
  },
  {
    id: 'en-agreement-there-is-plural',
    pattern: /\bthere\s+is\s+(many|several|numerous|multiple|various|[0-9]+\s+[a-z]+s)\b/gi,
    category: 'agreement',
    getReplacement: (m) => m[0].replace(/\bthere\s+is\b/i, 'there are'),
    getExplanation: () =>
      'Subject-verb agreement: existential "there are" must be used with plural complement nouns.',
    confidence: 0.94,
    severity: 'high',
    language: 'en',
  },

  // 4. Articles & Noun Agreement (English)
  {
    id: 'en-article-a-plural',
    pattern: /\ba\s+(students|researchers|participants|problems|examples|ideas|methods)\b/gi,
    category: 'grammar',
    getReplacement: (m) => {
      const noun = m[0].replace(/^a\s+/i, '');
      const singular = noun.replace(/s$/, '');
      return `a ${singular} / ${noun}`;
    },
    getExplanation: () =>
      'Indefinite article "a" cannot modify a plural noun. Use either the singular form or remove the article.',
    confidence: 0.96,
    severity: 'high',
    language: 'en',
  },
  {
    id: 'en-article-a-vowel',
    pattern: /\ba\s+(academic|experiment|outcome|investigation|issue|example|observation|effect|hypothesis|impact|idea|author)\b/gi,
    category: 'grammar',
    getReplacement: (m) => m[0].replace(/^a\s+/i, 'an '),
    getExplanation: () =>
      'Article phonological rule: use "an" before words starting with a vowel sound.',
    confidence: 0.96,
    severity: 'medium',
    language: 'en',
  },
  {
    id: 'en-article-an-consonant',
    pattern: /\ban\s+(study|researcher|method|participant|finding|university|system|theory)\b/gi,
    category: 'grammar',
    getReplacement: (m) => m[0].replace(/^an\s+/i, 'a '),
    getExplanation: () =>
      'Article phonological rule: use "a" before words starting with a consonant sound (including "university" /juː/).',
    confidence: 0.95,
    severity: 'medium',
    language: 'en',
  },
  {
    id: 'en-article-for-the-education',
    pattern: /\bfor\s+the\s+education\b/gi,
    category: 'grammar',
    getReplacement: () => 'for education',
    getExplanation: () =>
      'Article usage: "education" as a generalized abstract concept does not take the definite article here.',
    confidence: 0.92,
    severity: 'medium',
    language: 'en',
  },

  // 5. Prepositions & Idiomatic Collocations (English)
  {
    id: 'en-preposition-in-any-moment',
    pattern: /\bin\s+any\s+moment\b/gi,
    category: 'grammar',
    getReplacement: () => 'at any moment',
    getExplanation: () =>
      'Preposition collocation: use "at any moment" rather than "in any moment".',
    confidence: 0.96,
    severity: 'medium',
    language: 'en',
  },
  {
    id: 'en-preposition-interested-on',
    pattern: /\binterested\s+on\b/gi,
    category: 'grammar',
    getReplacement: () => 'interested in',
    getExplanation: () =>
      'Preposition error: the adjective "interested" governs the preposition "in".',
    confidence: 0.95,
    severity: 'medium',
    language: 'en',
  },
  {
    id: 'en-preposition-depend-of',
    pattern: /\b(depend|depends|depending)\s+of\b/gi,
    category: 'grammar',
    getReplacement: (m) => m[0].replace(/\s+of$/i, ' on'),
    getExplanation: () =>
      'Preposition error: "depend" governs "on" (or "upon"), not "of".',
    confidence: 0.96,
    severity: 'medium',
    language: 'en',
  },

  // 6. Double Negatives & Double Comparatives (English)
  {
    id: 'en-grammar-double-negative',
    pattern: /\b(don't|do\s+not|doesn't|does\s+not|didn't|did\s+not)\s+(?:know|have|learn|see|find)\s+nothing\b/gi,
    category: 'grammar',
    getReplacement: (m) => m[0].replace(/\bnothing\b/i, 'anything'),
    getExplanation: () =>
      'Double negative: in formal English, combine negative auxiliary verbs with "anything" instead of "nothing".',
    confidence: 0.97,
    severity: 'high',
    language: 'en',
  },
  {
    id: 'en-grammar-more-faster',
    pattern: /\bmore\s+(faster|easier|better|smarter|quicker|simpler|harder)\b/gi,
    category: 'grammar',
    getReplacement: (m) => {
      const comp = m[0].replace(/^more\s+/i, '');
      return `${comp} / more quickly`;
    },
    getExplanation: () =>
      'Double comparative: comparative adjectives ending in "-er" should not be preceded by "more".',
    confidence: 0.96,
    severity: 'high',
    language: 'en',
  },

  // 7. Verb Form & Tense Inconsistencies (English)
  {
    id: 'en-verb-have-went',
    pattern: /\b(have|has|had)\s+went\b/gi,
    category: 'grammar',
    getReplacement: (m) => m[0].replace(/\bwent\b/i, 'gone'),
    getExplanation: () =>
      'Irregular past participle: perfect tenses with "have/has/had" require the participle "gone", not the simple past "went".',
    confidence: 0.98,
    severity: 'high',
    language: 'en',
  },
  {
    id: 'en-verb-did-wrote',
    pattern: /\b(did\s+not|didn't|did)\s+(wrote|went|saw|ran|took|made|gave)\b/gi,
    category: 'grammar',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      const baseMap: Record<string, string> = {
        wrote: 'write',
        went: 'go',
        saw: 'see',
        ran: 'run',
        took: 'take',
        made: 'make',
        gave: 'give',
      };
      const verb = parts[parts.length - 1].toLowerCase();
      parts[parts.length - 1] = baseMap[verb] || verb;
      return parts.join(' ');
    },
    getExplanation: () =>
      'Auxiliary verb rule: the past auxiliary "did" must be followed by the base infinitive verb form.',
    confidence: 0.98,
    severity: 'high',
    language: 'en',
  },

  // 8. Missing Dummy Subject "It"
  {
    id: 'en-syntax-missing-it',
    pattern: /\b(?:maybe|perhaps)\s+is\s+(bad|good|beneficial|harmful|important|necessary)\b/gi,
    category: 'grammar',
    getReplacement: (m) => m[0].replace(/\bis\b/i, 'it is'),
    getExplanation: () =>
      'Missing dummy subject: English requires the subject pronoun "it" before the linking verb "is".',
    confidence: 0.94,
    severity: 'high',
    language: 'en',
  },

  // 9. Common English Academic Misspellings
  {
    id: 'en-spelling-common',
    pattern: /\b(inteligence|acces|becos|becaus|evidens|evidense|reseerch|reserch|prohibishon|prohibtion|teh|recieve|seperate|definately|occured|untill|alot|truely|goverment|enviroment|accomodate)\b/gi,
    category: 'spelling',
    getReplacement: (m) => {
      const lower = m[0].toLowerCase();
      const map: Record<string, string> = {
        inteligence: 'intelligence',
        acces: 'access',
        becos: 'because',
        becaus: 'because',
        evidens: 'evidence',
        evidense: 'evidence',
        reseerch: 'research',
        reserch: 'research',
        prohibishon: 'prohibition',
        prohibtion: 'prohibition',
        teh: 'the',
        recieve: 'receive',
        seperate: 'separate',
        definately: 'definitely',
        occured: 'occurred',
        untill: 'until',
        alot: 'a lot',
        truely: 'truly',
        goverment: 'government',
        enviroment: 'environment',
        accomodate: 'accommodate',
      };
      return map[lower] || m[0];
    },
    getExplanation: (m) => `Typographical / spelling error: "${m[0]}" should be correctly spelled.`,
    confidence: 0.98,
    severity: 'high',
    language: 'en',
  },

  // ===========================================================================
  // SPANISH RULES
  // ===========================================================================

  // 1. Concordancia Sujeto-Verbo y Determinante-Sustantivo
  {
    id: 'es-concordance-los-estudiante-usa',
    pattern: /\bLos\s+estudiante\s+usa\b/gi,
    category: 'agreement',
    getReplacement: () => 'Los estudiantes usan / El estudiante usa',
    getExplanation: () =>
      'Discordancia de número y concordancia verbal: tanto el sustantivo como el verbo deben concordar en plural ("Los estudiantes usan") o singular ("El estudiante usa").',
    confidence: 0.99,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-concordance-yo-tiene',
    pattern: /\bYo\s+tiene\b/gi,
    category: 'agreement',
    getReplacement: () => 'Yo tengo',
    getExplanation: () =>
      'Discordancia de persona en concordancia verbal: el pronombre "yo" (primera persona singular) concuerda con "tengo", no con "tiene" (tercera persona).',
    confidence: 0.99,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-concordance-nosotros-puede',
    pattern: /\bNosotros\s+(puede|tiene|sabe|quiere|hace)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const verbMap: Record<string, string> = {
        puede: 'podemos',
        tiene: 'tenemos',
        sabe: 'sabemos',
        quiere: 'queremos',
        hace: 'hacemos',
      };
      const verb = m[0].split(/\s+/)[1].toLowerCase();
      return `Nosotros ${verbMap[verb] || verb}`;
    },
    getExplanation: () =>
      'Discordancia de persona y número: el pronombre "nosotros" (primera persona plural) requiere la terminación verbal "-mos".',
    confidence: 0.98,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-concordance-ellos-va',
    pattern: /\b(Ellos|Ellas|Los\s+estudiantes|Los\s+investigadores)\s+(va|viene|hace|dice|piensa)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      const verb = parts[parts.length - 1].toLowerCase();
      parts[parts.length - 1] = verb + 'n';
      return parts.join(' ');
    },
    getExplanation: () =>
      'Concordancia de número: los sujetos en plural requieren la forma verbal en plural terminada en "-n".',
    confidence: 0.96,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-concordance-la-problema',
    pattern: /\b(la|las)\s+(problema|problemas|tema|temas|sistema|sistemas|mapa|mapas|idioma|idiomas)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      const isPlural = parts[1].endsWith('s');
      return `${isPlural ? 'los' : 'el'} ${parts[1]}`;
    },
    getExplanation: (m) =>
      `Concordancia de género: "${m[0].split(/\s+/)[1]}" es un sustantivo masculino (de etimología griega), por lo que requiere el determinante masculino "el / los".`,
    confidence: 0.97,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-concordance-este-investigacion',
    pattern: /\b(este|estos)\s+(investigación|investigacion|conclusión|conclusion|hipótesis|hipotesis|evidencia|teoría|teoria)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      return `esta ${parts[1]}`;
    },
    getExplanation: (m) =>
      `Concordancia de género: "${m[0].split(/\s+/)[1]}" es un sustantivo femenino y requiere el demostrativo femenino "esta".`,
    confidence: 0.97,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-concordance-los-persona',
    pattern: /\b(los)\s+(estudiante|persona|alumno|profesor|investigador)\b/gi,
    category: 'agreement',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      return `los ${parts[1]}s / el ${parts[1]}`;
    },
    getExplanation: () =>
      'Discordancia de número entre el determinante plural "los" y el sustantivo singular.',
    confidence: 0.96,
    severity: 'high',
    language: 'es',
  },

  // 2. Verbo Haber Impersonal
  {
    id: 'es-verb-haber-impersonal',
    pattern: /\b(hubieron|habían|habian)\s+([a-záéíóúñ]+)/gi,
    category: 'grammar',
    getReplacement: (m) => {
      const parts = m[0].split(/\s+/);
      const verb = parts[0].toLowerCase();
      const repVerb = verb.startsWith('hub') ? 'hubo' : 'había';
      return `${repVerb} ${parts.slice(1).join(' ')}`;
    },
    getExplanation: () =>
      'El verbo impersonal "haber" no concuerda en plural con el objeto directo; debe conjugarse siempre en singular ("hubo", "había").',
    confidence: 0.98,
    severity: 'high',
    language: 'es',
    validateContext: (match, fullText, sentence) => {
      // Allow compound tenses like "hubieron terminado" (pretérito anterior)
      const after = match[0].split(/\s+/)[1].toLowerCase();
      if (/(ado|ido|to|so|cho)$/.test(after)) return false;
      return true;
    },
  },

  // 3. Redundancia en Español
  {
    id: 'es-redundancy-subir-arriba',
    pattern: /\b(subir\s+arriba|bajar\s+abajo|entrar\s+adentro|salir\s+afuera|lapso\s+de\s+tiempo|persona\s+humana|testigo\s+presencial|volver\s+a\s+repetir|cita\s+previa|regresar\s+de\s+nuevo|erario\s+público)\b/gi,
    category: 'redundancy',
    getReplacement: (m) => {
      const map: Record<string, string> = {
        'subir arriba': 'subir',
        'bajar abajo': 'bajar',
        'entrar adentro': 'entrar',
        'salir afuera': 'salir',
        'lapso de tiempo': 'lapso / periodo',
        'persona humana': 'persona',
        'testigo presencial': 'testigo',
        'volver a repetir': 'repetir',
        'cita previa': 'cita',
        'regresar de nuevo': 'regresar',
        'erario público': 'erario',
      };
      return map[m[0].toLowerCase()] || m[0].split(/\s+/)[0];
    },
    getExplanation: (m) =>
      `Pleonasmo / redundancia semántica: la locución "${m[0]}" contiene términos que repiten el mismo significado conceptual innecesariamente.`,
    confidence: 0.95,
    severity: 'medium',
    language: 'es',
  },

  // 4. Locuciones Académicas & Precisión Léxica
  {
    id: 'es-tone-en-base-a',
    pattern: /\ben\s+base\s+a\b/gi,
    category: 'word_choice',
    getReplacement: () => 'con base en / a partir de',
    getExplanation: () =>
      'Estilo académico y norma culta (RAE): se recomienda sustituir "en base a" por "con base en", "a partir de" o "sobre la base de".',
    confidence: 0.92,
    severity: 'low',
    language: 'es',
  },
  {
    id: 'es-tone-a-nivel-de',
    pattern: /\ba\s+nivel\s+de\b/gi,
    category: 'word_choice',
    getReplacement: () => 'en el ámbito de / a escala de',
    getExplanation: () =>
      'Precisión léxica: la locución "a nivel de" debe reservarse para alturas o rangos jerárquicos estrictos; use "en el ámbito de".',
    confidence: 0.9,
    severity: 'low',
    language: 'es',
  },
  {
    id: 'es-syntax-de-acuerdo-a',
    pattern: /\bde\s+acuerdo\s+a\b/gi,
    category: 'grammar',
    getReplacement: () => 'de acuerdo con / según',
    getExplanation: () =>
      'Sintaxis culta: en el registro académico estándar se prescribe "de acuerdo con" en lugar de "de acuerdo a".',
    confidence: 0.91,
    severity: 'low',
    language: 'es',
  },

  // 5. Acentuación y Ortografía Crítica en Español (Palabras Académicas Clave)
  {
    id: 'es-accent-academic-words',
    pattern: /\b(tambien|conclusion|conclusiones|hipotesis|analisis|critico|critica|criticos|criticas|metodologia|metodologias|teoria|teorias|sintesis|epistemico|epistemica|etica|etico|socratica|socratico|cientifica|cientifico|filosofia|logica|logico|metodo|metodos|facil|dificil|prohibicion|educacion|redaccion|investigacion)\b/gi,
    category: 'spelling',
    getReplacement: (m) => {
      const map: Record<string, string> = {
        tambien: 'también',
        conclusion: 'conclusión',
        conclusiones: 'conclusiones',
        hipotesis: 'hipótesis',
        analisis: 'análisis',
        critico: 'crítico',
        critica: 'crítica',
        criticos: 'críticos',
        criticas: 'críticas',
        metodologia: 'metodología',
        metodologias: 'metodologías',
        teoria: 'teoría',
        teorias: 'teorías',
        sintesis: 'síntesis',
        epistemico: 'epistémico',
        epistemica: 'epistémica',
        etica: 'ética',
        etico: 'ético',
        socratica: 'socrática',
        socratico: 'socrático',
        cientifica: 'científica',
        cientifico: 'científico',
        filosofia: 'filosofía',
        logica: 'lógica',
        logico: 'lógico',
        metodo: 'método',
        metodos: 'métodos',
        facil: 'fácil',
        dificil: 'difícil',
        prohibicion: 'prohibición',
        educacion: 'educación',
        redaccion: 'redacción',
        investigacion: 'investigación',
      };
      return map[m[0].toLowerCase()] || m[0];
    },
    getExplanation: (m) =>
      `Acentuación ortográfica: la palabra "${m[0]}" requiere tilde según las reglas generales de acentuación (agudas, esdrújulas o hiatos acentuales).`,
    confidence: 0.98,
    severity: 'high',
    language: 'es',
  },
  {
    id: 'es-spelling-informal-q-ke',
    pattern: /\b(ke|q)\b/gi,
    category: 'spelling',
    getReplacement: () => 'que',
    getExplanation: () =>
      'Abreviatura informal de mensajería no admisible en prosa académica.',
    confidence: 0.99,
    severity: 'high',
    language: 'es',
  },

  // ===========================================================================
  // CODE-SWITCHING (Unintentional language mixing inside sentences)
  // ===========================================================================
  {
    id: 'code-switching-hacer-homework',
    pattern: /\bhacer\s+(the\s+)?homework\b/gi,
    category: 'code_switching',
    getReplacement: () => 'completing assignments / doing homework',
    getExplanation: (_m, isSpanish) =>
      isSpanish
        ? 'Uso mixto de español e inglés ("hacer the homework"). Reemplazo: "hacer los deberes" o "completar tareas".'
        : 'Mixed Spanish verb in English clause ("hacer homework"). Academic replacement: "completing assignments" or "doing homework".',
    confidence: 0.96,
    severity: 'medium',
    language: 'both',
  },
  {
    id: 'code-switching-very-aburrido',
    pattern: /\bvery\s+aburrido\b/gi,
    category: 'code_switching',
    getReplacement: () => 'very tedious / monotonous',
    getExplanation: () =>
      'Mixed Spanish adjective in English text. Academic replacement: "very tedious" or "monotonous".',
    confidence: 0.96,
    severity: 'medium',
    language: 'en',
  },
];

// -----------------------------------------------------------------------------
// DEDUPLICATION & OVERLAPPING SPAN RESOLUTION
// -----------------------------------------------------------------------------

/**
 * Normalizes and deduplicates a list of writing issues.
 * Resolves overlapping spans by prioritizing:
 * 1. Precision & Confidence
 * 2. Severity (High > Medium > Low)
 * 3. Specificity of replacement
 */
export function deduplicateAndMergeIssues(
  issues: StructuredWritingIssue[],
  fullText: string
): StructuredWritingIssue[] {
  if (issues.length === 0) return [];

  // 1. Assign character start and end offsets if missing
  const assigned = issues.map((iss, index) => {
    let start = iss.start;
    let end = iss.end;
    if (typeof start !== 'number' || typeof end !== 'number' || start < 0) {
      const idx = fullText.indexOf(iss.original);
      if (idx !== -1) {
        start = idx;
        end = idx + iss.original.length;
      } else {
        start = index * 100;
        end = start + iss.original.length;
      }
    }
    return { ...iss, start, end };
  });

  // 2. Sort by starting position ascending, then by confidence descending
  assigned.sort((a, b) => {
    if (a.start !== b.start) return (a.start || 0) - (b.start || 0);
    return b.confidence - a.confidence;
  });

  const merged: StructuredWritingIssue[] = [];

  for (const current of assigned) {
    // Check if identical or overlapping with an already accepted issue
    const duplicate = merged.find((existing) => {
      // Exact same original text
      if (existing.original.trim().toLowerCase() === current.original.trim().toLowerCase()) {
        return true;
      }
      // Substantial character span overlap (>= 60% overlap)
      if (
        typeof existing.start === 'number' &&
        typeof existing.end === 'number' &&
        typeof current.start === 'number' &&
        typeof current.end === 'number'
      ) {
        const overlapStart = Math.max(existing.start, current.start);
        const overlapEnd = Math.min(existing.end, current.end);
        const overlapLength = Math.max(0, overlapEnd - overlapStart);
        const minLength = Math.min(existing.end - existing.start, current.end - current.start);
        if (minLength > 0 && overlapLength / minLength >= 0.6) {
          return true;
        }
      }
      return false;
    });

    if (!duplicate) {
      merged.push(current);
    } else {
      // Keep higher confidence or more specific category (e.g. redundancy or agreement over generic style)
      if (current.confidence > duplicate.confidence + 0.1 || (current.category === 'redundancy' && duplicate.category !== 'redundancy')) {
        const idx = merged.indexOf(duplicate);
        merged[idx] = current;
      }
    }
  }

  // 3. Priority Sorting:
  // 1. Meaning-changing / agreement / grammar
  // 2. Spelling & Accents
  // 3. Punctuation
  // 4. Clarity & Sentence Structure
  // 5. Redundancy
  // 6. Word Choice & Style
  const categoryPriority: Record<IssueCategory, number> = {
    agreement: 1,
    grammar: 2,
    spelling: 3,
    punctuation: 4,
    clarity: 5,
    sentence_structure: 6,
    redundancy: 7,
    code_switching: 8,
    word_choice: 9,
    style: 10,
  };

  merged.sort((a, b) => {
    const pA = categoryPriority[a.category] || 99;
    const pB = categoryPriority[b.category] || 99;
    if (pA !== pB) return pA - pB;
    return b.confidence - a.confidence;
  });

  return merged;
}

// -----------------------------------------------------------------------------
// DETERMINISTIC SCANNER EXECUTION
// -----------------------------------------------------------------------------

/**
 * Executes the deterministic rule suite against the text.
 */
export function runDeterministicGrammarScanner(
  text: string,
  languageContext?: DetectedLanguage
): StructuredWritingIssue[] {
  const clean = text || '';
  if (clean.trim().length === 0) return [];

  const langInfo = detectDocumentLanguage(clean, languageContext);
  const isSpanish = langInfo.detected_language === 'es';
  const isMixed = langInfo.detected_language === 'mixed';
  const sentences = segmentSentences(clean);

  const foundIssues: StructuredWritingIssue[] = [];
  let counter = 1;

  for (const rule of DETERMINISTIC_RULES) {
    // Filter rule by language applicability
    if (rule.language === 'es' && !isSpanish && !isMixed) continue;
    if (rule.language === 'en' && isSpanish) continue;

    // Execute pattern
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(clean)) !== null) {
      const matchText = match[0];
      const matchIndex = match.index;

      // Find parent sentence for contextual verification
      const parentSentence =
        sentences.find((s) => matchIndex >= s.start && matchIndex <= s.end)?.text || clean;

      // Run contextual validator if defined
      if (rule.validateContext) {
        const isValid = rule.validateContext(match, clean, parentSentence);
        if (!isValid) {
          continue; // Contextual verifier rejected false positive
        }
      }

      const suggestion = rule.getReplacement(match, clean);
      const explanation = rule.getExplanation(match, isSpanish);

      foundIssues.push({
        id: `minti-${rule.id}-${counter++}`,
        original: matchText,
        suggestion,
        replacement: suggestion,
        category: rule.category,
        explanation,
        reason: explanation,
        confidence: rule.confidence,
        severity: rule.severity,
        start: matchIndex,
        end: matchIndex + matchText.length,
      });
    }
  }

  return foundIssues;
}

// -----------------------------------------------------------------------------
// CONFIDENCE & FALSE POSITIVE FILTERING
// -----------------------------------------------------------------------------

/**
 * Filters out low-confidence suggestions (< 0.70) and validates edge cases:
 * - Issues with confidence < 0.70 are ignored/excluded
 * - Issues with confidence 0.70 - 0.89 are presented as 'Possible issues' (confidenceTier: 'possible_issue')
 * - Issues with confidence >= 0.90 are presented as direct corrections (confidenceTier: 'direct_correction')
 * - Prevents corrupting academic citations like "(Smith et al., 2023)"
 * - Prevents flagging valid academic phrases like "final result" or "every single participant"
 */
export function filterAndValidateIssues(
  issues: StructuredWritingIssue[],
  fullText: string,
  isSpanish: boolean = false
): StructuredWritingIssue[] {
  const result: StructuredWritingIssue[] = [];

  for (const issue of issues) {
    // 1. Confidence Policy Threshold: Filter out anything below 0.70
    if (typeof issue.confidence !== 'number' || issue.confidence < 0.7) {
      continue;
    }

    // 2. Protect Academic Citations, URLs, and Formulae
    const orig = issue.original;
    if (/\((?:19|20)\d{2}|(?:et\s+al\.)|(?:doi\.org)|https?:\/\//i.test(orig)) {
      continue;
    }

    // 3. Negative Guard: Protect Valid Idiomatic Phrasing
    if (
      /\bevery\s+single\s+(participant|student|subject|case|sample|observation)\b/i.test(orig) ||
      (/\b(the\s+final\s+result|final\s+conclusion)\s+(was|is|remains)\b/i.test(fullText) &&
        issue.category === 'redundancy')
    ) {
      continue;
    }

    // 4. Do not flag correct academic standard sentence "He goes to university every day."
    if (/goes\s+to\s+university/i.test(orig) && issue.category !== 'spelling') {
      continue;
    }

    // 5. Threshold-based tier assignment
    const confidenceTier: 'direct_correction' | 'possible_issue' =
      issue.confidence >= 0.9 ? 'direct_correction' : 'possible_issue';

    const presentation_label =
      confidenceTier === 'direct_correction'
        ? isSpanish
          ? 'Corrección Directa'
          : 'Direct Correction'
        : isSpanish
        ? 'Posible Observación'
        : 'Possible Issue';

    result.push({
      ...issue,
      confidenceTier,
      confidence_tier: confidenceTier,
      presentation_label,
    });
  }

  return result;
}

/**
 * Multi-Stage Grammar Intelligence Pipeline:
 * Stage 1: Language Detection (en, es, mixed) with full UTF-8 integrity
 * Stage 2: Deterministic Linguistic Checks
 * Stage 3: Contextual Verification & Negative Guards
 * Stage 4: Confidence Filtering (discard <0.70, 0.70-0.89 possible issue, >=0.90 direct correction) & Deduplication
 */
export function runMultiStageWritingPipeline(
  text: string,
  options: {
    languageContext?: 'en' | 'es' | 'mixed';
    workMode?: string;
    isSpanish?: boolean;
  } = {}
): WritingAnalysisResponse {
  if (!text || text.trim().length === 0) {
    return {
      status: 'success',
      language: (options.languageContext as DetectedLanguage) || 'en',
      issues: [],
      suggestions: [],
    };
  }

  // Stage 1: Language Detection
  const langResult = detectDocumentLanguage(text, options.languageContext);
  const detectedLang = langResult.detected_language;
  const isSpanish = options.isSpanish ?? (detectedLang === 'es');

  // Stage 2: Deterministic Checks
  const rawHeuristics = runDeterministicGrammarScanner(text, detectedLang);

  // Stage 3: Contextual Verification & Negative Guards
  const validated = filterAndValidateIssues(rawHeuristics, text, isSpanish);

  // Stage 4: Confidence Filtering & Deduplication
  const finalIssues = deduplicateAndMergeIssues(validated, text);

  return {
    status: 'success',
    language: detectedLang,
    issues: finalIssues,
    suggestions: finalIssues,
  };
}
