// Comprehensive Grammar, Writing Analysis & Redundancy Regression Test Suite for MINTI
// Evaluates English, Spanish, Mixed-Language, and Negative (False-Positive) Test Cases

import { detectDocumentLanguage } from '../src/lib/languageDetector';
import {
  runDeterministicGrammarScanner,
  filterAndValidateIssues,
  deduplicateAndMergeIssues,
} from '../src/lib/writingEngine';

interface TestCase {
  id: string;
  name: string;
  text: string;
  expectedLanguage?: 'en' | 'es' | 'mixed';
  expectedCategory?: string;
  expectedIssueSubstring?: string;
  shouldHaveErrors: boolean; // false for negative tests (false positive checks)
  description: string;
}

const REGRESSION_SUITE: TestCase[] = [
  // ===========================================================================
  // 1. REDUNDANCY & CORE USER REGRESSION CASES
  // ===========================================================================
  {
    id: 'RED-01',
    name: 'Redundancy: at any moment at any time',
    text: 'You can contact me at any moment at any time.',
    expectedLanguage: 'en',
    expectedCategory: 'redundancy',
    expectedIssueSubstring: 'at any moment at any time',
    shouldHaveErrors: true,
    description: 'Must flag consecutive duplicate temporal modifiers on the same clause as redundant.',
  },
  {
    id: 'RED-02-NEG',
    name: 'Negative Test: Distinct Syntactic Scope with "while"',
    text: 'At any moment, the system could fail, while researchers may intervene at any time during the experiment.',
    expectedLanguage: 'en',
    shouldHaveErrors: false,
    description: 'MUST NOT flag "at any moment" and "at any time" when they modify separate clauses separated by "while".',
  },
  {
    id: 'RED-03',
    name: 'Redundancy: advance planning',
    text: 'Advance planning is necessary for conducting rigorous laboratory experiments.',
    expectedLanguage: 'en',
    expectedCategory: 'redundancy',
    expectedIssueSubstring: 'advance planning',
    shouldHaveErrors: true,
    description: 'Must flag "advance planning" as redundant in academic prose.',
  },
  {
    id: 'RED-04',
    name: 'Redundancy: completely finished',
    text: 'The data collection was completely finished before the analysis began.',
    expectedLanguage: 'en',
    expectedCategory: 'redundancy',
    expectedIssueSubstring: 'completely finished',
    shouldHaveErrors: true,
    description: 'Must flag "completely finished" as redundant.',
  },
  {
    id: 'RED-05',
    name: 'Redundancy: repeat again',
    text: 'We had to repeat again the measurements after the sensor calibrated.',
    expectedLanguage: 'en',
    expectedCategory: 'redundancy',
    expectedIssueSubstring: 'repeat again',
    shouldHaveErrors: true,
    description: 'Must flag "repeat again" as redundant.',
  },
  {
    id: 'RED-06-NEG',
    name: 'Negative Test: Valid Idiomatic Survey Formulation',
    text: 'Every single participant completed the survey in the designated quiet room.',
    expectedLanguage: 'en',
    shouldHaveErrors: false,
    description: 'MUST NOT flag "every single participant" as redundant; it is standard emphatic academic usage.',
  },
  {
    id: 'RED-07-NEG',
    name: 'Negative Test: Scientific Final Result with Citation',
    text: 'The final result was consistent with the initial hypothesis (Smith et al., 2023).',
    expectedLanguage: 'en',
    shouldHaveErrors: false,
    description: 'MUST NOT corrupt citations or flag "final result" in scientific context.',
  },
  {
    id: 'RED-08-ES',
    name: 'Spanish Pleonasm: subir arriba y erario público',
    text: 'Los auditores van a subir arriba para fiscalizar el erario público.',
    expectedLanguage: 'es',
    expectedCategory: 'redundancy',
    expectedIssueSubstring: 'subir arriba',
    shouldHaveErrors: true,
    description: 'Must flag "subir arriba" and "erario público" as pleonasms in Spanish.',
  },
  {
    id: 'RED-09-ES',
    name: 'Spanish Pleonasm: lapso de tiempo y testigo presencial',
    text: 'En este lapso de tiempo, el testigo presencial declaró ante el tribunal.',
    expectedLanguage: 'es',
    expectedCategory: 'redundancy',
    expectedIssueSubstring: 'lapso de tiempo',
    shouldHaveErrors: true,
    description: 'Must flag "lapso de tiempo" and "testigo presencial".',
  },

  // ===========================================================================
  // 2. ENGLISH GRAMMAR & AGREEMENT
  // ===========================================================================
  {
    id: 'ENG-AGR-01',
    name: 'English Subject-Verb Agreement: She go',
    text: 'She go to the university library every morning.',
    expectedLanguage: 'en',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'she go',
    shouldHaveErrors: true,
    description: 'Must detect 3rd person singular subject-verb mismatch.',
  },
  {
    id: 'ENG-AGR-02',
    name: 'English Subject-Verb Agreement: The students was',
    text: 'The students was preparing their final presentations.',
    expectedLanguage: 'en',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'the students was',
    shouldHaveErrors: true,
    description: 'Must detect plural noun with singular "was".',
  },
  {
    id: 'ENG-AGR-03',
    name: 'English Existential Concordance: There is many',
    text: 'There is many factors contributing to algorithmic bias.',
    expectedLanguage: 'en',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'there is many',
    shouldHaveErrors: true,
    description: 'Must detect "there is" modifying plural noun.',
  },
  {
    id: 'ENG-AGR-04',
    name: 'English Demonstrative Agreement: This make',
    text: 'This make us re-evaluate our foundational hypotheses.',
    expectedLanguage: 'en',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'this make',
    shouldHaveErrors: true,
    description: 'Must detect singular demonstrative "this" with plural verb form.',
  },
  {
    id: 'ENG-NEG-01',
    name: 'Negative Test: Standard Grammatically Correct English Sentence',
    text: 'He goes to university every day to conduct research in bioinformatics.',
    expectedLanguage: 'en',
    shouldHaveErrors: false,
    description: 'MUST NOT flag correct 3rd person singular agreement.',
  },
  {
    id: 'ENG-NEG-02',
    name: 'Negative Test: Subjunctive "if she were"',
    text: 'If she were the principal investigator, the protocol would differ.',
    expectedLanguage: 'en',
    shouldHaveErrors: false,
    description: 'MUST NOT flag subjunctive "if she were" as an agreement error.',
  },
  {
    id: 'ENG-GRM-01',
    name: 'English Double Negative: do not know nothing',
    text: 'The novices do not know nothing about statistical sampling.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'do not know nothing',
    shouldHaveErrors: true,
    description: 'Must detect double negative in academic register.',
  },
  {
    id: 'ENG-GRM-02',
    name: 'English Double Comparative: more faster',
    text: 'The revised neural network is more faster at image recognition.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'more faster',
    shouldHaveErrors: true,
    description: 'Must detect double comparative "more faster".',
  },
  {
    id: 'ENG-GRM-03',
    name: 'English Verb Form: have went',
    text: 'All participants have went through the briefing session.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'have went',
    shouldHaveErrors: true,
    description: 'Must detect simple past "went" used with auxiliary "have".',
  },
  {
    id: 'ENG-GRM-04',
    name: 'English Verb Form: did not wrote',
    text: 'The author did not wrote the conclusion section.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'did not wrote',
    shouldHaveErrors: true,
    description: 'Must detect past auxiliary "did" followed by past tense verb.',
  },
  {
    id: 'ENG-GRM-05',
    name: 'English Missing Dummy Subject: maybe is bad',
    text: 'Maybe is bad for education when students rely exclusively on automated prompts.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'maybe is bad',
    shouldHaveErrors: true,
    description: 'Must detect missing dummy subject "it".',
  },
  {
    id: 'ENG-ART-01',
    name: 'English Article Error: a academic experiment',
    text: 'We conducted a academic experiment on memory retention.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'a academic',
    shouldHaveErrors: true,
    description: 'Must detect "a" before vowel sound.',
  },
  {
    id: 'ENG-PREP-01',
    name: 'English Preposition Error: depend of',
    text: 'The validity of the test depends of the sample size.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'depends of',
    shouldHaveErrors: true,
    description: 'Must correct "depends of" to "depends on".',
  },
  {
    id: 'ENG-PREP-02',
    name: 'English Preposition Error: interested on',
    text: 'The research group is interested on machine translation.',
    expectedLanguage: 'en',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'interested on',
    shouldHaveErrors: true,
    description: 'Must correct "interested on" to "interested in".',
  },
  {
    id: 'ENG-SPL-01',
    name: 'English Academic Misspellings: inteligence and evidens',
    text: 'Artificial inteligence needs strong empirical evidens.',
    expectedLanguage: 'en',
    expectedCategory: 'spelling',
    expectedIssueSubstring: 'inteligence',
    shouldHaveErrors: true,
    description: 'Must catch common typographical misspellings.',
  },

  // ===========================================================================
  // 3. SPANISH GRAMMAR, AGREEMENT & ACCENTUATION
  // ===========================================================================
  {
    id: 'ESP-AGR-01',
    name: 'Spanish Concordance: Los estudiante usa',
    text: 'Los estudiante usa la inteligencia artificial para escribir sus tareas.',
    expectedLanguage: 'es',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'Los estudiante usa',
    shouldHaveErrors: true,
    description: 'Must flag both noun-determiner number discord and subject-verb discord.',
  },
  {
    id: 'ESP-AGR-02',
    name: 'Spanish Person Agreement: Yo tiene',
    text: 'Yo tiene una hipótesis sobre el aprendizaje autónomo.',
    expectedLanguage: 'es',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'Yo tiene',
    shouldHaveErrors: true,
    description: 'Must flag 1st person singular "yo" with 3rd person verb "tiene".',
  },
  {
    id: 'ESP-AGR-03',
    name: 'Spanish Gender Agreement: La problema',
    text: 'La problema central de la investigación reside en la metodología.',
    expectedLanguage: 'es',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'la problema',
    shouldHaveErrors: true,
    description: 'Must flag masculine Greek-root noun "problema" with feminine article "la".',
  },
  {
    id: 'ESP-AGR-04',
    name: 'Spanish Demonstrative Gender: Este investigación',
    text: 'Este investigación evalúa el impacto epistemológico de los modelos generativos.',
    expectedLanguage: 'es',
    expectedCategory: 'agreement',
    expectedIssueSubstring: 'este investigación',
    shouldHaveErrors: true,
    description: 'Must flag feminine noun "investigación" with masculine demonstrative "este".',
  },
  {
    id: 'ESP-HAB-01',
    name: 'Spanish Impersonal Haber: Hubieron problemas',
    text: 'Hubieron varios desacuerdos entre los investigadores del comité.',
    expectedLanguage: 'es',
    expectedCategory: 'grammar',
    expectedIssueSubstring: 'hubieron varios',
    shouldHaveErrors: true,
    description: 'Must flag pluralized impersonal haber "hubieron" (should be "hubo").',
  },
  {
    id: 'ESP-ACC-01',
    name: 'Spanish Academic Accents: tambien, conclusion, hipotesis, analisis',
    text: 'Tambien llegamos a una conclusion basada en la hipotesis del analisis epistemico.',
    expectedLanguage: 'es',
    expectedCategory: 'spelling',
    expectedIssueSubstring: 'tambien',
    shouldHaveErrors: true,
    description: 'Must catch missing tildes on academic keywords.',
  },
  {
    id: 'ESP-SYN-01',
    name: 'Spanish Academic Syntax: en base a',
    text: 'El marco teórico fue formulado en base a los principios de Piaget.',
    expectedLanguage: 'es',
    expectedCategory: 'word_choice',
    expectedIssueSubstring: 'en base a',
    shouldHaveErrors: true,
    description: 'Must recommend "con base en" or "a partir de" according to RAE standard.',
  },
  {
    id: 'ESP-NEG-01',
    name: 'Negative Test: Flawless Academic Spanish Prose',
    text: 'La tecnología puede ayudar a los estudiantes, pero también puede crear dependencia si no se ejercita el pensamiento crítico.',
    expectedLanguage: 'es',
    shouldHaveErrors: false,
    description: 'MUST NOT flag correct Spanish sentences containing complex contrastive clauses.',
  },

  // ===========================================================================
  // 4. MIXED LANGUAGE & CODE-SWITCHING
  // ===========================================================================
  {
    id: 'MIX-01',
    name: 'Mixed Language Detection: English + Spanish Clauses',
    text: 'Artificial intelligence can help students improve their writing, pero depender demasiado de ella puede reducir la práctica independiente.',
    expectedLanguage: 'mixed',
    shouldHaveErrors: false,
    description: 'Must recognize mixed bilingual composition and respect valid clauses in both languages without destroying text.',
  },
  {
    id: 'MIX-02-CS',
    name: 'Unintentional Code-Switching: hacer the homework in English context',
    text: 'Students are spending three hours to hacer the homework every evening.',
    expectedCategory: 'code_switching',
    expectedIssueSubstring: 'hacer the homework',
    shouldHaveErrors: true,
    description: 'Must flag unintentional Spanish verb phrase inside English sentence.',
  },
  {
    id: 'MIX-03-CS',
    name: 'Unintentional Code-Switching: very aburrido',
    text: 'The repetitive mechanical drills felt very aburrido to the participants.',
    expectedCategory: 'code_switching',
    expectedIssueSubstring: 'very aburrido',
    shouldHaveErrors: true,
    description: 'Must flag Spanish adjective inserted in English sentence.',
  },
];

