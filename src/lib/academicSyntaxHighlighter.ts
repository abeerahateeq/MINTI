/**
 * Lightweight Academic Syntax Highlighting Engine
 * 
 * Tokenizes and visually distinguishes:
 * 1. Academic Quotes (blockquotes, dialogue, direct citations)
 * 2. Literature References (APA/IEEE/Chicago parenthetical citations, numeric brackets)
 * 3. Structural Argument Elements (Theses, Premises, Counterpoints, Definitions, Warrants)
 */

export type AcademicTokenType =
  | 'text'
  | 'heading'
  | 'quote_block'
  | 'quote_inline'
  | 'citation'
  | 'thesis_tag'
  | 'premise_tag'
  | 'counterpoint_tag'
  | 'evidence_tag'
  | 'conclusion_tag'
  | 'clarification_tag'
  | 'bold_warrant'
  | 'italic_concept'
  | 'code_mono';

export interface AcademicToken {
  type: AcademicTokenType;
  content: string;
  raw: string;
  label?: string;
}

// Regex Patterns for Academic Structure
const PATTERNS = {
  HEADING: /^(#{1,4}\s+[^\n]+)/m,
  QUOTE_BLOCK: /^(>\s+[^\n]+)/m,
  THESIS_TAG: /\[(Tesis Central|Tesis|Thesis Claim|Thesis)\]/i,
  PREMISE_TAG: /\[(Premisa|Premise|Premisa \d+|Premise \d+|Garantía|Warrant)\]/i,
  COUNTERPOINT_TAG: /\[(Contraargumento|Counter-Argument|Counterpoint|Objeción|Objection)\]/i,
  EVIDENCE_TAG: /\[(Evidencia|Evidence|Dato Empírico|Empirical Data)\]/i,
  CONCLUSION_TAG: /\[(Conclusión|Conclusion|Síntesis|Synthesis)\]/i,
  CLARIFICATION_TAG: /\[(Definición requerida|Clarification needed|Clarificar|Clarify):?\s*([^\]]+)?\]/i,
  CITATION: /(\([A-ZÁÉÍÓÚÑa-záéíóúñ\s&.,-]+,\s*\d{4}[a-z]?(?:,\s*p\.?\s*\d+(?:-\d+)?)?\)|\[\d+\]|\[[A-ZÁÉÍÓÚÑa-z]+(?:\s+et\s+al\.)?,?\s*\d{4}\]|@[a-zA-Z0-9_-]+)/,
  QUOTE_INLINE: /(["“«][^"”»\n]{3,300}["”»])/,
  BOLD_WARRANT: /(\*\*[^*]+\*\*)/,
  ITALIC_CONCEPT: /(\*[^*]+\*)/,
};

/**
 * Tokenize a manuscript line by line and chunk by chunk
 */
export function tokenizeAcademicText(text: string): AcademicToken[] {
  if (!text) return [];

  const lines = text.split('\n');
  const tokens: AcademicToken[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check line-level tokens first
    const trimmed = line.trim();

    if (trimmed.startsWith('#')) {
      const headingMatch = line.match(/^(\#{1,4})\s+(.+)$/);
      if (headingMatch) {
        tokens.push({
          type: 'heading',
          content: headingMatch[2],
          raw: line,
          label: `H${headingMatch[1].length}`,
        });
        if (i < lines.length - 1) tokens.push({ type: 'text', content: '\n', raw: '\n' });
        continue;
      }
    }

    if (trimmed.startsWith('>')) {
      const quoteMatch = line.match(/^>\s*(.+)$/);
      tokens.push({
        type: 'quote_block',
        content: quoteMatch ? quoteMatch[1] : line.slice(1),
        raw: line,
        label: 'Quote',
      });
      if (i < lines.length - 1) tokens.push({ type: 'text', content: '\n', raw: '\n' });
      continue;
    }

    // Process inline tokens
    tokenizeInline(line, tokens);

    if (i < lines.length - 1) {
      tokens.push({ type: 'text', content: '\n', raw: '\n' });
    }
  }

  return tokens;
}

function tokenizeInline(line: string, tokens: AcademicToken[]) {
  let remaining = line;

  while (remaining.length > 0) {
    // 1. Structural Tag: Thesis
    let match = remaining.match(/^(\[ *(?:Tesis Central|Tesis|Thesis Claim|Thesis) *\])/i);
    if (match) {
      tokens.push({ type: 'thesis_tag', content: match[1], raw: match[1], label: 'Thesis' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 2. Structural Tag: Counterpoint
    match = remaining.match(/^(\[ *(?:Contraargumento|Counter-Argument|Counterpoint|Objeción|Objection) *\])/i);
    if (match) {
      tokens.push({ type: 'counterpoint_tag', content: match[1], raw: match[1], label: 'Counterpoint' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 3. Structural Tag: Premise / Warrant
    match = remaining.match(/^(\[ *(?:Premisa(?:\s+\d+)?|Premise(?:\s+\d+)?|Garantía|Warrant) *\])/i);
    if (match) {
      tokens.push({ type: 'premise_tag', content: match[1], raw: match[1], label: 'Premise' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 4. Structural Tag: Evidence
    match = remaining.match(/^(\[ *(?:Evidencia|Evidence|Dato Empírico|Empirical Data) *\])/i);
    if (match) {
      tokens.push({ type: 'evidence_tag', content: match[1], raw: match[1], label: 'Evidence' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 5. Structural Tag: Conclusion
    match = remaining.match(/^(\[ *(?:Conclusión|Conclusion|Síntesis|Synthesis) *\])/i);
    if (match) {
      tokens.push({ type: 'conclusion_tag', content: match[1], raw: match[1], label: 'Conclusion' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 6. Structural Tag: Clarification Needed
    match = remaining.match(/^(\[ *(?:Definición requerida|Clarification needed|Clarificar|Clarify):?[^\]]*\])/i);
    if (match) {
      tokens.push({ type: 'clarification_tag', content: match[1], raw: match[1], label: 'Clarification' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 7. Citations & References (e.g. (Smith, 2023) or [1] or [García et al., 2021])
    match = remaining.match(/^(\([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñ\s&.,-]+,\s*\d{4}[a-z]?(?:,\s*p\.?\s*\d+(?:-\d+)?)?\)|\[\d+\]|\[[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñ\s.]+(?:\s+et\s+al\.)?,?\s*\d{4}\])/);
    if (match) {
      tokens.push({ type: 'citation', content: match[1], raw: match[1], label: 'Ref' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 8. Inline Quotes ("...", “...”, «...»)
    match = remaining.match(/^((?:["“«])[^"”»\n]{3,200}(?:["”»]))/);
    if (match) {
      tokens.push({ type: 'quote_inline', content: match[1], raw: match[1], label: 'Quote' });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 9. Bold Warrant / Key Concept (**text**)
    match = remaining.match(/^(\*\*[^*]+\*\*)/);
    if (match) {
      tokens.push({
        type: 'bold_warrant',
        content: match[1].slice(2, -2),
        raw: match[1],
        label: 'Emphasis',
      });
      remaining = remaining.slice(match[1].length);
      continue;
    }

    // 10. Plain text chunk up to next special character
    const nextSpecial = remaining.search(/[#>\(\[\"“«\*]/);
    if (nextSpecial === -1) {
      tokens.push({ type: 'text', content: remaining, raw: remaining });
      break;
    } else if (nextSpecial === 0) {
      // Fallback single character
      tokens.push({ type: 'text', content: remaining[0], raw: remaining[0] });
      remaining = remaining.slice(1);
    } else {
      tokens.push({ type: 'text', content: remaining.slice(0, nextSpecial), raw: remaining.slice(0, nextSpecial) });
      remaining = remaining.slice(nextSpecial);
    }
  }
}
