// Multi-Tiered Sentence & Document Language Detection Engine
// Supports English ('en'), Spanish ('es'), and Mixed English/Spanish ('mixed')

export type DetectedLanguage = 'en' | 'es' | 'mixed';

export interface SentenceLanguageInfo {
  sentence: string;
  language: 'en' | 'es';
  confidence: number;
  start: number;
  end: number;
}

export interface LanguageDetectionResult {
  detected_language: DetectedLanguage;
  is_mixed_language: boolean;
  confidence: number;
  dominant_language: 'en' | 'es';
  english_ratio: number;
  spanish_ratio: number;
  sentence_breakdown: SentenceLanguageInfo[];
}

// Common Spanish Stopwords and High-Signal Linguistic Markers
const SPANISH_MARKERS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'del', 'al', 'que', 'de', 'en', 'y', 'a',
  'por', 'para', 'con', 'sin', 'sobre', 'entre', 'hacia', 'hasta', 'desde', 'durante', 'contra',
  'es', 'son', 'fue', 'era', 'ser', 'estar', 'está', 'están', 'estaba', 'tiene', 'tienen', 'había', 'hubo',
  'puede', 'pueden', 'hacer', 'decir', 'pero', 'porque', 'como', 'más', 'muy', 'también', 'este', 'esta',
  'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'aquel', 'aquella', 'su', 'sus', 'mi', 'mis', 'tu', 'tus',
  'nuestro', 'nuestra', 'nuestros', 'nuestras', 'yo', 'tú', 'él', 'ella', 'ellos', 'ellas', 'nosotros',
  'nosotras', 'usted', 'ustedes', 'me', 'te', 'se', 'nos', 'le', 'les', 'lo', 'los', 'la', 'las',
  'estudiante', 'estudiantes', 'investigación', 'inteligencia', 'artificial', 'educación', 'aprendizaje',
  'desarrollo', 'pensamiento', 'crítico', 'autonomía', 'dependencia', 'práctica', 'independiente',
  'trabajo', 'análisis', 'hipótesis', 'conclusión', 'evidencia', 'método', 'teoría', 'sistema', 'sistemas'
]);

// Common English Stopwords and High-Signal Linguistic Markers
const ENGLISH_MARKERS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
  'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could',
  'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think',
  'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'are', 'is', 'was', 'were',
  'has', 'had', 'been', 'should', 'students', 'student', 'intelligence', 'artificial', 'writing',
  'research', 'improve', 'critical', 'thinking', 'education', 'learning', 'classroom', 'experiment'
]);

const SPANISH_DIACRITICS_REGEX = /[áéíóúÁÉÍÓÚñÑüÜ¿¡]/;

/**
 * Clean and segment text into sentences while preserving character offsets.
 */
export function segmentSentences(text: string): Array<{ text: string; start: number; end: number }> {
  if (!text || text.trim().length === 0) return [];

  const sentences: Array<{ text: string; start: number; end: number }> = [];
  const regex = /[^.!?\n]+(?:[.!?\n]+|$)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const raw = match[0];
    const trimmed = raw.trim();
    if (trimmed.length > 0) {
      const offset = match.index + raw.indexOf(trimmed);
      sentences.push({
        text: trimmed,
        start: offset,
        end: offset + trimmed.length,
      });
    }
  }

  if (sentences.length === 0 && text.trim().length > 0) {
    const trimmed = text.trim();
    const offset = text.indexOf(trimmed);
    sentences.push({ text: trimmed, start: offset, end: offset + trimmed.length });
  }

  return sentences;
}

/**
 * Tokenizes text into lowercase alphabetic words, supporting UTF-8 accented characters.
 */
export function tokenizeWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-záéíóúüñ]+/gu) || []).filter(Boolean);
}

/**
 * Detect language of a specific sentence or short clause.
 */
export function detectSentenceLanguage(sentence: string): { language: 'en' | 'es'; confidence: number; spanishHits: number; englishHits: number } {
  const words = tokenizeWords(sentence);
  if (words.length === 0) return { language: 'en', confidence: 0.5, spanishHits: 0, englishHits: 0 };

  let spanishHits = 0;
  let englishHits = 0;

  // Spanish diacritics provide a strong signal
  if (SPANISH_DIACRITICS_REGEX.test(sentence)) {
    spanishHits += 2;
  }

  for (const w of words) {
    if (SPANISH_MARKERS.has(w)) spanishHits++;
    if (ENGLISH_MARKERS.has(w)) englishHits++;
  }

  // Check specific unambiguous structural markers
  if (/\b(pero|porque|también|además|sin embargo|por lo tanto|los|las|del|al)\b/i.test(sentence)) {
    spanishHits += 1.5;
  }
  if (/\b(the|however|furthermore|therefore|although|because|their|should|which)\b/i.test(sentence)) {
    englishHits += 1.5;
  }

  const total = spanishHits + englishHits;
  if (total === 0) {
    // Default fallback based on character features
    const hasSpanishChars = SPANISH_DIACRITICS_REGEX.test(sentence);
    return {
      language: hasSpanishChars ? 'es' : 'en',
      confidence: 0.6,
      spanishHits,
      englishHits,
    };
  }

  if (spanishHits > englishHits) {
    const conf = Math.min(0.98, Math.max(0.65, spanishHits / total));
    return { language: 'es', confidence: conf, spanishHits, englishHits };
  } else {
    const conf = Math.min(0.98, Math.max(0.65, englishHits / total));
    return { language: 'en', confidence: conf, spanishHits, englishHits };
  }
}

