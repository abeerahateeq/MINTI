// =============================================================================
// REASONING ASSESSMENT & GROWTH ENGINE: FORMAL UNIT & REGRESSION TEST SUITE
// =============================================================================
// Validates:
// 1. Transparent 4-tier scale (Emerging, Developing, Proficient, Strong)
// 2. Explainable "Why MINTI detected this" grounded in text
// 3. Targeted 1-2 actionable next steps
// 4. Evidence of Growth view generation
// 5. Dialectic Rigor breakdown connection
// 6. Longitudinal trend handling (< 2 sessions vs >= 2 sessions, no fabricated data)
// 7. Non-judgmental language adherence (no claims about permanent ability/IQ)
// 8. Educator aggregated overview generation

import {
  evaluateReasoningProcess,
  computeLongitudinalTrends,
  generateEducatorClassOverview,
  scoreToLevel,
  levelToLabel,
  generateTargetedNextSteps,
  ASSESSMENT_TOPIC_TEMPLATES,
} from '../lib/reasoningAssessmentEngine';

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
console.log('MINTI REASONING ASSESSMENT ENGINE: FORMAL REGRESSION TEST SUITE');
console.log('========================================================================\n');

// -----------------------------------------------------------------------------
// TEST 1: 4-Tier Progression Scale Mapping
// -----------------------------------------------------------------------------
console.log('1. Testing 4-tier progression scale mapping');
{
  assert(scoreToLevel(90) === 'strong', 'Maps score 90 to strong', 'strong', scoreToLevel(90));
  assert(scoreToLevel(70) === 'proficient', 'Maps score 70 to proficient', 'proficient', scoreToLevel(70));
  assert(scoreToLevel(50) === 'developing', 'Maps score 50 to developing', 'developing', scoreToLevel(50));
  assert(scoreToLevel(30) === 'emerging', 'Maps score 30 to emerging', 'emerging', scoreToLevel(30));

  assert(levelToLabel('strong', 'en') === 'Strong', 'Label strong EN', 'Strong', levelToLabel('strong', 'en'));
  assert(levelToLabel('strong', 'es') === 'Sólido', 'Label strong ES', 'Sólido', levelToLabel('strong', 'es'));
  assert(levelToLabel('developing', 'es') === 'En Desarrollo', 'Label developing ES', 'En Desarrollo', levelToLabel('developing', 'es'));
}

// -----------------------------------------------------------------------------
// TEST 2: Observable Reasoning Process Evaluation & "Why" Explanations
// -----------------------------------------------------------------------------
console.log('\n2. Testing Reasoning Process Evaluation & Explainability');
{
  const assessment = evaluateReasoningProcess({
    draftText: 'AI tools should not be permitted in exams because students rely on them instead of thinking.',
    earlierText: 'AI tools are bad.',
    socraticHistory: [
      {
        stage: 'clarify',
        question: 'What specific mechanism makes reliance on AI reduce independent thinking?',
        answer: 'When students receive immediate full-sentence answers, they skip the cognitive struggle needed to synthesize concepts.',
      },
      {
        stage: 'challenge',
        question: 'Could AI be used formatively to interrogate ideas rather than ghostwrite answers?',
        answer: 'However, critics argue that Socratic AI scaffolds learning. Yet unguided usage frequently leads to unexamined acceptance of generated premises.',
      },
    ],
    issueType: 'premise_clarity',
    language: 'en',
  });

  assert(
    !!assessment.dimensions.claimClarity,
    'Produces Claim Clarity dimension',
    'defined',
    assessment.dimensions.claimClarity ? 'defined' : 'undefined'
  );

  assert(
    assessment.dimensions.claimClarity.whyDetected.length > 10,
    'Produces explainable "Why MINTI detected this" for Claim Clarity',
    'Length > 10',
    assessment.dimensions.claimClarity.whyDetected
  );

  assert(
    assessment.dimensions.counterargumentConsideration.level === 'strong' ||
      assessment.dimensions.counterargumentConsideration.level === 'proficient',
    'Detects counterargument consideration in student response',
    'proficient or strong',
    assessment.dimensions.counterargumentConsideration.level
  );

  assert(
    assessment.nextSteps.length >= 1 && assessment.nextSteps.length <= 2,
    'Provides exactly 1-2 targeted next steps',
    '1 or 2 steps',
    `${assessment.nextSteps.length} steps`
  );

  assert(
    assessment.rigorBreakdown.premiseCoherence > 0 && assessment.rigorBreakdown.evidenceBacking > 0,
    'Connects Dialectic Rigor Score to 5 specific underlying dimensions',
    'Valid dimension breakdown',
    JSON.stringify(assessment.rigorBreakdown)
  );
}

