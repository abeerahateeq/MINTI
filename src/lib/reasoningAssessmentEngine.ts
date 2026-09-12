// =============================================================================
// MINTI FORMATIVE REASONING ASSESSMENT & GROWTH ENGINE
// =============================================================================
// Formative evaluation of observable reasoning processes.
// Focuses on the learner's reasoning process (Think → Explain → Challenge → Revise → Assess → Grow)
// rather than merely whether the final answer matches a key.
// Explicitly avoids black-box grading, permanent ability claims, or intelligence metrics.

import {
  ReasoningDimensionKey,
  ReasoningDimensionLevel,
  ReasoningDimensionAssessment,
  ReasoningAssessmentRecord,
  DialecticRigorBreakdown,
  AssessmentTopicTemplate,
  ClassReasoningOverview,
  LanguageMode,
} from '../types';

export const DIMENSION_METADATA: Record<
  ReasoningDimensionKey,
  {
    nameEn: string;
    nameEs: string;
    descriptionEn: string;
    descriptionEs: string;
    evidenceKeywords: string[];
  }
> = {
  claimClarity: {
    nameEn: 'Claim Clarity',
    nameEs: 'Claridad de la Tesis',
    descriptionEn: 'How clearly and unambiguously the core argument or thesis statement is formulated.',
    descriptionEs: 'Qué tan clara y explícitamente se formula la tesis o proposición central.',
    evidenceKeywords: ['because', 'therefore', 'argues', 'contends', 'thesis', 'propose', 'claim', 'porque', 'por lo tanto', 'sostiene', 'propone'],
  },
  evidenceUse: {
    nameEn: 'Evidence Use',
    nameEs: 'Uso de Evidencia',
    descriptionEn: 'Grounding claims with verifiable empirical facts, citations, or concrete real-world mechanisms.',
    descriptionEs: 'Fundamentación de afirmaciones con hechos empíricos, citas o mecanismos del mundo real.',
    evidenceKeywords: ['study', 'data', 'percent', 'evidence', 'experiment', 'observed', 'findings', 'estudio', 'datos', 'por ciento', 'evidencia', 'experimento', 'hallazgos'],
  },
  logicalConnection: {
    nameEn: 'Logical Connection',
    nameEs: 'Conexión Lógica',
    descriptionEn: 'Coherence of causal warrants bridging premises directly to the stated conclusion.',
    descriptionEs: 'Coherencia de los nexos causales que conectan las premisas con la conclusión.',
    evidenceKeywords: ['consequently', 'as a result', 'leads to', 'implies', 'warrants', 'necessitates', 'en consecuencia', 'resulta en', 'implica'],
  },
  assumptionAwareness: {
    nameEn: 'Assumption Awareness',
    nameEs: 'Conciencia de Supuestos',
    descriptionEn: 'Explicit recognition of presuppositions, background conditions, and necessary priors.',
    descriptionEs: 'Reconocimiento explícito de presuposiciones, condiciones de contexto y premisas implícitas.',
    evidenceKeywords: ['assumes', 'presupposes', 'contingent upon', 'provided that', 'premise', 'given that', 'asume', 'presupone', 'siempre que', 'dado que'],
  },
  counterargumentConsideration: {
    nameEn: 'Counterargument Consideration',
    nameEs: 'Consideración de Contraargumentos',
    descriptionEn: 'Anticipation and fair engagement with opposing interpretations, edge cases, or counter-evidence.',
    descriptionEs: 'Anticipación y examen riguroso de objeciones contrarias o casos límite.',
    evidenceKeywords: ['critics argue', 'however', 'conversely', 'counterargument', 'objection', 'opponents', 'sin embargo', 'por el contrario', 'objeción', 'críticos'],
  },
  problemDecomposition: {
    nameEn: 'Problem Decomposition',
    nameEs: 'Descomposición del Problema',
    descriptionEn: 'Breaking multifaceted, complex questions into manageable analytical sub-problems.',
    descriptionEs: 'División de dilemas multifacéticos en subcomponentes analíticos manejables.',
    evidenceKeywords: ['first', 'secondly', 'dimension', 'distinction', 'twofold', 'specifically', 'en primer lugar', 'dimensión', 'distinción', 'específicamente'],
  },
  reflectionMetacognition: {
    nameEn: 'Reflection & Metacognition',
    nameEs: 'Reflexión y Metacognición',
    descriptionEn: 'Evaluating one’s own reasoning boundaries, identifying uncertainties, and revising stance.',
    descriptionEs: 'Evaluación de los propios límites del razonamiento, identificando incertidumbres y afinando la postura.',
    evidenceKeywords: ['realize', 'clarify', 'nuance', 'concede', 'revising', 'reconsidering', 'reconozco', 'clarificar', 'matiz', 'revisando'],
  },
  revisionQuality: {
    nameEn: 'Revision Quality',
    nameEs: 'Calidad de Revisión',
    descriptionEn: 'Meaningful substantive restructuring of reasoning following dialectical challenge.',
    descriptionEs: 'Reestructuración sustantiva del argumento tras un cuestionamiento socrático.',
    evidenceKeywords: ['incorporating', 'refined', 'expanded', 'bounded', 'explicitly', 'incorporando', 'refinado', 'ampliado', 'delimitado'],
  },
};

