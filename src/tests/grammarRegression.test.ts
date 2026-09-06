// Formal Regression Test Suite for MINTI Grammar & Writing Engine
// Validates deterministic linguistic rules, contextual false-positive filters,
// language detection, confidence tiers, and UTF-8 handling.

import {
  runDeterministicGrammarScanner,
  filterAndValidateIssues,
  deduplicateAndMergeIssues,
  runMultiStageWritingPipeline,
} from '../lib/writingEngine';
import { detectDocumentLanguage } from '../lib/languageDetector';

interface TestCaseResult {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  details?: string;
}

const testResults: TestCaseResult[] = [];

function assert(condition: boolean, name: string, expected: string, actual: string, details?: string) {
  testResults.push({
    name,
    passed: condition,
    expected,
    actual,
    details,
  });
  if (condition) {
    console.log(`  ✓ PASS: ${name}`);
  } else {
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`    Expected: ${expected}`);
    console.error(`    Actual:   ${actual}`);
    if (details) console.error(`    Details:  ${details}`);
  }
}

console.log('========================================================================');
console.log('MINTI GRAMMAR & WRITING ENGINE: FORMAL REGRESSION TEST SUITE');
console.log('========================================================================\n');

// -----------------------------------------------------------------------------
// TEST CASE 1 (MANDATORY REGRESSION): "You can contact me at any moment / any time."
// -----------------------------------------------------------------------------
console.log('1. Testing Mandatory Redundancy Regression: "at any moment / any time"');
{
  const input = 'You can contact me at any moment / any time.';
  const pipelineOutput = runMultiStageWritingPipeline(input);

  const redundancyIssue = pipelineOutput.issues.find(
    (iss) => iss.category === 'redundancy' || /moment.*time|time.*moment/i.test(iss.original)
  );

  assert(
    !!redundancyIssue,
    'Detects redundant modifier "at any moment / any time"',
    'Should identify redundancy issue in single predicate',
    redundancyIssue ? `Found issue: "${redundancyIssue.original}"` : 'No redundancy issue detected'
  );

  if (redundancyIssue) {
    assert(
      redundancyIssue.confidence >= 0.9,
      'Confidence score is >= 0.90 for direct correction',
      '>= 0.90',
      `${redundancyIssue.confidence}`
    );

    assert(
      redundancyIssue.confidenceTier === 'direct_correction',
      'Classified under "direct_correction" confidence tier',
      'direct_correction',
      `${redundancyIssue.confidenceTier}`
    );

    assert(
      redundancyIssue.replacement.toLowerCase().includes('at any time') ||
        redundancyIssue.suggestion.toLowerCase().includes('at any time'),
      'Proposes academic replacement without redundant duplication',
      'contains "at any time"',
      `"${redundancyIssue.replacement}"`
    );
  }
}

// -----------------------------------------------------------------------------
// TEST CASE 2: Contextual False-Positive Rejection (Separate Clauses with "while")
// -----------------------------------------------------------------------------
console.log('\n2. Testing Contextual Redundancy False-Positive Rejection');
{
  const complexSentence =
    'At any moment, the server could fail, while researchers may intervene at any time.';
  const scannerOutput = runDeterministicGrammarScanner(complexSentence, 'en');

  const falsePositive = scannerOutput.find(
    (iss) => iss.id === 'minti-en-redundancy-any-moment-any-time'
  );

  assert(
    !falsePositive,
    'Does NOT flag distinct clauses separated by contrasting conjunction "while"',
    'False positive should be rejected by contextual verifier',
    falsePositive ? `Incorrectly flagged: "${falsePositive.original}"` : 'Correctly rejected false positive'
  );
}

// -----------------------------------------------------------------------------
// TEST CASE 3: English Subject-Verb Agreement
// -----------------------------------------------------------------------------
console.log('\n3. Testing English Subject-Verb Agreement');
{
  const input = 'She go to the university laboratory every morning.';
  const pipelineOutput = runMultiStageWritingPipeline(input);

  const agreementIssue = pipelineOutput.issues.find((iss) => iss.category === 'agreement');

  assert(
    !!agreementIssue && /go/i.test(agreementIssue.original),
    'Detects 3rd-person singular agreement error ("She go")',
    'Should flag "She go" -> "She goes"',
    agreementIssue ? `Found: "${agreementIssue.original}" -> "${agreementIssue.replacement}"` : 'Not detected'
  );

  if (agreementIssue) {
    assert(
      agreementIssue.confidence >= 0.9,
      'Grammar agreement error has high confidence (>= 0.90)',
      '>= 0.90',
      `${agreementIssue.confidence}`
    );
  }
}