// -----------------------------------------------------------------------------
// TEST 3: Evidence of Growth Grounded in Real Learner Interactions
// -----------------------------------------------------------------------------
console.log('\n3. Testing Evidence of Growth View');
{
  const earlierText = 'Carbon taxes are good because pollution is harmful.';
  const revisedDraft = 'Revenue-neutral carbon dividends provide an equitable market incentive because distributing fossil fuel fees back to households offsets regressive energy costs while penalizing carbon intensity.';
  
  const assessment = evaluateReasoningProcess({
    draftText: revisedDraft,
    earlierText,
    socraticHistory: [
      {
        stage: 'clarify',
        question: 'How do carbon dividends protect low-income consumers?',
        answer: 'By returning 100% of collected carbon fees equally as lump-sum payments to all households.',
      },
    ],
    language: 'en',
  });

  assert(
    assessment.earlierReasoning.includes('Carbon taxes are good'),
    'Grounds earlier reasoning in original draft',
    'Contains original premise',
    assessment.earlierReasoning
  );

  assert(
    assessment.revisedReasoning.includes('Revenue-neutral carbon dividends'),
    'Grounds revised reasoning in updated manuscript',
    'Contains revised thesis',
    assessment.revisedReasoning
  );

  assert(
    assessment.observedChange.length > 20,
    'Generates substantive observed change note',
    'Length > 20',
    assessment.observedChange
  );
}

// -----------------------------------------------------------------------------
// TEST 4: Cognitive Trajectory & Longitudinal Trend Rules (NO FAKE PROGRESS)
// -----------------------------------------------------------------------------
console.log('\n4. Testing Longitudinal Trend Calculation (Handling < 2 sessions vs >= 2 sessions)');
{
  // Test case A: Only 1 session exists -> Must NOT fabricate trends
  const singleSession = [
    evaluateReasoningProcess({
      draftText: 'A preliminary thought on climate economics.',
      socraticHistory: [],
      language: 'en',
    }),
  ];

  const singleResult = computeLongitudinalTrends(singleSession, 'en');
  assert(
    singleResult.hasSufficientData === false,
    'Reports insufficient data when fewer than 2 sessions exist',
    'hasSufficientData === false',
    String(singleResult.hasSufficientData)
  );

  assert(
    singleResult.message?.includes('More sessions are needed to identify a reliable trend') === true,
    'Provides explicit non-fabricated disclaimer when < 2 sessions exist',
    'Message includes required disclaimer',
    singleResult.message || ''
  );

  // Test case B: 2+ sessions exist -> Computes genuine trend
  const session1 = evaluateReasoningProcess({
    draftText: 'Simple claim without evidence.',
    socraticHistory: [],
    language: 'en',
  });
  session1.timestamp = Date.now() - 86400000; // 1 day ago

  const session2 = evaluateReasoningProcess({
    draftText: 'A detailed study by Smith et al. demonstrates that empirical evidence supports this causal warrant, though critics argue otherwise.',
    earlierText: 'Simple claim without evidence.',
    socraticHistory: [
      {
        stage: 'clarify',
        question: 'What evidence supports this?',
        answer: 'Empirical data from peer-reviewed studies demonstrates the mechanism.',
      },
      {
        stage: 'challenge',
        question: 'What is the primary counter-objection?',
        answer: 'Critics argue sample bias, however randomized trials replicate the effect.',
      },
    ],
    language: 'en',
  });
  session2.timestamp = Date.now();

  const multiResult = computeLongitudinalTrends([session1, session2], 'en');
  assert(
    multiResult.hasSufficientData === true,
    'Calculates trend when 2+ sessions exist',
    'hasSufficientData === true',
    String(multiResult.hasSufficientData)
  );

  const evidenceTrend = multiResult.trends.find((t) => t.key === 'evidenceUse');
  assert(
    evidenceTrend?.trend === 'improving' || evidenceTrend?.trend === 'stable',
    'Accurately tracks evidence use progression from session 1 to session 2',
    'improving or stable',
    evidenceTrend?.trend || ''
  );
}

