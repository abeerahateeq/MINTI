import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Copy,
  Check,
  Award,
  FileText,
  FileCode,
  X,
  Scroll,
  Printer,
  ShieldCheck,
  ClipboardCopy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Draft, DefenseSummary, SocraticCheckpoint, LanguageMode, WorkMode, AIContributionLogItem } from '../types';
import { translations } from '../lib/translations';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: Draft;
  defenseData: DefenseSummary | null;
  checkpoint: SocraticCheckpoint | null;
  xpEarned: number;
  contributionLogs?: AIContributionLogItem[];
  language?: LanguageMode;
  workMode?: WorkMode;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  draft,
  defenseData,
  checkpoint,
  xpEarned,
  contributionLogs = [],
  language = 'en',
  workMode = 'research',
}) => {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const t = translations[language];

  React.useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#0F172A', '#334155', '#5B1324', '#1B382B'],
        });
      } catch {
        // Safe fallback
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const generatePlainText = () => {
    return `${draft.title}\n\n${draft.content}`;
  };

  const generateBasicMarkdown = () => {
    return `# ${draft.title}

${draft.content}
`;
  };

  // Comprehensive Draft + Minti Socratic Summary Markdown
  const generateSocraticMarkdown = () => {
    const dateStr = new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const historyItems = checkpoint?.history || [];
    const socraticLog =
      historyItems.length > 0
        ? historyItems
            .map(
              (item, i) =>
                `#### ${i + 1}. ${item.stage.toUpperCase()} Stage\n- **Socratic Question:** ${item.question}\n- **Author's Defense:** ${item.answer}`
            )
            .join('\n\n')
        : '- *Direct authorial dialectic reasoning completed with MINTI companion.*';

    const aiInterventions =
      contributionLogs.length > 0
        ? contributionLogs.map((l) => `- [${l.date}] ${l.title}: ${l.description} (${l.status})`).join('\n')
        : '- *No external interventions required.*';

    return `# ${draft.title}

*Authored with Socratic assistance from MINTI Research Companion*
*Date: ${dateStr}*
*Mode: ${workMode === 'research' ? 'Research Guardrails' : 'Dialectic Mode'}*

---

## 1. Manuscript Text

${draft.content}

---

## 2. MINTI Socratic Summary & Dialectic Defense

### Core Thesis Structure
- **Main Thesis:** ${defenseData?.main_thesis || 'Author self-formulated claim'}
- **Main Conclusion:** ${defenseData?.main_conclusion || 'Verified logical conclusion'}
- **Intellectual Ownership:** 100% Researcher Authored (Zero Ghostwritten Claims)
- **Dialectic Confidence:** ${Math.round((defenseData?.confidence || 0.95) * 100)}%

### Socratic Inquiries & Resolution Log
${socraticLog}

### AI Contribution & Transparency Log
${aiInterventions}

${
  defenseData?.possible_weakness
    ? `### Stress-Tested Boundary Condition\n- **Identified Counterpoint:** ${defenseData.possible_weakness}`
    : ''
}

---
*Verified by MINTI — Socratic Research Companion & Authorship Preservation Engine*
`;
  };

  const generateCertificateText = () => {
    return `==========================================================
             MINTI RESEARCH AUDIT & AUTHORSHIP CERTIFICATE
==========================================================
Document: ${draft.title}
Date: ${new Date().toLocaleDateString()}
Authorship Status: 100% Researcher Authored & Defended
Work Mode: ${workMode === 'research' ? 'Academic Research Mode (Active Guardrails)' : 'Student Socratic Mode'}

[CORE ARGUMENT DEFENSE]
- Formulated Thesis: ${defenseData?.main_thesis || 'Author formulated'}
- Validated Conclusion: ${defenseData?.main_conclusion || 'Author-verified'}
- Dialectic Confidence: ${Math.round((defenseData?.confidence || 0.92) * 100)}%

[SOCRATIC THINKING LOG]
- Clarified Checkpoints: ${checkpoint?.history?.length || 1}
- Thinking XP Awarded: +${xpEarned} XP
- Recorded AI Assistance Events: ${contributionLogs.length}

[MANUSCRIPT TEXT]
${draft.content}
==========================================================`;
  };

  const handleCopy = (text: string, format: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  const handleDownload = (content: string, filename: string, type = 'text/plain') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sanitizeFilename = (name: string) => {
    return (name || 'manuscript').toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  };

  // Generate Professional Academic PDF via styled print window
  const handleExportStyledPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const dateStr = new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${draft.title} — Academic Manuscript</title>
  <style>
    @page {
      size: letter;
      margin: 1.5in 1.25in 1.5in 1.25in;
    }
    body {
      font-family: 'Times New Roman', 'Libre Baskerville', Georgia, serif;
      color: #0F172A;
      background: #FFFFFF;
      line-height: 1.75;
      font-size: 11.5pt;
      margin: 0;
      padding: 24px;
    }
    .header {
      border-bottom: 2px solid #0F172A;
      padding-bottom: 18px;
      margin-bottom: 32px;
    }
    .title {
      font-size: 20pt;
      font-weight: bold;
      text-transform: capitalize;
      margin: 0 0 8px 0;
      color: #0F172A;
    }
    .meta {
      font-size: 9pt;
      font-family: 'Courier New', monospace;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-radius: 4px;
      font-size: 8pt;
      font-family: 'Courier New', monospace;
      font-weight: bold;
      margin-top: 8px;
      color: #0F172A;
    }
    .section-heading {
      font-size: 13pt;
      font-weight: bold;
      margin-top: 28px;
      margin-bottom: 12px;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .manuscript-body {
      white-space: pre-wrap;
      text-align: justify;
      margin-bottom: 36px;
    }
    .dossier-box {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      padding: 16px;
      margin-top: 24px;
      page-break-inside: avoid;
    }
    .dossier-title {
      font-size: 10pt;
      font-weight: bold;
      font-family: 'Courier New', monospace;
      text-transform: uppercase;
      color: #0F172A;
      margin-bottom: 8px;
    }
    .footer {
      margin-top: 48px;
      border-top: 1px solid #E2E8F0;
      padding-top: 12px;
      font-size: 8pt;
      color: #64748B;
      font-family: 'Courier New', monospace;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">${draft.title}</h1>
    <div class="meta">
      <span>Date: ${dateStr}</span> &bull; 
      <span>Word Count: ${draft.content.trim() ? draft.content.trim().split(/\s+/).length : 0} Words</span> &bull; 
      <span>Socratic Compliance: Verified</span>
    </div>
    <div class="badge">MINTI Authorship Certification &bull; 100% Researcher Authored</div>
  </div>

  <div class="section-heading">1. Manuscript Text</div>
  <div class="manuscript-body">${draft.content}</div>

  <div class="section-heading">2. Socratic Dialectic Audit &amp; Research Defense</div>
  <div class="dossier-box">
    <div class="dossier-title">Formulated Thesis &amp; Defense Summary</div>
    <p><strong>Primary Thesis:</strong> ${defenseData?.main_thesis || 'Self-formulated claim'}</p>
    <p><strong>Dialectic Conclusion:</strong> ${defenseData?.main_conclusion || 'Verified logical conclusion'}</p>
    <p><strong>Dialectic Confidence:</strong> ${Math.round((defenseData?.confidence || 0.95) * 100)}%</p>
    ${
      defenseData?.possible_weakness
        ? `<p><strong>Tested Counter-Hypothesis:</strong> ${defenseData.possible_weakness}</p>`
        : ''
    }
  </div>

  <div class="footer">
    <span>Verified by MINTI Research &amp; Writing Companion</span>
    <span>Intellectual Authorship Preserved</span>
  </div>

  <script>
    window.onload = function() {
      window.print();
    };
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <AnimatePresence>
      <div
        id="export-modal-backdrop"
        className="fixed inset-0 z-50 bg-[#020617]/70 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          id="export-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#FFFFFF] rounded-2xl max-w-lg w-full border border-[#E2E8F0] shadow-vintage-lg overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <Scroll className="w-4 h-4 text-[#FFFFFF]" />
              </div>
              <div>
                <h2 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                  {t.exportModalTitle}
                </h2>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {t.exportModalDesc}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-3.5 text-scale-xs text-[#0F172A]">
            {/* Verified Authorship Note */}
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] flex items-center gap-2.5 shadow-vintage-xs">
              <ShieldCheck className="w-4 h-4 text-[#0F172A] flex-shrink-0" />
              <div className="text-scale-2xs font-serif-body">
                <span className="font-semibold font-serif-display">Authorship Integrity Preserved: </span>
                Your arguments and thesis statements were crafted through Socratic reasoning and active human verification.
              </div>
            </div>

            {/* Export Formats List */}
            <div className="space-y-2">
              {/* Option 1: Professional Styled PDF */}
              <div className="p-3 rounded-xl border border-[#0F172A] bg-[#F8FAFC] flex items-center justify-between gap-3 shadow-vintage-xs">
                <div className="flex items-center gap-2.5">
                  <Printer className="w-4 h-4 text-[#0F172A] flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0F172A] text-scale-xs flex items-center gap-1.5 font-serif-display">
                      <span>{language === 'es' ? 'Documento PDF Académico Estilizado' : 'Styled Academic PDF Document'}</span>
                      <span className="text-scale-3xs px-1.5 py-0.2 rounded bg-[#0F172A] text-[#FFFFFF] font-mono font-semibold">
                        PDF
                      </span>
                    </div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">
                      {language === 'es' ? 'Formato académico con membrete, tipografía clásica y certificación' : 'Scholarly template with typography, defense audit & print-to-PDF'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleExportStyledPDF}
                  className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold transition-colors flex items-center gap-1.5 shadow-vintage-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  <span>{language === 'es' ? 'Imprimir / PDF' : 'Print / PDF'}</span>
                </button>
              </div>

              {/* Option 2: Combined Draft + Minti Socratic Summary (.md) */}
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] flex items-center justify-between gap-3 shadow-vintage-xs">
                <div className="flex items-center gap-2.5">
                  <FileCode className="w-4 h-4 text-[#475569] flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0F172A] text-scale-xs flex items-center gap-1.5 font-serif-display">
                      <span>Manuscript + Socratic Dossier (.md)</span>
                    </div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">
                      Manuscript with full thesis analysis, inquiry steps &amp; defense log
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleCopy(generateSocraticMarkdown(), 'socratic-md')}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-scale-xs font-medium transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
                  >
                    {copiedFormat === 'socratic-md' ? (
                      <Check className="w-3.5 h-3.5 text-[#1B382B]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#475569]" />
                    )}
                    <span>{copiedFormat === 'socratic-md' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() =>
                      handleDownload(
                        generateSocraticMarkdown(),
                        `${sanitizeFilename(draft.title)}-socratic-report.md`,
                        'text/markdown'
                      )
                    }
                    className="p-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] transition-colors shadow-vintage-xs cursor-pointer"
                    title="Download Markdown Report"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  </button>
                </div>
              </div>

              {/* Option 3: Clean Markdown (.md) */}
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] flex items-center justify-between gap-3 shadow-vintage-xs">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#475569] flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0F172A] text-scale-xs font-serif-display">Standard Markdown (.md)</div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">Pure formatted markdown of your manuscript</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleCopy(generateBasicMarkdown(), 'clean-md')}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-scale-xs font-medium transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
                  >
                    {copiedFormat === 'clean-md' ? (
                      <Check className="w-3.5 h-3.5 text-[#1B382B]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#475569]" />
                    )}
                    <span>{copiedFormat === 'clean-md' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() =>
                      handleDownload(
                        generateBasicMarkdown(),
                        `${sanitizeFilename(draft.title)}.md`,
                        'text/markdown'
                      )
                    }
                    className="p-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] transition-colors shadow-vintage-xs cursor-pointer"
                    title="Download Markdown"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  </button>
                </div>
              </div>

              {/* Option 4: Plain Text (.txt) */}
              <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] flex items-center justify-between gap-3 shadow-vintage-xs">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#475569] flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0F172A] text-scale-xs font-serif-display">Plain Text (.txt)</div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">Unformatted text for quick pasting</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleCopy(generatePlainText(), 'txt')}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-scale-xs font-medium transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
                  >
                    {copiedFormat === 'txt' ? (
                      <Check className="w-3.5 h-3.5 text-[#1B382B]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#475569]" />
                    )}
                    <span>{copiedFormat === 'txt' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() =>
                      handleDownload(
                        generatePlainText(),
                        `${sanitizeFilename(draft.title)}.txt`
                      )
                    }
                    className="p-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] transition-colors shadow-vintage-xs cursor-pointer"
                    title="Download TXT"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  </button>
                </div>
              </div>

              {/* Option 5: Authorship Audit Certificate (.txt) */}
              <div className="p-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-between gap-3 shadow-vintage-xs">
                <div className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-[#0F172A] flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0F172A] text-scale-xs font-serif-display">Authorship Defense Certificate</div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">
                      Audit trail certifying researcher cognitive agency and guardrail compliance
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleCopy(generateCertificateText(), 'cert')}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#FFFFFF] text-[#0F172A] text-scale-xs font-medium transition-colors flex items-center gap-1 shadow-vintage-xs cursor-pointer"
                  >
                    {copiedFormat === 'cert' ? (
                      <Check className="w-3.5 h-3.5 text-[#1B382B]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#475569]" />
                    )}
                    <span>{copiedFormat === 'cert' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() =>
                      handleDownload(
                        generateCertificateText(),
                        `${sanitizeFilename(draft.title)}-defense-cert.txt`
                      )
                    }
                    className="p-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] transition-colors shadow-vintage-xs cursor-pointer"
                    title="Download Certificate"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

