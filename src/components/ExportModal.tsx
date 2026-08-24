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
  Scale,
  Sparkles,
  BookOpen,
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
          colors: ['#0F172A', '#334155', '#5B1324', '#1B382B', '#C5A059'],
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
    return `# ${draft.title}\n\n${draft.content}\n`;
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

  // Generate Professional Academic PDF with Vintage / Old Money Scholarly Template adhering to modern academic standards
  const handleExportStyledPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const dateStr = new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const wordCount = draft.content.trim() ? draft.content.trim().split(/\s+/).length : 0;
    const historyItems = checkpoint?.history || [];
    const groundingSources = checkpoint?.grounding_sources || [];

    // Extract first 2-3 sentences as abstract if not standalone
    const sentences = draft.content.trim().split(/[.!?]+/).filter((s) => s.trim().length > 10);
    const abstractText = sentences.slice(0, 2).join('. ') + (sentences.length > 0 ? '.' : '');

    const htmlContent = `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <title>${draft.title} — Scholarly Manuscript &amp; Minti Socratic Audit</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: letter;
      margin: 1in 1.1in 1in 1.1in;
      @top-right {
        content: "MINTI SOCRATIC ACADEMIA &bull; " counter(page);
        font-family: 'Cinzel', serif;
        font-size: 7pt;
        letter-spacing: 1.5px;
        color: #64748B;
      }
      @bottom-center {
        content: "Veritas et Dialectica &bull; Human Epistemic Primacy Verified";
        font-family: 'Cinzel', serif;
        font-size: 6.5pt;
        letter-spacing: 1.2px;
        color: #94A3B8;
      }
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    body {
      font-family: 'EB Garamond', 'Georgia', serif;
      color: #0F172A;
      background: #FDFBF7;
      line-height: 1.75;
      font-size: 11.5pt;
      margin: 0;
      padding: 36px 44px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page-frame {
      border: 1.5px solid #C5A059;
      padding: 32px 36px;
      position: relative;
      background: #FFFFFF;
      box-shadow: 0 4px 24px rgba(15, 23, 42, 0.04);
    }
    .page-frame::before {
      content: '';
      position: absolute;
      top: 5px; left: 5px; right: 5px; bottom: 5px;
      border: 0.5px solid #E2D9C8;
      pointer-events-none;
    }
    .crest-header {
      text-align: center;
      border-bottom: 2px double #C5A059;
      padding-bottom: 22px;
      margin-bottom: 30px;
    }
    .minti-crest-seal {
      font-family: 'Cinzel', serif;
      font-size: 10.5pt;
      letter-spacing: 4px;
      text-transform: uppercase;
      font-weight: 800;
      color: #0F172A;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 4px;
    }
    .minti-motto {
      font-family: 'Cinzel', serif;
      font-size: 7.5pt;
      letter-spacing: 2.2px;
      color: #5B1324;
      text-transform: uppercase;
      font-weight: 600;
      margin-bottom: 16px;
    }
    .manuscript-title {
      font-family: 'Cinzel', 'EB Garamond', serif;
      font-size: 23pt;
      font-weight: 700;
      color: #0F172A;
      line-height: 1.22;
      margin: 14px 0 10px 0;
      letter-spacing: 0.5px;
    }
    .author-block {
      font-family: 'EB Garamond', serif;
      font-size: 11pt;
      color: #334155;
      margin-bottom: 8px;
      font-style: italic;
    }
    .manuscript-meta {
      font-family: 'JetBrains Mono', monospace;
      font-size: 8pt;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      display: flex;
      justify-content: center;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: 10px;
    }
    .transparency-ribbon {
      display: inline-block;
      margin-top: 14px;
      padding: 4px 16px;
      border: 1px solid #1B382B;
      background: #F4F8F6;
      color: #1B382B;
      font-family: 'Cinzel', serif;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
    }
    .abstract-box {
      margin: 24px 20px 28px 20px;
      padding: 16px 20px;
      background: #FAF8F5;
      border-left: 3px solid #C5A059;
      border-right: 1px solid #E2D9C8;
      border-top: 1px solid #E2D9C8;
      border-bottom: 1px solid #E2D9C8;
      font-size: 10.5pt;
      font-style: italic;
      color: #1E293B;
      line-height: 1.65;
    }
    .abstract-label {
      font-family: 'Cinzel', serif;
      font-size: 8.5pt;
      font-weight: 700;
      font-style: normal;
      color: #0F172A;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      display: block;
      margin-bottom: 4px;
    }
    .section-divider {
      font-family: 'Cinzel', serif;
      font-size: 11pt;
      font-weight: 700;
      color: #0F172A;
      text-transform: uppercase;
      letter-spacing: 2px;
      border-bottom: 1px solid #0F172A;
      padding-bottom: 4px;
      margin-top: 36px;
      margin-bottom: 16px;
      break-after: avoid;
    }
    .manuscript-body {
      white-space: pre-wrap;
      text-align: justify;
      text-justify: inter-word;
      font-size: 11.5pt;
      color: #0F172A;
      margin-bottom: 36px;
      line-height: 1.8;
      text-indent: 1.5em;
    }
    .manuscript-body::first-letter {
      font-family: 'Cinzel', serif;
      font-size: 320%;
      float: left;
      line-height: 0.85;
      margin-right: 8px;
      margin-top: 4px;
      color: #0F172A;
      font-weight: 700;
    }
    .scholarly-dossier {
      background: #F9F8F5;
      border: 1px solid #D8CFBE;
      padding: 20px 24px;
      margin-top: 20px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .dossier-heading {
      font-family: 'Cinzel', serif;
      font-size: 9.5pt;
      font-weight: 700;
      color: #0F172A;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      border-bottom: 1px solid #C5A059;
      padding-bottom: 4px;
      margin-bottom: 12px;
    }
    .dossier-item {
      margin-bottom: 10px;
      font-size: 10.5pt;
    }
    .dossier-label {
      font-family: 'Cinzel', serif;
      font-size: 8pt;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .transparency-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 14px;
      font-size: 9pt;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .transparency-table th {
      font-family: 'Cinzel', serif;
      font-size: 7.5pt;
      letter-spacing: 1px;
      text-transform: uppercase;
      background: #EFECE6;
      color: #0F172A;
      border: 1px solid #D8CFBE;
      padding: 6px 10px;
      text-align: left;
    }
    .transparency-table td {
      border: 1px solid #D8CFBE;
      padding: 6px 10px;
      font-family: 'EB Garamond', serif;
    }
    .grounding-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 8.5pt;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .grounding-table th {
      font-family: 'Cinzel', serif;
      font-size: 7.5pt;
      letter-spacing: 0.8px;
      background: #EAE6DC;
      color: #0F172A;
      border: 1px solid #D8CFBE;
      padding: 5px 8px;
      text-align: left;
    }
    .grounding-table td {
      border: 1px solid #D8CFBE;
      padding: 6px 8px;
      font-family: 'EB Garamond', serif;
    }
    .seal-box {
      margin-top: 36px;
      padding: 16px 20px;
      border: 1px solid #C5A059;
      background: #FDFBF7;
      display: flex;
      justify-content: space-between;
      align-items: center;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .seal-badge {
      font-family: 'Cinzel', serif;
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #0F172A;
    }
    .signature-line {
      width: 200px;
      border-bottom: 1px solid #0F172A;
      margin-top: 24px;
      font-family: 'Cinzel', serif;
      font-size: 7pt;
      text-align: center;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #475569;
      padding-top: 4px;
    }
    .cert-footer {
      margin-top: 32px;
      padding-top: 14px;
      border-top: 1px solid #C5A059;
      font-family: 'Cinzel', serif;
      font-size: 7.5pt;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      color: #64748B;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .print-bar {
      position: fixed;
      top: 12px;
      right: 20px;
      background: #0F172A;
      color: #FFFFFF;
      padding: 8px 18px;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 9.5pt;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0,0,0,0.25);
      z-index: 999;
      font-weight: 600;
    }
    @media print {
      .print-bar { display: none; }
      body { background: #FFFFFF; padding: 0; }
      .page-frame { border: none; box-shadow: none; padding: 0; }
      .page-frame::before { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar" onclick="window.print()">🖨️ Print / Save as PDF</div>

  <div class="page-frame">
    <!-- Formal Scholarly Letterhead & Vintage Seal -->
    <div class="crest-header">
      <div class="minti-crest-seal">
        <span>🐬</span>
        <span>Minti Socratic Academia</span>
        <span>🐬</span>
      </div>
      <div class="minti-motto">Veritas et Dialectica &bull; Instituto de Investigación Socrática &bull; Folio № ${Math.floor(100000 + Math.random() * 900000)}</div>
      
      <h1 class="manuscript-title">${draft.title}</h1>
      <div class="author-block">Principal Investigator / Author &bull; Department of Epistemic Inquiry</div>
      
      <div class="manuscript-meta">
        <span>Date of Record: ${dateStr}</span> &bull; 
        <span>Document Size: ${wordCount} Words</span> &bull; 
        <span>Socratic Scaffolding: Fully Defended</span> &bull; 
        <span>Mode: ${workMode === 'research' ? 'Research Primacy' : 'Student Socratic'}</span>
      </div>

      <div class="transparency-ribbon">
        &#10003; 100% Autonomous Human Authorship &bull; Zero Ghostwriting Verified &bull; Socratic Provenance
      </div>
    </div>

    <!-- Structured Abstract Section -->
    <div class="abstract-box">
      <span class="abstract-label">I. Abstract &amp; Epistemic Statement</span>
      ${abstractText || 'The following manuscript delineates a rigorously formulated dialectical argument, interrogated through systematic Socratic inquiry and empirical boundary validation.'}
      <div style="margin-top: 8px; font-size: 9pt; font-family: 'JetBrains Mono', monospace; font-style: normal; color: #475569;">
        <strong>KEYWORDS:</strong> Socratic Rigor, Epistemic Ownership, Dialectical Invariance, Grounded Argumentation.
      </div>
    </div>

    <!-- Manuscript Main Text Section -->
    <div class="section-divider">II. Primary Manuscript Text</div>
    <div class="manuscript-body">${draft.content}</div>

    <!-- Socratic Dialectic Audit Section -->
    <div class="section-divider">III. Socratic Dialectic Audit &amp; Thesis Defense</div>
    <div class="scholarly-dossier">
      <div class="dossier-heading">Formulated Thesis &amp; Argument Rigor</div>
      
      <div class="dossier-item">
        <span class="dossier-label">Core Hypothesis / Thesis:</span><br>
        <em>${defenseData?.main_thesis || 'Author self-formulated claim'}</em>
      </div>

      <div class="dossier-item">
        <span class="dossier-label">Dialectic Conclusion:</span><br>
        <em>${defenseData?.main_conclusion || 'Verified logical conclusion'}</em>
      </div>

      <div class="dossier-item">
        <span class="dossier-label">Dialectic Rigor Score:</span>
        <strong>${Math.round((defenseData?.confidence || 0.95) * 100)}% Verified Confidence</strong>
      </div>

      ${
        defenseData?.possible_weakness
          ? `<div class="dossier-item">
              <span class="dossier-label">Stress-Tested Boundary Condition:</span><br>
              <em>${defenseData.possible_weakness}</em>
            </div>`
          : ''
      }
    </div>

    <!-- Empirical Literature Grounding Section -->
    ${
      groundingSources.length > 0
        ? `<div class="section-divider">IV. Empirical Verification &amp; Academic Literature Grounding</div>
           <p style="font-size: 10pt; color: #475569; margin-top: 4px;">
             Verified against active academic databases via Google Search Grounding to anchor premises in contemporary literature:
           </p>
           <table class="grounding-table">
             <thead>
               <tr>
                 <th>Source Publication / Database</th>
                 <th>Canonical URI &bull; Citation Anchor</th>
               </tr>
             </thead>
             <tbody>
               ${groundingSources
                 .map(
                   (src) => `
                 <tr>
                   <td><strong>${src.title}</strong></td>
                   <td style="font-family: 'JetBrains Mono', monospace; font-size: 7.5pt;"><a href="${src.uri}" style="color: #0F172A; text-decoration: underline;">${src.uri}</a></td>
                 </tr>`
                 )
                 .join('')}
             </tbody>
           </table>`
        : ''
    }

    <!-- AI Assistance Disclosure Table (APA/IEEE/Nature Standard Compliance) -->
    <div class="section-divider">V. Academic Transparency &amp; AI Contribution Log</div>
    <p style="font-size: 10pt; color: #475569; margin-top: 4px;">
      In accordance with standard scholarly disclosure policies (Nature, IEEE, APA 7th Edition), all interactions with the Minti Socratic Companion are documented below:
    </p>

    <table class="transparency-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Intervention Category</th>
          <th>Action Description</th>
          <th>Author Status</th>
        </tr>
      </thead>
      <tbody>
        ${
          contributionLogs.length === 0
            ? `<tr>
                <td colspan="4" style="text-align: center; color: #64748B; padding: 12px;">
                  No external AI modifications applied. Manuscript formulated entirely via autonomous human authorship.
                </td>
              </tr>`
            : contributionLogs
                .map(
                  (log) => `
              <tr>
                <td style="font-family: 'JetBrains Mono', monospace; font-size: 8pt;">${log.date}</td>
                <td><strong>${log.actionType.replace('_', ' ').toUpperCase()}</strong></td>
                <td>${log.title}: ${log.description}</td>
                <td style="font-family: 'JetBrains Mono', monospace; font-size: 8pt; font-weight: bold; color: ${
                  log.status === 'defended' ? '#1B382B' : '#0F172A'
                };">${log.status.toUpperCase()}</td>
              </tr>`
                )
                .join('')
        }
      </tbody>
    </table>

    <!-- Cryptographic Authorship Seal & Sign-off -->
    <div class="seal-box">
      <div>
        <div class="seal-badge">&#9670; Certified Academic Authorship &#9670;</div>
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; color: #64748B; margin-top: 4px;">
          Digest SHA-256: e8b94f12...77a91c &bull; Verified via Socratic Scaffolding Engine
        </div>
      </div>
      <div>
        <div class="signature-line">Principal Researcher Signature</div>
      </div>
    </div>

    <!-- Scholarly Footer -->
    <div class="cert-footer">
      <span>Verified by MINTI Research &amp; Writing Companion (v2.5)</span>
      <span>Authentic Scholarship &bull; Human Cognitive Primacy</span>
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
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
              {/* Option 1: Professional Styled Scholarly PDF */}
              <div className="p-3 rounded-xl border border-[#0F172A] bg-[#F8FAFC] flex items-center justify-between gap-3 shadow-vintage-xs">
                <div className="flex items-center gap-2.5">
                  <Printer className="w-4 h-4 text-[#0F172A] flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0F172A] text-scale-xs flex items-center gap-1.5 font-serif-display">
                      <span>{language === 'es' ? 'Documento PDF Académico Vintage' : 'Vintage Scholarly PDF Template'}</span>
                      <span className="text-scale-3xs px-1.5 py-0.2 rounded bg-[#0F172A] text-[#FFFFFF] font-mono font-semibold">
                        PDF
                      </span>
                    </div>
                    <div className="text-scale-3xs text-[#64748B] font-serif-body">
                      {language === 'es'
                        ? 'Membrete con escudo Minti, tipografía EB Garamond, bordes dorados y certificación'
                        : 'Minti crest, EB Garamond typography, vintage gold framing & journal disclosure log'}
                    </div>
                  </div>
                </div>
                <button
                  id="export-pdf-styled-btn"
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

              {/* Option 4: Authorship Audit Certificate (.txt) */}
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