export function runGrammarRegressionSuite(): {
  total: number;
  passed: number;
  failed: number;
  breakdown: Record<string, { total: number; passed: number; failed: number }>;
  falsePositives: number;
  falseNegatives: number;
  details: Array<{ id: string; name: string; status: 'PASS' | 'FAIL'; note?: string }>;
} {
  let passedCount = 0;
  let failedCount = 0;
  let falsePositives = 0;
  let falseNegatives = 0;

  const breakdown: Record<string, { total: number; passed: number; failed: number }> = {
    redundancy: { total: 0, passed: 0, failed: 0 },
    grammar: { total: 0, passed: 0, failed: 0 },
    agreement: { total: 0, passed: 0, failed: 0 },
    spelling: { total: 0, passed: 0, failed: 0 },
    spanish: { total: 0, passed: 0, failed: 0 },
    mixed_and_codeswitching: { total: 0, passed: 0, failed: 0 },
    negative_tests: { total: 0, passed: 0, failed: 0 },
  };

  const details: Array<{ id: string; name: string; status: 'PASS' | 'FAIL'; note?: string }> = [];

  for (const test of REGRESSION_SUITE) {
    // 1. Language Detection Check
    const langResult = detectDocumentLanguage(test.text);
    const rawIssues = runDeterministicGrammarScanner(test.text, langResult.detected_language);
    const validated = filterAndValidateIssues(rawIssues, test.text);
    const issues = deduplicateAndMergeIssues(validated, test.text);

    // Grouping
    const isNegative = !test.shouldHaveErrors;
    const groupKey = isNegative
      ? 'negative_tests'
      : test.id.startsWith('RED')
      ? 'redundancy'
      : test.id.startsWith('ESP')
      ? 'spanish'
      : test.id.startsWith('ENG-AGR')
      ? 'agreement'
      : test.id.startsWith('MIX')
      ? 'mixed_and_codeswitching'
      : 'grammar';

    if (!breakdown[groupKey]) {
      breakdown[groupKey] = { total: 0, passed: 0, failed: 0 };
    }
    breakdown[groupKey].total++;

    if (test.expectedLanguage && langResult.detected_language !== test.expectedLanguage) {
      // Language detection check
      if (test.expectedLanguage === 'mixed' && !langResult.is_mixed_language) {
        failedCount++;
        breakdown[groupKey].failed++;
        details.push({
          id: test.id,
          name: test.name,
          status: 'FAIL',
          note: `Language detection mismatch: expected ${test.expectedLanguage}, got ${langResult.detected_language}`,
        });
        continue;
      }
    }

    if (isNegative) {
      // Negative Test: Should NOT produce any errors
      if (issues.length === 0) {
        passedCount++;
        breakdown[groupKey].passed++;
        details.push({ id: test.id, name: test.name, status: 'PASS' });
      } else {
        failedCount++;
        falsePositives++;
        breakdown[groupKey].failed++;
        details.push({
          id: test.id,
          name: test.name,
          status: 'FAIL',
          note: `False Positive: Flagged ${issues.length} false issue(s): "${issues.map((i) => i.original).join(', ')}"`,
        });
      }
    } else {
      // Positive Test: MUST produce expected error
      if (issues.length === 0) {
        failedCount++;
        falseNegatives++;
        breakdown[groupKey].failed++;
        details.push({
          id: test.id,
          name: test.name,
          status: 'FAIL',
          note: `False Negative: Failed to detect expected error: "${test.expectedIssueSubstring || test.expectedCategory}"`,
        });
      } else {
        // Verify category and substring if specified
        let matches = true;
        let note = '';

        if (test.expectedIssueSubstring) {
          const foundSubstring = issues.some((iss) =>
            iss.original.toLowerCase().includes(test.expectedIssueSubstring!.toLowerCase())
          );
          if (!foundSubstring) {
            matches = false;
            note = `Found issues, but none matched substring "${test.expectedIssueSubstring}". Detected: [${issues.map((i) => i.original).join(', ')}]`;
          }
        }

        if (test.expectedCategory) {
          const foundCategory = issues.some(
            (iss) => iss.category === test.expectedCategory
          );
          if (!foundCategory && matches) {
            // Check if related category
            const hasRelated = issues.some((iss) =>
              (test.expectedCategory === 'redundancy' && iss.category === 'redundancy') ||
              (test.expectedCategory === 'agreement' && (iss.category === 'agreement' || iss.category === 'grammar')) ||
              (test.expectedCategory === 'grammar' && (iss.category === 'grammar' || iss.category === 'agreement')) ||
              (test.expectedCategory === 'spelling' && iss.category === 'spelling')
            );
            if (!hasRelated) {
              matches = false;
              note = `Category mismatch: expected "${test.expectedCategory}", got "${issues.map((i) => i.category).join(', ')}"`;
            }
          }
        }

        if (matches) {
          passedCount++;
          breakdown[groupKey].passed++;
          details.push({ id: test.id, name: test.name, status: 'PASS' });
        } else {
          failedCount++;
          breakdown[groupKey].failed++;
          details.push({ id: test.id, name: test.name, status: 'FAIL', note });
        }
      }
    }
  }

  return {
    total: REGRESSION_SUITE.length,
    passed: passedCount,
    failed: failedCount,
    breakdown,
    falsePositives,
    falseNegatives,
    details,
  };
}