// -----------------------------------------------------------------------------
// TEST 5: Non-Judgmental Language Mandate
// -----------------------------------------------------------------------------
console.log('\n5. Testing Non-Judgmental Language Mandate');
{
  const assessment = evaluateReasoningProcess({
    draftText: 'Brief text without citations.',
    socraticHistory: [],
    language: 'en',
  });

  const fullText = JSON.stringify(assessment).toLowerCase();

  // Banned psychological / IQ / ability judgmental terms
  const bannedTerms = ['stupid', 'unintelligent', 'iq', 'low ability', 'bad student', 'poor thinker', 'dumb', 'incapable'];
  let violation = false;
  let foundTerm = '';

  for (const term of bannedTerms) {
    if (fullText.includes(term)) {
      violation = true;
      foundTerm = term;
      break;
    }
  }

  assert(
    !violation,
    'Strictly avoids judgmental labels or permanent cognitive trait claims',
    'No banned terms found',
    violation ? `Found banned term: ${foundTerm}` : 'Clean skill-development language'
  );
}

// -----------------------------------------------------------------------------
// TEST 6: Educator Class Reasoning Overview
// -----------------------------------------------------------------------------
console.log('\n6. Testing Minimal Educator-Facing Summary Generation');
{
  const sessionA = evaluateReasoningProcess({
    draftText: 'Claim without data.',
    socraticHistory: [],
    language: 'en',
  });
  const sessionB = evaluateReasoningProcess({
    draftText: 'Another claim lacking empirical evidence.',
    socraticHistory: [],
    language: 'en',
  });

  const overview = generateEducatorClassOverview([sessionA, sessionB], 'en');

  assert(
    overview.totalAssessments === 2,
    'Correctly aggregates total class assessments',
    '2',
    String(overview.totalAssessments)
  );

  assert(
    overview.dimensionDistributions.evidenceUse.summaryStatement.includes('evidence use'),
    'Produces aggregated actionable summary statement for evidence use',
    'Contains evidence use summary',
    overview.dimensionDistributions.evidenceUse.summaryStatement
  );

  assert(
    overview.suggestedInstructionalFocus.length > 20,
    'Produces concrete pedagogical focus guidance for educator',
    'Length > 20',
    overview.suggestedInstructionalFocus
  );
}

// -----------------------------------------------------------------------------
// TEST 7: Assessment Topic Templates
// -----------------------------------------------------------------------------
console.log('\n7. Testing Assessment Mode Topic Templates');
{
  assert(
    ASSESSMENT_TOPIC_TEMPLATES.length >= 4,
    'Provides diverse curated topic templates for Assessment Mode',
    '>= 4 templates',
    `${ASSESSMENT_TOPIC_TEMPLATES.length} templates`
  );

  const aiTopic = ASSESSMENT_TOPIC_TEMPLATES.find((t) => t.id === 'topic-ai-edu');
  assert(
    !!aiTopic && aiTopic.targetSkill.length > 10,
    'Topic template includes specific targeted reasoning skill',
    'Defined with targetSkill',
    aiTopic?.targetSkill || 'undefined'
  );
}

// -----------------------------------------------------------------------------
// SUMMARY
// -----------------------------------------------------------------------------
console.log('\n========================================================================');
const totalPassed = testResults.filter((r) => r.passed).length;
const totalFailed = testResults.filter((r) => !r.passed).length;
console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${totalPassed} | FAILED: ${totalFailed}`);
console.log('========================================================================\n');

if (totalFailed > 0) {
  process.exit(1);
} else {
  console.log('ALL REASONING ASSESSMENT ENGINE TESTS PASSED SUCCESSFULLY.\n');
}