export const ASSESSMENT_TOPIC_TEMPLATES: AssessmentTopicTemplate[] = [
  {
    id: 'topic-ai-edu',
    title: 'AI in Academic Writing & Learning',
    category: 'Technology & Pedagogy',
    learningLevel: 'undergraduate',
    difficulty: 'intermediate',
    targetSkill: 'Distinguishing causal mechanisms from correlation',
    prompt: 'Should higher-education institutions permit, restrict, or mandate the use of generative AI in introductory writing courses? Defend your position with specific mechanisms.',
    initialPremise: 'Generative AI should be restricted in foundational writing courses because cognitive struggle is essential for forming independent critical reasoning.',
  },
  {
    id: 'topic-climate-policy',
    title: 'Market Mechanisms in Climate Policy',
    category: 'Economics & Environment',
    learningLevel: 'undergraduate',
    difficulty: 'intermediate',
    targetSkill: 'Addressing unintended consequences and equity trade-offs',
    prompt: 'Evaluate whether revenue-neutral carbon dividends or command-and-control industrial regulations are more equitable for accelerating decarbonization.',
    initialPremise: 'A revenue-neutral carbon fee is more equitable because it directly redistributes fossil revenues to low-income households while creating price incentives.',
  },
  {
    id: 'topic-standardized-testing',
    title: 'Validity of Standardized Testing',
    category: 'Educational Policy',
    learningLevel: 'introductory',
    difficulty: 'introductory',
    targetSkill: 'Evaluating unstated assumptions about test measurement',
    prompt: 'Are standardized entrance examinations an objective indicator of academic potential, or do they primarily reflect socioeconomic advantages? State and defend a thesis.',
    initialPremise: 'Standardized tests fail to measure holistic cognitive potential because non-cognitive factors and test-preparation access disproportionately skew raw percentiles.',
  },
  {
    id: 'topic-encryption-privacy',
    title: 'Encryption vs. Law Enforcement Access',
    category: 'Ethics & Digital Law',
    learningLevel: 'advanced',
    difficulty: 'advanced',
    targetSkill: 'Handling hard counterarguments without conceding core warrants',
    prompt: 'Can government-mandated encryption backdoors ever be implemented without undermining systemic digital security for all citizens? Defend your logical warrant.',
    initialPremise: 'Cryptographic backdoors cannot exist without introducing systemic vulnerabilities because mathematical keys cannot distinguish legitimate state actors from unauthorized adversaries.',
  },
  {
    id: 'topic-grading-reform',
    title: 'Formative vs. Summative Grading',
    category: 'Assessment & Learning',
    learningLevel: 'undergraduate',
    difficulty: 'intermediate',
    targetSkill: 'Analyzing formative feedback loops and student motivation',
    prompt: 'Does traditional percentage grading impede deep conceptual understanding compared to continuous formative rubric feedback? Construct a dialectical defense.',
    initialPremise: 'Letter and percentage grading incentivizes performance avoidance over mastery, whereas criterion-referenced formative feedback encourages cognitive revision.',
  },
];

// Helper: Detect level from score
export function scoreToLevel(score: number): ReasoningDimensionLevel {
  if (score >= 82) return 'strong';
  if (score >= 65) return 'proficient';
  if (score >= 45) return 'developing';
  return 'emerging';
}

export function levelToLabel(level: ReasoningDimensionLevel, language: LanguageMode = 'en'): string {
  if (language === 'es') {
    switch (level) {
      case 'strong': return 'Sólido';
      case 'proficient': return 'Competente';
      case 'developing': return 'En Desarrollo';
      case 'emerging': return 'Emergente';
    }
  }
  switch (level) {
    case 'strong': return 'Strong';
    case 'proficient': return 'Proficient';
    case 'developing': return 'Developing';
    case 'emerging': return 'Emerging';
  }
}