// -----------------------------------------------------------------------------
// TEST CASE 4: Spanish UTF-8 Integrity, Missing Accents & Agreement
// -----------------------------------------------------------------------------
console.log('\n4. Testing Spanish Language UTF-8 Integrity & Missing Accents');
{
  const spanishInput = 'Los estudiante analiza la hipotesis de investigacion cientifica.';
  const langDetection = detectDocumentLanguage(spanishInput);

  assert(
    langDetection.detected_language === 'es',
    'Detects Spanish document language accurately',
    'es',
    langDetection.detected_language
  );

  const pipelineOutput = runMultiStageWritingPipeline(spanishInput, { languageContext: 'es', isSpanish: true });

  const missingAccent = pipelineOutput.issues.find(
    (iss) => iss.original.toLowerCase() === 'hipotesis' || iss.original.toLowerCase() === 'investigacion'
  );

  assert(
    !!missingAccent,
    'Identifies missing Spanish diacritical accents (hipótesis / investigación)',
    'Should flag unaccented academic noun',
    missingAccent ? `Found: "${missingAccent.original}" -> "${missingAccent.replacement}"` : 'Not detected'
  );
}

// -----------------------------------------------------------------------------
// TEST CASE 5: Confidence Filtering (< 0.70 Ignored, 0.70-0.89 Possible, >= 0.90 Direct)
// -----------------------------------------------------------------------------
console.log('\n5. Testing Confidence Threshold Policy Filtering');
{
  const mockIssues: any[] = [
    {
      id: 'test-low',
      original: 'uncertain phrasing',
      suggestion: 'phrasing',
      replacement: 'phrasing',
      category: 'style',
      explanation: 'Low confidence suggestion',
      reason: 'Low confidence suggestion',
      confidence: 0.55,
      severity: 'low',
    },
    {
      id: 'test-mid',
      original: 'preliminary observation',
      suggestion: 'initial observation',
      replacement: 'initial observation',
      category: 'word_choice',
      explanation: 'Moderate clarity observation',
      reason: 'Moderate clarity observation',
      confidence: 0.78,
      severity: 'medium',
    },
    {
      id: 'test-high',
      original: 'he have',
      suggestion: 'he has',
      replacement: 'he has',
      category: 'agreement',
      explanation: 'Subject-verb agreement error',
      reason: 'Subject-verb agreement error',
      confidence: 0.97,
      severity: 'high',
    },
  ];

  const filtered = filterAndValidateIssues(mockIssues, 'he have preliminary observation uncertain phrasing');

  assert(
    filtered.length === 2,
    'Filters out issues with confidence < 0.70 (55% discarded)',
    '2 remaining issues',
    `${filtered.length} remaining issues`
  );

  const midIssue = filtered.find((i) => i.id === 'test-mid');
  assert(
    midIssue?.confidenceTier === 'possible_issue',
    'Classifies 0.70-0.89 confidence as "possible_issue"',
    'possible_issue',
    `${midIssue?.confidenceTier}`
  );

  const highIssue = filtered.find((i) => i.id === 'test-high');
  assert(
    highIssue?.confidenceTier === 'direct_correction',
    'Classifies >= 0.90 confidence as "direct_correction"',
    'direct_correction',
    `${highIssue?.confidenceTier}`
  );
}

// -----------------------------------------------------------------------------
// TEST SUMMARY & METRICS
// -----------------------------------------------------------------------------
console.log('\n========================================================================');
const total = testResults.length;
const passed = testResults.filter((r) => r.passed).length;
const failed = total - passed;
const precisionScore = total > 0 ? ((passed / total) * 100).toFixed(1) : '100.0';

console.log(`TEST SUMMARY: ${passed}/${total} PASSED (${precisionScore}% Verification Score)`);
if (failed > 0) {
  console.error(`WARNING: ${failed} test(s) failed.`);
  process.exit(1);
} else {
  console.log('ALL GRAMMAR & PRECISION REGRESSION TESTS PASSED SUCCESSFULLY.\n');
}
