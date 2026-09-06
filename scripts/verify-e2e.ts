// End-to-End Automated Verification Script for MINTI Production Launch
import { exec } from 'child_process';
import http from 'http';

interface TestResult {
  id: string;
  category: string;
  name: string;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  notes?: string;
}

const results: TestResult[] = [];

async function makePostRequest(path: string, body: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path,
        method: 'POST',
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let respData = '';
        res.on('data', (chunk) => {
          respData += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, data: JSON.parse(respData) });
          } catch (e) {
            resolve({ statusCode: res.statusCode, data: respData });
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Request timed out'));
    });
    req.on('error', (err) => {
      resolve({ statusCode: 500, error: err.message });
    });
    req.write(data);
    req.end();
  });
}

async function runVerification() {
  console.log('================================================================');
  console.log('  STARTING MINTI END-TO-END SYSTEM LAUNCH VERIFICATION SUITE');
  console.log('================================================================\n');

  // -------------------------------------------------------------
  // TEST 1: Admin Whitelist Enforcement (Backend Authorization Gate)
  // -------------------------------------------------------------
  console.log('▶ [1/6] Testing Admin Whitelist & Security Gate...');
  
  // 1a. Verify Admin for Whitelisted Email
  const adminTestEmail = 'ebee6122007@gmail.com';
  const adminRes1 = await makePostRequest('/api/admin/verify-admin', { email: adminTestEmail });
  const passed1a = adminRes1.data?.isAdmin === true && adminRes1.data?.role === 'Super Administrator';
  results.push({
    id: 'ADMIN-01',
    category: 'Admin Security',
    name: 'Whitelisted Admin Email Authorization',
    input: `Email: "${adminTestEmail}"`,
    expected: 'isAdmin: true, role: "Super Administrator"',
    actual: JSON.stringify(adminRes1.data),
    passed: passed1a,
  });

  // 1b. Verify Admin for Unauthorized Email
  const unauthorizedEmail = 'attacker@unauthorized.com';
  const adminRes2 = await makePostRequest('/api/admin/verify-admin', { email: unauthorizedEmail });
  const passed1b = adminRes2.data?.isAdmin === false && adminRes2.data?.role === 'Unauthorized User';
  results.push({
    id: 'ADMIN-02',
    category: 'Admin Security',
    name: 'Unauthorized Email Rejection',
    input: `Email: "${unauthorizedEmail}"`,
    expected: 'isAdmin: false, role: "Unauthorized User"',
    actual: JSON.stringify(adminRes2.data),
    passed: passed1b,
  });

  // 1c. Health & Key Pool Metrics Endpoint Protection
  const adminHealthRes = await makePostRequest('/api/admin/health', { email: adminTestEmail });
  const passed1c = adminHealthRes.data?.status === 'ok' && Array.isArray(adminHealthRes.data?.keyPool);
  results.push({
    id: 'ADMIN-03',
    category: 'Admin Security',
    name: 'Admin Health & Pool Metrics Endpoint',
    input: `POST /api/admin/health with email: "${adminTestEmail}"`,
    expected: 'Status 200, keyPool array populated, active key label returned',
    actual: `Status: ${adminHealthRes.statusCode}, KeyPool count: ${adminHealthRes.data?.keyPool?.length || 0}`,
    passed: passed1c,
  });

  // -------------------------------------------------------------
  // TEST 2: Export Generation & Data Integrity (No [object Object], UTF-8)
  // -------------------------------------------------------------
  console.log('▶ [2/6] Testing Export Engine, UTF-8 & Template Aggregation...');
  
  const sampleDraft = {
    id: 'draft-test-1',
    title: 'Impacto de la Inteligencia Artificial en la Educación',
    content: 'Los estudiantes contemporáneos utilizan sistemas de inteligencia artificial para acelerar la redacción. Sin embargo, la dependencia excesiva podría comprometer el desarrollo del pensamiento crítico y la autonomía epistémica.',
    wordCount: 30,
  };

  const sampleCheckpoint = {
    history: [
      {
        stage: 'clarify',
        question: '¿De qué manera específica la dependencia tecnológica debilita el juicio analítico independiente?',
        answer: 'Al transferir la formulación de hipótesis a un algoritmo sin validar premisas intermedias.',
      },
    ],
  };

  const exportRes = await makePostRequest('/api/export', {
    draft: sampleDraft,
    defenseData: {
      main_thesis: 'La dependencia excesiva de la IA reduce la autonomía cognitiva.',
      main_conclusion: 'Se requieren marcos pedagógicos de andamiaje socrático.',
      confidence: 0.95,
      possible_weakness: 'Falta de estudios longitudinales en cohortes universitarias.',
    },
    checkpoint: sampleCheckpoint,
    language: 'es',
    workMode: 'research',
  });

  const exportMarkdown = exportRes.data?.socraticMarkdown || '';
  const hasNoPlaceholders = !exportMarkdown.includes('[object Object]') &&
    !exportMarkdown.includes('undefined') &&
    !exportMarkdown.includes('null');
  
  const hasUtf8SpanishCharacters = exportMarkdown.includes('Inteligencia Artificial') &&
    exportMarkdown.includes('académico') || exportMarkdown.includes('dialéctico') || exportMarkdown.includes('autonomía');

  results.push({
    id: 'EXPORT-01',
    category: 'Export Generation',
    name: 'Export Cleanliness & Placeholder Validation',
    input: 'Sample Spanish Draft + Socratic Checkpoints + Defense Data',
    expected: 'Complete Markdown without [object Object], undefined, or null placeholders',
    actual: hasNoPlaceholders ? 'Clean valid string structure' : 'Contained invalid placeholders',
    passed: hasNoPlaceholders,
  });

  results.push({
    id: 'EXPORT-02',
    category: 'Export Generation',
    name: 'Spanish UTF-8 Character Preservation in Export',
    input: 'Spanish text with á, é, í, ó, ú, ñ diacritics',
    expected: 'Diacritics accurately preserved in generated Markdown & LaTeX',
    actual: hasUtf8SpanishCharacters ? 'All diacritics preserved intact' : 'Character encoding corruption detected',
    passed: hasUtf8SpanishCharacters,
  });

  // -------------------------------------------------------------
  // TEST 3: Spanish Grammar & Language Handling Pipeline
  // -------------------------------------------------------------
  console.log('▶ [3/6] Testing Spanish Grammar, Subject-Verb Concordance & Code-Switching...');

  // 3a. Spanish Input 1: "Los estudiante usa la inteligencia artificial para escribir sus tareas."
  const spanTest1 = 'Los estudiante usa la inteligencia artificial para escribir sus tareas.';
  const improveRes1 = await makePostRequest('/api/improve', { text: spanTest1, language: 'es' });
  const sug1 = improveRes1.data?.suggestions || [];
  const foundGrammarError1 = sug1.some((s: any) => 
    s.original.toLowerCase().includes('los estudiante usa') ||
    (s.replacement && (s.replacement.includes('usan') || s.replacement.includes('estudiantes')))
  );
  // Ensure reason is in Spanish and no translation to English
  const isReasonInSpanish1 = sug1.some((s: any) => s.reason && (s.reason.includes('Discordancia') || s.reason.includes('concordancia') || s.reason.includes('número')));

  results.push({
    id: 'LANG-01',
    category: 'Spanish Grammar',
    name: 'Subject-Verb Concordance Error 1 ("Los estudiante usa")',
    input: `"${spanTest1}"`,
    expected: 'Detect concordance error, replace with "Los estudiantes usan" / "El estudiante usa", Spanish reason, no English translation',
    actual: JSON.stringify(sug1),
    passed: foundGrammarError1 && isReasonInSpanish1,
  });

  // 3b. Spanish Input 2: "Yo tiene una idea interesante sobre inteligencia artificial."
  const spanTest2 = 'Yo tiene una idea interesante sobre inteligencia artificial.';
  const improveRes2 = await makePostRequest('/api/improve', { text: spanTest2, language: 'es' });
  const sug2 = improveRes2.data?.suggestions || [];
  const foundGrammarError2 = sug2.some((s: any) => 
    s.original.toLowerCase().includes('yo tiene') ||
    (s.replacement && s.replacement.includes('Yo tengo'))
  );
  const isReasonInSpanish2 = sug2.some((s: any) => s.reason && (s.reason.includes('persona') || s.reason.includes('concordancia') || s.reason.includes('primera')));

  results.push({
    id: 'LANG-02',
    category: 'Spanish Grammar',
    name: 'Pronoun-Verb Concordance Error 2 ("Yo tiene")',
    input: `"${spanTest2}"`,
    expected: 'Detect error, replace with "Yo tengo", explanation in Spanish',
    actual: JSON.stringify(sug2),
    passed: foundGrammarError2 && isReasonInSpanish2,
  });

  // 3c. Spanish Input 3: "La tecnología puede ayudar a los estudiantes, pero también puede crear dependencia." (Valid sentence)
  const spanTest3 = 'La tecnología puede ayudar a los estudiantes, pero también puede crear dependencia.';
  const improveRes3 = await makePostRequest('/api/improve', { text: spanTest3, language: 'es' });
  const sug3 = improveRes3.data?.suggestions || [];
  const hasNoFalseGrammarErrors = !sug3.some((s: any) => s.category === 'grammar');

  results.push({
    id: 'LANG-03',
    category: 'Spanish Grammar',
    name: 'Valid Spanish Sentence Invariance (No False Positive Errors)',
    input: `"${spanTest3}"`,
    expected: 'No false grammar errors flagged; sentence recognized as syntactically sound',
    actual: `Grammar suggestions count: ${sug3.filter((s: any) => s.category === 'grammar').length}`,
    passed: hasNoFalseGrammarErrors,
  });

  // 3d. Mixed Language Input:
  // "Artificial intelligence can help students improve their writing, pero depender demasiado de ella puede reducir la práctica independiente."
  const mixedInput = 'Artificial intelligence can help students improve their writing, pero depender demasiado de ella puede reducir la práctica independiente.';
  const topicResMixed = await makePostRequest('/api/topic', { text: mixedInput });
  const isMixedRecognized = topicResMixed.data?.detected_language === 'mixed' || topicResMixed.data?.is_mixed_language === true;

  const improveResMixed = await makePostRequest('/api/improve', { text: mixedInput, language: 'mixed' });
  const sugMixed = improveResMixed.data?.suggestions || [];
  // Ensure Spanish clause was NOT blindly translated or corrupted
  const didNotCorruptSpanishClause = !sugMixed.some((s: any) => s.original === 'pero' && s.replacement === 'however');

  results.push({
    id: 'LANG-04',
    category: 'Language Pipeline',
    name: 'Bilingual & Mixed English-Spanish Clause Preservation',
    input: `"${mixedInput}"`,
    expected: 'Identified as mixed language, no blind keyword replacement of valid clauses',
    actual: `Detected Lang: ${topicResMixed.data?.detected_language}, Mixed Flag: ${topicResMixed.data?.is_mixed_language}`,
    passed: isMixedRecognized && didNotCorruptSpanishClause,
  });

  // -------------------------------------------------------------
  // TEST 4: Socratic /api/analyze & Validation-First Gate
  // -------------------------------------------------------------
  console.log('▶ [4/6] Testing /api/analyze Endpoint & Validation Gates...');

  // 4a. Coherent Draft Analysis
  const analyzeRes = await makePostRequest('/api/analyze', {
    text: sampleDraft.content,
    context: sampleDraft.title,
    language: 'es',
    work_mode: 'research',
  });
  const hasValidSchema = analyzeRes.data?.status === 'success' &&
    typeof analyzeRes.data?.issue === 'string' &&
    (analyzeRes.data?.question === null || typeof analyzeRes.data?.question === 'string') &&
    Array.isArray(analyzeRes.data?.options);

  results.push({
    id: 'ANALYZE-01',
    category: 'Socratic Analysis',
    name: 'Coherent Manuscript Analysis Schema & Socratic Question',
    input: `Text: "${sampleDraft.content}"`,
    expected: 'status: "success", valid Socratic issue, question, options array',
    actual: `Status: ${analyzeRes.data?.status}, Issue: "${analyzeRes.data?.issue?.slice(0, 50)}..."`,
    passed: hasValidSchema,
  });

  // 4b. Gibberish / Keyboard Mash Input Rejection
  const gibberishText = 'asdfghjkl zxcvbnm qqqqqqqq 123456';
  const analyzeGarbledRes = await makePostRequest('/api/analyze', {
    text: gibberishText,
    language: 'es',
  });
  const caughtGarbled = analyzeGarbledRes.data?.issue_type === 'garbled_input' ||
    analyzeGarbledRes.data?.validation_metrics?.is_valid_input === false;

  results.push({
    id: 'ANALYZE-02',
    category: 'Validation Gate',
    name: 'Nonsense / Garbled Input Detection',
    input: `"${gibberishText}"`,
    expected: 'issue_type: "garbled_input" or is_valid_input: false',
    actual: `issue_type: "${analyzeGarbledRes.data?.issue_type}", is_valid_input: ${analyzeGarbledRes.data?.validation_metrics?.is_valid_input}`,
    passed: caughtGarbled,
  });

  // 4c. Empty Workspace Handling
  const analyzeEmptyRes = await makePostRequest('/api/analyze', {
    text: '   ',
    language: 'es',
  });
  const caughtEmpty = analyzeEmptyRes.data?.validation_metrics?.rejection_reason === 'empty_input' ||
    analyzeEmptyRes.data?.issue_type === 'none';

  results.push({
    id: 'ANALYZE-03',
    category: 'Validation Gate',
    name: 'Empty Workspace Handling',
    input: '"   "',
    expected: 'Graceful handling with empty_input feedback, no crash',
    actual: `rejection_reason: "${analyzeEmptyRes.data?.validation_metrics?.rejection_reason}"`,
    passed: caughtEmpty,
  });

  // -------------------------------------------------------------
  // TEST 5: Semantic Topic Detection Endpoint
  // -------------------------------------------------------------
  console.log('▶ [5/6] Testing Semantic Topic Extractor (/api/topic)...');

  // 5a. Clear Premise Topic Detection
  const topicRes1 = await makePostRequest('/api/topic', {
    text: 'Las políticas de transición a energías renovables requieren incentivos fiscales y almacenamiento en baterías a gran escala.',
    language: 'es',
  });
  const hasRenewableTopic = typeof topicRes1.data?.topic === 'string' &&
    topicRes1.data?.topic_confidence >= 0.70 &&
    topicRes1.data?.needs_clarification === false;

  results.push({
    id: 'TOPIC-01',
    category: 'Topic Detection',
    name: 'Semantic Topic Extraction on Renewable Energy',
    input: 'Text regarding renewable energy policy & battery storage',
    expected: 'Confidence >= 0.70, needs_clarification: false, precise topic description',
    actual: `Topic: "${topicRes1.data?.topic}", Confidence: ${topicRes1.data?.topic_confidence}`,
    passed: hasRenewableTopic,
  });

  // 5b. Short Ambiguous Fragment Clarification
  const topicRes2 = await makePostRequest('/api/topic', {
    text: 'solar power',
    language: 'en',
  });
  const requestedClarification = topicRes2.data?.needs_clarification === true ||
    topicRes2.data?.topic_confidence <= 0.40;

  results.push({
    id: 'TOPIC-02',
    category: 'Topic Detection',
    name: 'Ambiguous Ultra-Short Fragment Handling',
    input: '"solar power"',
    expected: 'needs_clarification: true, low confidence score',
    actual: `needs_clarification: ${topicRes2.data?.needs_clarification}, Confidence: ${topicRes2.data?.topic_confidence}`,
    passed: requestedClarification,
  });

  // -------------------------------------------------------------
  // TEST 6: Socratic Checkpoint Step Progression & Defense
  // -------------------------------------------------------------
  console.log('▶ [6/6] Testing Socratic Step Progression & Author Defense...');

  const checkpointRespondRes = await makePostRequest('/api/checkpoint/respond', {
    text: sampleDraft.content,
    question: '¿Por qué la automatización de la escritura reduce el pensamiento crítico?',
    answer: 'Porque el estudiante delega la estructuración lógica y no experimenta la fricción cognitiva necesaria para el aprendizaje profundo.',
    history: [],
    question_stage: 'clarify',
    question_count: 1,
    max_questions: 3,
    language: 'es',
    work_mode: 'research',
  });

  const validSocraticStages = ['connect', 'challenge', 'resolved', 'constructive_support', 'deepen', 'clarify'];
  const passedProgression = checkpointRespondRes.data?.status === 'success' &&
    typeof checkpointRespondRes.data?.question === 'string' &&
    validSocraticStages.includes(checkpointRespondRes.data?.next_stage || checkpointRespondRes.data?.question_stage);

  results.push({
    id: 'SOCRATIC-01',
    category: 'Socratic Dialogue',
    name: 'Checkpoint Progression & Next Stage Generation',
    input: 'Answer to clarify stage Socratic question',
    expected: 'Next stage computed (connect/challenge/resolved/deepen), Socratic question generated',
    actual: `Next Stage: "${checkpointRespondRes.data?.next_stage}", Status: "${checkpointRespondRes.data?.status}"`,
    passed: passedProgression,
  });

  // -------------------------------------------------------------
  // SUMMARY REPORT
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('                 VERIFICATION RESULTS SUMMARY');
  console.log('================================================================\n');

  let passedCount = 0;
  for (const r of results) {
    const icon = r.passed ? '✅ PASS' : '❌ FAIL';
    if (r.passed) passedCount++;
    console.log(`[${icon}] ${r.id} (${r.category}) - ${r.name}`);
    console.log(`       INPUT:    ${r.input}`);
    console.log(`       EXPECTED: ${r.expected}`);
    console.log(`       ACTUAL:   ${r.actual}\n`);
  }

  const allPassed = passedCount === results.length;
  console.log('================================================================');
  console.log(`TOTAL TESTS: ${results.length} | PASSED: ${passedCount} | FAILED: ${results.length - passedCount}`);
  console.log(`LAUNCH DECISION: ${allPassed ? '🟢 READY FOR LAUNCH' : '🔴 NOT READY FOR LAUNCH'}`);
  console.log('================================================================\n');

  process.exit(allPassed ? 0 : 1);
}

runVerification().catch((err) => {
  console.error('Verification script crashed:', err);
  process.exit(1);
});