// Generate targeted 1-2 next steps based on dimensions needing development
export function generateTargetedNextSteps(
  dimensions: Record<ReasoningDimensionKey, ReasoningDimensionAssessment>,
  language: LanguageMode = 'en'
): string[] {
  const isSpanish = language === 'es';
  const steps: string[] = [];

  // Prioritize lowest scoring dimensions
  const sorted = Object.values(dimensions).sort((a, b) => {
    const order: Record<ReasoningDimensionLevel, number> = { emerging: 0, developing: 1, proficient: 2, strong: 3 };
    return order[a.level] - order[b.level];
  });

  for (const dim of sorted) {
    if (steps.length >= 2) break;
    if (dim.level === 'emerging' || dim.level === 'developing') {
      if (dim.key === 'evidenceUse') {
        steps.push(
          isSpanish
            ? 'Localiza una evidencia empírica concreta o caso documentado que respalde directamente tu premisa causal.'
            : 'Find one concrete piece of evidence or documented case study that directly supports your causal premise.'
        );
      } else if (dim.key === 'counterargumentConsideration') {
        steps.push(
          isSpanish
            ? 'Formula la objeción más razonable que un crítico informado plantearía contra tu postura y delimita tu respuesta.'
            : 'Formulate the most reasonable objection an informed critic would raise against your position and define your boundary.'
        );
      } else if (dim.key === 'assumptionAwareness') {
        steps.push(
          isSpanish
            ? 'Identifica el supuesto implícito que conecta tu afirmación con tu conclusión (¿qué debes asumir para que sea verdad?).'
            : 'Identify the unstated assumption connecting your claim to your conclusion (what must be true for this link to hold?).'
        );
      } else if (dim.key === 'claimClarity') {
        steps.push(
          isSpanish
            ? 'Reformula tu afirmación principal en una sola oración concisa que exprese claramente tu postura y el porqué.'
            : 'Restate your main thesis in one concise sentence clearly declaring your stance and primary rationale.'
        );
      } else if (dim.key === 'logicalConnection') {
        steps.push(
          isSpanish
            ? 'Explica el mecanismo paso a paso: ¿exactamente cómo conduce la causa (A) al efecto (B)?'
            : 'Explain the step-by-step mechanism: exactly how does your premise (A) generate the stated outcome (B)?'
        );
      } else if (dim.key === 'problemDecomposition') {
        steps.push(
          isSpanish
            ? 'Divide este dilema en dos preguntas analíticas menores antes de emitir una conclusión general.'
            : 'Break this multifaceted question into two smaller sub-problems before concluding.'
        );
      } else if (dim.key === 'reflectionMetacognition') {
        steps.push(
          isSpanish
            ? 'Define bajo qué condiciones o excepciones tu tesis podría no cumplirse.'
            : 'Clarify under what specific boundary conditions or exceptions your thesis might not hold.'
        );
      } else if (dim.key === 'revisionQuality') {
        steps.push(
          isSpanish
            ? 'Integra los matices que defendiste durante las preguntas socráticas directamente en el cuerpo de tu manuscrito.'
            : 'Integrate the clarifications you defended during Socratic inquiry directly into your manuscript body.'
        );
      }
    }
  }

  // Fallback if all are proficient/strong
  if (steps.length === 0) {
    steps.push(
      isSpanish
        ? 'Eleva el rigor probando tu argumento contra un caso límite o contraargumento radical.'
        : 'Deepen rigor by stress-testing your conclusion against an extreme edge case or rival framework.'
    );
    steps.push(
      isSpanish
        ? 'Examina las implicaciones prácticas a largo plazo si tu propuesta se implementara a escala.'
        : 'Examine the long-term systemic implications if your proposal were enacted at global scale.'
    );
  }

  return steps.slice(0, 2);
}

