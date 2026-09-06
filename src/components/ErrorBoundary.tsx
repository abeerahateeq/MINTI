import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RotateCcw, RefreshCw, FileText, Check, Copy, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
  copied: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      showDetails: false,
      copied: false,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ error, errorInfo });
  }

  private handleRetry = () => {
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    });
  };

  private handleHardReload = () => {
    window.location.reload();
  };

  private handleCopyDraftBackup = () => {
    try {
      const savedDrafts = localStorage.getItem('tc_drafts');
      if (savedDrafts) {
        const parsed = JSON.parse(savedDrafts);
        const text = parsed.map((d: any) => `=== ${d.title} ===\n${d.content}\n\n`).join('\n');
        navigator.clipboard.writeText(text);
        this.setState({ copied: true });
        setTimeout(() => this.setState({ copied: false }), 3000);
      }
    } catch {
      // Backup copy handled silently
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          id="error-boundary-fallback"
          className="min-h-[400px] w-full flex items-center justify-center p-6 bg-[#FAF8F5]"
        >
          <div className="max-w-xl w-full bg-[#FFFFFF] border border-[#CBD5E1] rounded-2xl p-6 sm:p-8 shadow-vintage-md text-scale-sm font-serif-body space-y-5">
            {/* Header Icon + Title */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#5B1324]/10 text-[#5B1324] flex items-center justify-center flex-shrink-0 border border-[#5B1324]/20">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-display font-bold text-[#0F172A] text-scale-lg tracking-tight">
                  {this.props.fallbackTitle || 'Socratic Workspace Recovery'}
                </h3>
                <p className="text-scale-xs text-[#64748B]">
                  An unexpected UI exception occurred, but your intellectual work and draft text remain safely cached.
                </p>
              </div>
            </div>

            {/* Reassurance Banner */}
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-scale-xs text-[#334155] space-y-1.5">
              <div className="font-semibold text-[#0F172A] font-serif-display flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#1B382B]" />
                <span>Zero Data Loss Guarantee</span>
              </div>
              <p className="text-scale-2xs text-[#475569]">
                All draft edits, XP metrics, and dialectic checkpoints are automatically synchronized to local storage.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                id="error-boundary-retry-btn"
                onClick={this.handleRetry}
                className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-scale-xs font-semibold flex items-center gap-1.5 transition-transform active:scale-95 shadow-vintage-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Action</span>
              </button>

              <button
                onClick={this.handleHardReload}
                className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-scale-xs font-medium flex items-center gap-1.5 transition-colors shadow-vintage-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Reload App</span>
              </button>

              <button
                onClick={this.handleCopyDraftBackup}
                className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#1B382B] border border-[#1B382B]/30 text-scale-xs font-medium flex items-center gap-1.5 transition-colors shadow-vintage-xs cursor-pointer"
                title="Copy all local draft text to clipboard as safety backup"
              >
                {this.state.copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1B382B]" />
                    <span>Backup Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#1B382B]" />
                    <span>Copy Draft Backup</span>
                  </>
                )}
              </button>
            </div>

            {/* Collapsible Error Details for Developers/Admins */}
            <div className="pt-2 border-t border-[#E2E8F0]">
              <button
                onClick={() => this.setState({ showDetails: !this.state.showDetails })}
                className="text-scale-3xs font-mono text-[#64748B] hover:text-[#0F172A] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>{this.state.showDetails ? 'Hide Diagnostics' : 'Show Diagnostics'}</span>
                {this.state.showDetails ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>

              {this.state.showDetails && (
                <div className="mt-2.5 p-3 rounded-lg bg-[#0F172A] text-[#F8FAFC] font-mono text-scale-3xs space-y-1 overflow-x-auto max-h-48">
                  <div className="text-[#F87171] font-bold">
                    {this.state.error?.name}: {this.state.error?.message}
                  </div>
                  {this.state.error?.stack && (
                    <pre className="text-[#94A3B8] whitespace-pre-wrap leading-relaxed">
                      {this.state.error.stack}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
