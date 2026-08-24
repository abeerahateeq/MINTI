import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { LanguageMode } from '../types';
import { translations } from '../lib/translations';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (title: string, content: string, asNewDraft: boolean) => void;
  language?: LanguageMode;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  language = 'en',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState('');
  const [documentTitle, setDocumentTitle] = useState('');
  const [extractedContent, setExtractedContent] = useState('');
  const [importMode, setImportMode] = useState<'new' | 'current'>('new');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  if (!isOpen) return null;

  const handleFile = async (file: File) => {
    setErrorMsg('');
    setIsProcessing(true);
    setFileName(file.name);

    const titleFromName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    setDocumentTitle(titleFromName);

    try {
      if (
        file.type === 'text/plain' ||
        file.type === 'text/markdown' ||
        file.name.endsWith('.txt') ||
        file.name.endsWith('.md') ||
        file.name.endsWith('.markdown') ||
        file.name.endsWith('.json') ||
        file.name.endsWith('.csv')
      ) {
        const text = await file.text();
        setExtractedContent(text);
      } else {
        const text = await file.text();
        if (text && text.trim().length > 0) {
          setExtractedContent(text);
        } else {
          setErrorMsg(language === 'es' ? 'Archivo binario detectado. Por favor pega texto o sube archivos .txt/.md.' : 'Binary file detected. Please paste text or upload plain text / markdown files.');
        }
      }
    } catch (err: any) {
      console.error('File read error:', err);
      setErrorMsg(language === 'es' ? 'No se pudo leer el archivo. Por favor pega tu texto abajo.' : 'Could not read file. Please paste your text below instead.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleConfirmImport = () => {
    if (!extractedContent.trim()) {
      setErrorMsg(language === 'es' ? 'Por favor sube un documento o pega texto primero.' : 'Please upload a document or paste text first.');
      return;
    }
    const finalTitle = documentTitle.trim() || (language === 'es' ? 'Manuscrito Importado' : 'Imported Manuscript');
    onImport(finalTitle, extractedContent.trim(), importMode === 'new');
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        id="import-modal-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/70 backdrop-blur-xs"
        onClick={onClose}
      >
        <motion.div
          id="import-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-lg bg-[#FFFFFF] rounded-2xl border border-[#E2E8F0] shadow-vintage-lg overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs">
                <UploadCloud className="w-4 h-4 text-[#FFFFFF]" />
              </div>
              <div>
                <h3 className="text-scale-base font-serif-display font-bold text-[#0F172A]">
                  {language === 'es' ? 'Importar Manuscrito' : 'Import Manuscript'}
                </h3>
                <p className="text-scale-2xs text-[#64748B] font-serif-body">
                  {language === 'es' ? 'Sube .txt, .md o pega borradores para analizar el flujo dialéctico' : 'Upload .txt, .md, or paste essay drafts to analyze dialectic flow'}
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
          <div className="p-5 space-y-4 text-scale-xs text-[#0F172A]">
            {/* Drag Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 rounded-xl border-2 border-dashed text-center transition-colors cursor-pointer ${
                dragActive
                  ? 'border-[#0F172A] bg-[#F1F5F9]'
                  : fileName
                  ? 'border-[#0F172A] bg-[#F8FAFC]'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-[#F8FAFC]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.markdown,.json,.docx,.pdf,.csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFile(e.target.files[0]);
                  }
                }}
              />

              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-xs flex items-center justify-center mx-auto mb-2 text-[#475569]">
                {fileName ? (
                  <CheckCircle2 className="w-5 h-5 text-[#0F172A]" />
                ) : (
                  <UploadCloud className="w-5 h-5 text-[#64748B]" />
                )}
              </div>

              {fileName ? (
                <div>
                  <p className="font-serif-display font-semibold text-[#0F172A] text-scale-sm">{fileName}</p>
                  <p className="text-scale-3xs text-[#64748B] mt-0.5 font-mono">
                    {language === 'es' ? 'Haz clic o arrastra otro archivo para reemplazar' : 'Click or drag another file to replace'}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-serif-display font-semibold text-[#0F172A] text-scale-sm">
                    {language === 'es' ? 'Haz clic o suelta el manuscrito aquí' : 'Click to browse or drop manuscript here'}
                  </p>
                  <p className="text-scale-3xs text-[#64748B] mt-0.5 font-mono">
                    {language === 'es' ? 'Formatos compatibles: .txt, .md, .docx, .json' : 'Supports .txt, .md, .docx, .json'}
                  </p>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-[#5B1324]/10 border border-[#5B1324]/30 text-[#5B1324] text-scale-2xs flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Document Title Input */}
            <div className="space-y-1">
              <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                {language === 'es' ? 'Título del Manuscrito' : 'Manuscript Title'}
              </label>
              <input
                type="text"
                value={documentTitle}
                onChange={(e) => setDocumentTitle(e.target.value)}
                placeholder={language === 'es' ? 'Título de la Tesis...' : 'Dialectic Thesis Title...'}
                className="w-full px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-scale-xs focus:outline-none focus:ring-1 focus:ring-[#0F172A] text-[#0F172A] font-serif-display bg-[#F8FAFC]"
              />
            </div>

            {/* Extracted Textarea */}
            <div className="space-y-1">
              <label className="block text-scale-3xs font-mono font-semibold text-[#475569] uppercase tracking-wider">
                {language === 'es' ? 'Texto del Manuscrito' : 'Manuscript Text'}
              </label>
              <textarea
                value={extractedContent}
                onChange={(e) => setExtractedContent(e.target.value)}
                placeholder={language === 'es' ? 'O pega el texto del ensayo directamente aquí...' : 'Or paste essay text directly here...'}
                className="w-full p-2.5 rounded-lg border border-[#CBD5E1] text-scale-xs focus:outline-none focus:ring-1 focus:ring-[#0F172A] h-28 resize-none text-[#0F172A] font-serif-body bg-[#F8FAFC]"
              />
            </div>

            {/* Import Mode: New Draft vs Replace Current */}
            <div className="flex items-center gap-4 text-scale-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-[#0F172A]">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'new'}
                  onChange={() => setImportMode('new')}
                  className="accent-[#0F172A]"
                />
                <span className="font-serif-display font-medium">
                  {language === 'es' ? 'Crear como nuevo manuscrito' : 'Create as New Manuscript'}
                </span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[#0F172A]">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'current'}
                  onChange={() => setImportMode('current')}
                  className="accent-[#0F172A]"
                />
                <span className="font-serif-display font-medium">
                  {language === 'es' ? 'Reemplazar manuscrito actual' : 'Replace Current Manuscript'}
                </span>
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-scale-xs">
            <button
              onClick={onClose}
              className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmImport}
              disabled={!extractedContent.trim() || isProcessing}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold shadow-vintage-xs disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>{language === 'es' ? 'Importar al Espacio de Trabajo' : 'Import to Workspace'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FFFFFF]" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