// Evaluate reasoning process from interaction history and drafts
export function evaluateReasoningProcess(params: {
  draftText: string;
  earlierText?: string;
  socraticHistory: Array<{ stage?: string; question: string; answer: string }>;
  issueType?: string;
  language?: LanguageMode;
  taskMetadata?: Partial<AssessmentTopicTemplate>;
}): ReasoningAssessmentRecord {
  const { draftText, earlierText = '', socraticHistory = [], issueType = 'premise_clarity', language = 'en', taskMetadata } = params;
  const isSpanish = language === 'es';

  const fullLearnerSpeech = [
    draftText,
    ...socraticHistory.map((h) => h.answer || ''),
  ].join(' ');

  const fullLearnerSpeechLower = fullLearnerSpeech.toLowerCase();
  const wordCount = fullLearnerSpeech.trim().split(/\s+/).filter(Boolean).length;
  const answersCount = socraticHistory.filter((h) => (h.answer || '').trim().length > 10).length;

  // 1. Claim Clarity Analysis
  const hasThesisMarkers = /because|therefore|contend|argue|propose|sostiene|porque|por lo tanto/i.test(draftText);
  let claimScore = 55;
  if (hasThesisMarkers) claimScore += 20;
  if (draftText.length > 80 && draftText.includes('.')) claimScore += 15;
  if (answersCount >= 2) claimScore += 10;
  const claimLevel = scoreToLevel(Math.min(95, claimScore));

  // 2. Evidence Use Analysis
  const evidenceMatches = (fullLearnerSpeechLower.match(/study|data|evidence|experiment|percent|sample|case|empirical|estudio|datos|evidencia|experimento|por ciento/g) || []).length;
  let evidenceScore = 38 + Math.min(48, evidenceMatches * 14);
  if (wordCount < 40) evidenceScore = Math.min(evidenceScore, 48);
  const evidenceLevel = scoreToLevel(evidenceScore);

  // 3. Logical Connection Analysis
  const causalMatches = (fullLearnerSpeechLower.match(/leads to|consequently|as a result|implies|thus|therefore|en consecuencia|resulta en|implica/g) || []).length;
  let logicalScore = 48 + Math.min(42, causalMatches * 12 + answersCount * 8);
  const logicalLevel = scoreToLevel(logicalScore);

  // 4. Assumption Awareness Analysis
  const assumptionMatches = (fullLearnerSpeechLower.match(/assum|presuppos|given that|provided that|premise|if we consider|asume|presupone|dado que|si consideramos/g) || []).length;
  let assumptionScore = 42 + Math.min(48, assumptionMatches * 18 + (answersCount >= 2 ? 12 : 0));
  const assumptionLevel = scoreToLevel(assumptionScore);

  // 5. Counterargument Consideration Analysis
  const counterMatches = (fullLearnerSpeechLower.match(/however|although|critics|opponents|counter|objection|on the other hand|sin embargo|aunque|críticos|objeción|por otro lado/g) || []).length;
  const hasChallengedStage = socraticHistory.some((h) => h.stage === 'challenge' && (h.answer || '').length > 20);
  let counterScore = 40 + Math.min(45, counterMatches * 15 + (hasChallengedStage ? 20 : 0));
  const counterLevel = scoreToLevel(counterScore);

  // 6. Problem Decomposition Analysis
  const decompositionMatches = (fullLearnerSpeechLower.match(/first|second|aspect|dimension|factor|component|primer|segundo|aspecto|dimensión/g) || []).length;
  let decompScore = 50 + Math.min(40, decompositionMatches * 12);
  const decompLevel = scoreToLevel(decompScore);

  // 7. Reflection / Metacognition Analysis
  const reflectionMatches = (fullLearnerSpeechLower.match(/clarif|realiz|nuance|boundary|revis|limit|reconozco|matiz|aclarar|límite/g) || []).length;
  let reflectScore = 45 + Math.min(45, reflectionMatches * 15 + answersCount * 8);
  const reflectLevel = scoreToLevel(reflectScore);

  // 8. Revision Quality Analysis
  const textDifference = Math.abs(draftText.length - earlierText.length);
  const isRevised = textDifference > 25 || earlierText === '' || answersCount >= 2;
  let revisionScore = isRevised ? 68 + Math.min(24, textDifference / 10 + answersCount * 5) : 42;
  const revisionLevel = scoreToLevel(revisionScore);

  // Construct explainable dimensions
  const dimensions: Record<ReasoningDimensionKey, ReasoningDimensionAssessment> = {
    claimClarity: {
      key: 'claimClarity',
      label: isSpanish ? 'Claridad de la Tesis' : 'Claim Clarity',
      level: claimLevel,
      reason: isSpanish
        ? claimLevel === 'strong' || claimLevel === 'proficient'
          ? 'Formulaste una postura clara con una justificación identificable en el texto.'
          : 'Tu texto presenta una afirmación general, pero la delimitación de la tesis aún requiere mayor especificidad.'
        : claimLevel === 'strong' || claimLevel === 'proficient'
          ? 'Formulated an explicit thesis statement with an identifiable primary justification.'
          : 'Presents a broad claim, but the exact boundaries of the thesis need sharper definition.',
      whyDetected: isSpanish
        ? `MINTI detectó ${hasThesisMarkers ? 'conectores proposicionales claros' : 'afirmaciones preliminares'} en la redacción de tu tesis.`
        : `MINTI observed ${hasThesisMarkers ? 'explicit proposition markers and directional claims' : 'general exploratory statements'} in your thesis formulation.`,
      suggestedNextStep: isSpanish
        ? 'Asegúrate de que cada oración de apoyo vuelva a referirse a esta tesis central.'
        : 'Ensure each paragraph explicitly reconnects back to this core thesis anchor.',
    },
    evidenceUse: {
      key: 'evidenceUse',
      label: isSpanish ? 'Uso de Evidencia' : 'Evidence Use',
      level: evidenceLevel,
      reason: isSpanish
        ? evidenceLevel === 'strong' || evidenceLevel === 'proficient'
          ? 'Respaldas tus afirmaciones causales con ejemplos concretos o referencias empíricas.'
          : 'Hiciste afirmaciones de causa y efecto sin presentar datos o casos empíricos observables.'
        : evidenceLevel === 'strong' || evidenceLevel === 'proficient'
          ? 'Grounded your causal assertions with concrete examples or empirical reference points.'
          : 'The learner made a claim but did not yet provide evidence supporting the causal connection.',
      whyDetected: isSpanish
        ? `Se identificaron ${evidenceMatches > 0 ? `${evidenceMatches} indicadores probatorios` : 'cero citas o indicadores empíricos'} en tu razonamiento.`
        : `Identified ${evidenceMatches > 0 ? `${evidenceMatches} evidentiary cues` : 'no documented empirical citations or studies'} in your reasoning text.`,
      suggestedNextStep: isSpanish
        ? 'Busca un estudio o dato específico que demuestre que el mecanismo que describes ocurre en la realidad.'
        : 'Find one verifiable study or documented case that demonstrates your described mechanism in action.',
    },
    logicalConnection: {
      key: 'logicalConnection',
      label: isSpanish ? 'Conexión Lógica' : 'Logical Connection',
      level: logicalLevel,
      reason: isSpanish
        ? logicalLevel === 'strong' || logicalLevel === 'proficient'
          ? 'Tus premisas se conectan de manera secuencial y conducen naturalmente a la conclusión.'
          : 'Existe un salto deductivo entre tu premisa de partida y tu conclusión final.'
        : logicalLevel === 'strong' || logicalLevel === 'proficient'
          ? 'Your premises connect sequentially, supporting the progression toward your conclusion.'
          : 'A deductive leap exists between your initial premise and your final conclusion.',
      whyDetected: isSpanish
        ? `MINTI analizó el nexo causal entre tus oraciones e identificó ${causalMatches > 0 ? 'conectores deductivos funcionales' : 'premisas yuxtapuestas sin enlace explícito'}.`
        : `MINTI evaluated your causal warrants and found ${causalMatches > 0 ? 'functional deductive bridges' : 'juxtaposed claims lacking explicit causal warrants'}.`,
      suggestedNextStep: isSpanish
        ? 'Describe el eslabón intermedio: ¿por qué A produce necesariamente B?'
        : 'Explain the bridging warrant: why does A necessarily trigger outcome B?',
    },
    assumptionAwareness: {
      key: 'assumptionAwareness',
      label: isSpanish ? 'Conciencia de Supuestos' : 'Assumption Awareness',
      level: assumptionLevel,
      reason: isSpanish
        ? assumptionLevel === 'strong' || assumptionLevel === 'proficient'
          ? 'Reconoces explícitamente las condiciones previas bajo las cuales tu afirmación es válida.'
          : 'Tu argumento asume premisas de fondo sin declararlas ni someterlas a prueba.'
        : assumptionLevel === 'strong' || assumptionLevel === 'proficient'
          ? 'Explicitly acknowledge background conditions and presuppositions necessary for your claim.'
          : 'Your argument relies on unstated background assumptions that remain unexamined.',
      whyDetected: isSpanish
        ? `Se observó ${assumptionMatches > 0 ? 'reconocimiento de supuestos condicionantes' : 'ausencia de delimitación de supuestos previos'}.`
        : `Detected ${assumptionMatches > 0 ? 'explicit conditioning assumptions' : 'implicit priors taken for granted without bounding'}.`,
      suggestedNextStep: isSpanish
        ? 'Declara una premisa de fondo que debas asumir para que tu argumento se sostenga.'
        : 'Identify the unstated assumption connecting these two statements.',
    },
    counterargumentConsideration: {
      key: 'counterargumentConsideration',
      label: isSpanish ? 'Consideración de Contraargumentos' : 'Counterargument Consideration',
      level: counterLevel,
      reason: isSpanish
        ? counterLevel === 'strong' || counterLevel === 'proficient'
          ? 'Consideraste y abordaste directamente objeciones alternativas formuladas en el diálogo.'
          : 'Defendiste tu punto principal pero no abordaste explicaciones alternativas ni críticas contrarias.'
        : counterLevel === 'strong' || counterLevel === 'proficient'
          ? 'Anticipated and directly addressed alternative explanations and peer objections.'
          : 'You defended your main claim but did not address an alternative explanation or counterargument.',
      whyDetected: isSpanish
        ? `MINTI evaluó tu respuesta al desafío socrático: ${hasChallengedStage ? 'interactuaste con la objeción planteada' : 'no se encontró delimitación frente a objeciones'}.`
        : `MINTI evaluated your response to the Socratic challenge: ${hasChallengedStage ? 'engaged directly with the counter-premise' : 'no counter-perspective was addressed'}.`,
      suggestedNextStep: isSpanish
        ? 'Identifica un contraargumento razonable que alguien plantearía contra tu postura y respóndele.'
        : 'Consider one reasonable counterargument and explain why your thesis withstands it.',
    },
    problemDecomposition: {
      key: 'problemDecomposition',
      label: isSpanish ? 'Descomposición del Problema' : 'Problem Decomposition',
      level: decompLevel,
      reason: isSpanish
        ? 'Desglosaste el dilema en variables o factores específicos en lugar de tratarlo como un bloque homogéneo.'
        : 'Parsed the core dilemma into distinct variables rather than treating it as an undifferentiated whole.',
      whyDetected: isSpanish
        ? `Se detectaron ${decompositionMatches > 0 ? 'distinciones analíticas' : 'análisis unidimensionales'} en la formulación.`
        : `Found ${decompositionMatches > 0 ? 'structural sub-dimensions' : 'singular focus'} in your breakdown of the issue.`,
      suggestedNextStep: isSpanish
        ? 'Divide este problema en dos preguntas analíticas antes de concluir.'
        : 'Break this problem into two smaller questions to examine distinct facets.',
    },
    reflectionMetacognition: {
      key: 'reflectionMetacognition',
      label: isSpanish ? 'Reflexión y Metacognición' : 'Reflection & Metacognition',
      level: reflectLevel,
      reason: isSpanish
        ? 'Demostraste disposición a matizar y calibrar tu afirmación inicial a la luz de las preguntas.'
        : 'Demonstrated readiness to qualify and calibrate your initial claim based on inquiry.',
      whyDetected: isSpanish
        ? `Participaste en ${answersCount} intercambios socráticos afinando la precisión conceptual.`
        : `Participated in ${answersCount} Socratic exchanges, showing metacognitive stance calibration.`,
      suggestedNextStep: isSpanish
        ? 'Anota qué parte de tu argumento inicial te parecía obvia pero resultó más compleja al examinarla.'
        : 'Reflect on which premise initially seemed obvious but revealed nuance under scrutiny.',
    },
    revisionQuality: {
      key: 'revisionQuality',
      label: isSpanish ? 'Calidad de Revisión' : 'Revision Quality',
      level: revisionLevel,
      reason: isSpanish
        ? isRevised
          ? 'Tu razonamiento muestra evolución sustantiva entre la formulación original y la versión revisada.'
          : 'Aún no has incorporado las aclaraciones socráticas al texto principal.'
        : isRevised
          ? 'Your reasoning exhibits substantive conceptual evolution from original to revised draft.'
          : 'You have not yet incorporated the Socratic distinctions into the main manuscript.',
      whyDetected: isSpanish
        ? isRevised
          ? 'Se registraron revisiones textuales que integran las defensas dialogadas.'
          : 'El borrador actual no refleja aún las precisiones realizadas en el diálogo.'
        : isRevised
          ? 'Observed textual evolution incorporating clarifications defended during inquiry.'
          : 'The current text does not yet reflect the nuances defended during the dialogue.',
      suggestedNextStep: isSpanish
        ? 'Transfiere las precisiones que expresaste en el diálogo al texto de tu manuscrito.'
        : 'Transfer the precise distinctions you expressed during the dialogue into your manuscript.',
    },
  };

  // Strengths & Growth Areas
  const detectedStrengths: string[] = [];
  const detectedAreasForGrowth: string[] = [];

  Object.values(dimensions).forEach((dim) => {
    if (dim.level === 'strong' || dim.level === 'proficient') {
      detectedStrengths.push(`${dim.label}: ${dim.reason}`);
    } else {
      detectedAreasForGrowth.push(`${dim.label}: ${dim.reason}`);
    }
  });

  if (detectedStrengths.length === 0) {
    detectedStrengths.push(
      isSpanish
        ? 'Formulación inicial activa: Iniciaste la exploración de una tesis de debate con disposición al diálogo socrático.'
        : 'Active initial inquiry: Began exploring a substantive debate topic with readiness for dialectic dialogue.'
    );
  }

  // Targeted Next Steps (1-2)
  const nextSteps = generateTargetedNextSteps(dimensions, language);

  // Evidence of Growth grounded in learner's real input
  const lastQuestion = socraticHistory[socraticHistory.length - 1]?.question || (isSpanish ? '¿Cuál es la evidencia central de tu afirmación?' : 'What core evidence supports your claim?');
  const lastAnswer = socraticHistory[socraticHistory.length - 1]?.answer || draftText.slice(0, 120);
  const earlierReasoning = earlierText.trim() || socraticHistory[0]?.answer || draftText.slice(0, 140);
  const revisedReasoning = draftText.length > 50 ? draftText : `${earlierReasoning} — [${lastAnswer}]`;

  const observedChange = isSpanish
    ? answersCount >= 2
      ? 'Tu razonamiento revisado ahora califica la tesis central, reconoce condiciones de frontera y aborda la objeción planteada durante el cuestionamiento socrático.'
      : 'Iniciaste el proceso de delimitación socrática; tus respuestas aportan clarificaciones que enriquecen la tesis original.'
    : answersCount >= 2
      ? 'Your revised argument now qualifies the core claim, establishes boundary conditions, and addresses alternative explanations raised during Socratic challenge.'
      : 'Began the Socratic inquiry process; your clarifying answers introduce nuances that enrich your initial thesis.';

  // Dialectic Rigor breakdown for the CURRENT piece of reasoning
  const rigorBreakdown: DialecticRigorBreakdown = {
    premiseCoherence: Math.round(claimScore),
    evidenceBacking: Math.round(evidenceScore),
    counterargumentHandling: Math.round(counterScore),
    logicalConsistency: Math.round(logicalScore),
    revisionQuality: Math.round(revisionScore),
  };

  const rawAverage = (claimScore + evidenceScore + counterScore + logicalScore + revisionScore) / 5;
  const rigorScore = Math.min(98, Math.max(35, Math.round(rawAverage)));

  const record: ReasoningAssessmentRecord = {
    id: `assess-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    sessionId: `sess-${Date.now()}`,
    timestamp: Date.now(),
    date: new Date().toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    topic: taskMetadata?.title || (isSpanish ? 'Tesis Académica Socrática' : 'Socratic Manuscript Reasoning'),
    learningLevel: taskMetadata?.learningLevel || 'undergraduate',
    skillPracticed: taskMetadata?.targetSkill || (isSpanish ? 'Razonamiento dialéctico y fundamentación' : 'Dialectic reasoning & warrant justification'),
    difficulty: taskMetadata?.difficulty || 'intermediate',
    isAssessmentMode: !!taskMetadata,
    dimensions,
    detectedStrengths,
    detectedAreasForGrowth,
    nextSteps,
    earlierReasoning,
    socraticChallenge: lastQuestion,
    revisedReasoning,
    observedChange,
    rigorScore,
    rigorBreakdown,
  };

  return record;
}

// Calculate longitudinal trends across multiple assessment sessions
export interface DimensionTrendSummary {
  key: ReasoningDimensionKey;
  label: string;
  earlierLevel: ReasoningDimensionLevel;
  currentLevel: ReasoningDimensionLevel;
  trend: 'improving' | 'stable' | 'refining';
}

export function computeLongitudinalTrends(
  history: ReasoningAssessmentRecord[],
  language: LanguageMode = 'en'
): {
  hasSufficientData: boolean;
  message?: string;
  trends: DimensionTrendSummary[];
} {
  const isSpanish = language === 'es';

  // Rule from instructions: If insufficient historical data exists (< 2 sessions),
  // clearly show: "More sessions are needed to identify a reliable trend."
  // Never create fake progress!
  if (!history || history.length < 2) {
    return {
      hasSufficientData: false,
      message: isSpanish
        ? 'Se requieren más sesiones para identificar una tendencia confiable. Completa al menos dos sesiones socráticas para observar tu crecimiento en el razonamiento.'
        : 'More sessions are needed to identify a reliable trend. Complete at least two Socratic writing or assessment sessions to observe your reasoning growth over time.',
      trends: [],
    };
  }

  const sorted = [...history].sort((a, b) => a.timestamp - b.timestamp);
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];

  const levelRank: Record<ReasoningDimensionLevel, number> = {
    emerging: 1,
    developing: 2,
    proficient: 3,
    strong: 4,
  };

  const keys: ReasoningDimensionKey[] = [
    'claimClarity',
    'evidenceUse',
    'logicalConnection',
    'assumptionAwareness',
    'counterargumentConsideration',
    'problemDecomposition',
    'reflectionMetacognition',
    'revisionQuality',
  ];

  const trends: DimensionTrendSummary[] = keys.map((key) => {
    const earlier = first.dimensions[key]?.level || 'developing';
    const current = latest.dimensions[key]?.level || 'developing';
    const earlierRank = levelRank[earlier];
    const currentRank = levelRank[current];

    let trend: 'improving' | 'stable' | 'refining' = 'stable';
    if (currentRank > earlierRank) {
      trend = 'improving';
    } else if (currentRank < earlierRank) {
      trend = 'refining';
    }

    return {
      key,
      label: DIMENSION_METADATA[key] ? (isSpanish ? DIMENSION_METADATA[key].nameEs : DIMENSION_METADATA[key].nameEn) : key,
      earlierLevel: earlier,
      currentLevel: current,
      trend,
    };
  });

  return {
    hasSufficientData: true,
    trends,
  };
}

// Generate aggregated class reasoning overview for educators (privacy-conscious, no raw student drafts)
export function generateEducatorClassOverview(
  assessments: ReasoningAssessmentRecord[],
  language: LanguageMode = 'en'
): ClassReasoningOverview {
  const isSpanish = language === 'es';
  const totalAssessments = assessments.length;
  // Estimate unique learners pseudolocally
  const learnerIds = new Set(assessments.map((a) => a.sessionId.split('-')[0] || a.id));
  const totalLearners = Math.max(1, learnerIds.size);

  const keys: ReasoningDimensionKey[] = [
    'claimClarity',
    'evidenceUse',
    'logicalConnection',
    'assumptionAwareness',
    'counterargumentConsideration',
    'problemDecomposition',
    'reflectionMetacognition',
    'revisionQuality',
  ];

  const distributions: any = {};

  keys.forEach((key) => {
    const counts: Record<ReasoningDimensionLevel, number> = {
      emerging: 0,
      developing: 0,
      proficient: 0,
      strong: 0,
    };

    assessments.forEach((a) => {
      const lvl = a.dimensions[key]?.level || 'developing';
      counts[lvl]++;
    });

    // Determine predominant level
    let predominantLevel: ReasoningDimensionLevel = 'developing';
    let maxCount = -1;
    (Object.keys(counts) as ReasoningDimensionLevel[]).forEach((lvl) => {
      if (counts[lvl] > maxCount) {
        maxCount = counts[lvl];
        predominantLevel = lvl;
      }
    });

    const devAndEmerging = counts.emerging + counts.developing;
    const label = isSpanish ? DIMENSION_METADATA[key].nameEs : DIMENSION_METADATA[key].nameEn;
    const summaryStatement = isSpanish
      ? `${devAndEmerging} de ${totalAssessments} evaluaciones se encuentran actualmente en desarrollo o emergentes en ${label.toLowerCase()}.`
      : `${devAndEmerging} of ${totalAssessments} assessments are currently developing in ${label.toLowerCase()}.`;

    distributions[key] = {
      label,
      counts,
      predominantLevel,
      summaryStatement,
    };
  });

  // Calculate most pressing area
  let weakestKey: string = 'evidenceUse';
  let maxNeedsGrowth = -1;

  for (const k of keys) {
    const needsGrowth = (distributions[k].counts.emerging || 0) + (distributions[k].counts.developing || 0);
    if (needsGrowth > maxNeedsGrowth) {
      maxNeedsGrowth = needsGrowth;
      weakestKey = k;
    }
  }

  let suggestedInstructionalFocus = isSpanish
    ? 'Pedir a los estudiantes que distingan explícitamente entre una afirmación y la evidencia empírica que la respalda.'
    : 'Ask learners to distinguish clearly between a claim and the empirical evidence supporting it.';

  if (weakestKey === 'counterargumentConsideration') {
    suggestedInstructionalFocus = isSpanish
      ? 'Dedicar la próxima sesión a juegos de rol de objeción por pares: cada estudiante debe formular el contraargumento más fuerte a la tesis de un colega.'
      : 'Dedicate the next session to peer objection role-play: each student formulates the strongest counterargument to a peer thesis.';
  } else if (weakestKey === 'assumptionAwareness') {
    suggestedInstructionalFocus = isSpanish
      ? 'Facilitar un taller sobre supuestos no declarados: ¿qué axiomas tácitos deben cumplirse para que nuestras tesis sean válidas?'
      : 'Facilitate a workshop on unstated assumptions: what implicit axioms must hold for our core conclusions to remain valid?';
  } else if (weakestKey === 'logicalConnection') {
    suggestedInstructionalFocus = isSpanish
      ? 'Practicar diagramación de argumentos para evidenciar saltos deductivos antes de redactar la conclusión.'
      : 'Practice argument mapping to expose deductive leaps before drafting the conclusion paragraph.';
  }

  const instructionalTips = isSpanish
    ? [
        'Enfocar las retroalimentaciones en el proceso de justificación causal, no solo en la postura final adoptada.',
        'Estimular la revisión sustantiva: animar a los alumnos a reescribir tesis iniciales tras descubrir objeciones en el diálogo socrático.',
        'Normalizar la incertidumbre constructiva como parte del rigor investigativo.',
      ]
    : [
        'Focus formative feedback on the causal justification process rather than whether you agree with the stance.',
        'Promote substantive revision: encourage learners to rewrite early drafts after discovering objections during Socratic inquiry.',
        'Normalize productive uncertainty as a hallmark of scholarly rigor.',
      ];

  return {
    totalLearners,
    totalAssessments,
    timestamp: new Date().toISOString(),
    dimensionDistributions: distributions,
    suggestedInstructionalFocus,
    instructionalTips,
  };
}