/**
 * Comprehensive Language Detection:
 * Evaluates document and sentence-level signals to determine if the text is English, Spanish, or Mixed.
 */
export function detectDocumentLanguage(text: string, requestedLang?: 'en' | 'es' | 'mixed'): LanguageDetectionResult {
  const clean = (text || '').trim();
  if (clean.length === 0) {
    return {
      detected_language: requestedLang || 'en',
      is_mixed_language: requestedLang === 'mixed',
      confidence: 1.0,
      dominant_language: requestedLang === 'es' ? 'es' : 'en',
      english_ratio: requestedLang === 'es' ? 0 : 1,
      spanish_ratio: requestedLang === 'es' ? 1 : 0,
      sentence_breakdown: [],
    };
  }

  const sentenceSegments = segmentSentences(clean);
  const sentenceBreakdown: SentenceLanguageInfo[] = [];

  let totalSpanishHits = 0;
  let totalEnglishHits = 0;
  let spanishSentences = 0;
  let englishSentences = 0;

  for (const s of sentenceSegments) {
    const info = detectSentenceLanguage(s.text);
    totalSpanishHits += info.spanishHits;
    totalEnglishHits += info.englishHits;
    if (info.language === 'es') spanishSentences++;
    else englishSentences++;

    sentenceBreakdown.push({
      sentence: s.text,
      language: info.language,
      confidence: info.confidence,
      start: s.start,
      end: s.end,
    });
  }

  // Also examine overall document token markers
  const allWords = tokenizeWords(clean);
  for (const w of allWords) {
    if (SPANISH_MARKERS.has(w)) totalSpanishHits += 0.5;
    if (ENGLISH_MARKERS.has(w)) totalEnglishHits += 0.5;
  }
  if (SPANISH_DIACRITICS_REGEX.test(clean)) {
    totalSpanishHits += 3;
  }

  const grandTotal = totalSpanishHits + totalEnglishHits;
  const spanishRatio = grandTotal > 0 ? totalSpanishHits / grandTotal : 0;
  const englishRatio = grandTotal > 0 ? totalEnglishHits / grandTotal : 0;

  // Criteria for Mixed English/Spanish:
  // Substantial presence of both languages (e.g. at least 20% of either language when enough words exist)
  // Or multi-sentence documents with both English and Spanish sentences
  // Or single sentence containing distinct English clause + Spanish clause (e.g. "Artificial intelligence can help..., pero depender demasiado...")
  const hasSubstantialBothWords =
    allWords.length >= 6 &&
    totalSpanishHits >= 2 &&
    totalEnglishHits >= 2 &&
    spanishRatio >= 0.18 &&
    englishRatio >= 0.18;

  const hasSentenceLevelMixing =
    sentenceSegments.length >= 2 &&
    spanishSentences >= 1 &&
    englishSentences >= 1;

  // Detect clause-level code switching in single sentence (e.g. English clause followed by Spanish conjunction + clause)
  const hasClauseLevelSwitching =
    /\b(can|could|should|will|is|are|the)\b.*?\b(pero|también|además|sin embargo|porque|de ella|de él|puede|pueden)\b/i.test(clean) ||
    /\b(puede|pueden|es|son|pero|porque)\b.*?\b(however|furthermore|students|independent|writing|thinking)\b/i.test(clean);

  const isMixed = hasSubstantialBothWords || hasSentenceLevelMixing || (hasClauseLevelSwitching && allWords.length >= 6);

  let detected_language: DetectedLanguage;
  if (isMixed) {
    detected_language = 'mixed';
  } else if (totalSpanishHits > totalEnglishHits || (totalSpanishHits > 0 && totalEnglishHits === 0)) {
    detected_language = 'es';
  } else {
    detected_language = 'en';
  }

  // If user explicitly pinned a language mode and it is not strongly mixed, respect user choice
  if (requestedLang && requestedLang !== 'mixed' && !isMixed) {
    detected_language = requestedLang;
  } else if (requestedLang === 'mixed') {
    detected_language = 'mixed';
  }

  const dominant_language = (spanishRatio > englishRatio || detected_language === 'es') ? 'es' : 'en';

  return {
    detected_language,
    is_mixed_language: detected_language === 'mixed',
    confidence: isMixed ? 0.92 : Math.max(0.75, Math.abs(spanishRatio - englishRatio)),
    dominant_language,
    english_ratio: englishRatio,
    spanish_ratio: spanishRatio,
    sentence_breakdown: sentenceBreakdown,
  };
}