// Standalone CLI runner
if (process.argv[1] && process.argv[1].includes('verify-grammar-regression')) {
  console.log('===============================================================');
  console.log('MINTI WRITING & GRAMMAR INTELLIGENCE REGRESSION TEST SUITE');
  console.log('===============================================================\n');

  const results = runGrammarRegressionSuite();

  console.log(`TOTAL TESTS: ${results.total}`);
  console.log(`PASSED:      ${results.passed}`);
  console.log(`FAILED:      ${results.failed}`);
  console.log(`FALSE POSITIVES: ${results.falsePositives}`);
  console.log(`FALSE NEGATIVES: ${results.falseNegatives}\n`);

  console.log('--- CATEGORY BREAKDOWN ---');
  for (const [cat, stats] of Object.entries(results.breakdown)) {
    const pct = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;
    console.log(`- ${cat.padEnd(25)}: ${stats.passed}/${stats.total} (${pct}%)`);
  }

  console.log('\n--- DETAILED TEST EXECUTION ---');
  for (const item of results.details) {
    const symbol = item.status === 'PASS' ? '✅ PASS' : '❌ FAIL';
    console.log(`${symbol} [${item.id}] ${item.name}`);
    if (item.note) {
      console.log(`   └─ ${item.note}`);
    }
  }

  console.log('\n===============================================================');
  if (results.failed === 0) {
    console.log('✨ ALL WRITING & GRAMMAR REGRESSION TESTS PASSED (100%)');
    console.log('===============================================================');
    process.exit(0);
  } else {
    console.error(`💥 ${results.failed} TEST(S) FAILED`);
    console.log('===============================================================');
    process.exit(1);
  }
}
