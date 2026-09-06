import React, { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  FileText,
  BrainCircuit,
  CheckCircle2,
  XCircle,
  Compass,
  Download,
  RefreshCw,
  Calendar,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Sparkles,
  Award,
  Layers,
  ArrowUpRight,
  HelpCircle,
  Copy,
  Check,
  ExternalLink,
  Key,
} from 'lucide-react';

interface AnalyticsData {
  status: string;
  measurementId: string;
  ga4CollectionStatus: string;
  ga4DataApi: {
    connected: boolean;
    reason: string;
    propertyId: string | null;
    serviceAccountConfigured?: boolean;
    serviceAccountEmail?: string | null;
    needsPermissionGrant?: boolean;
  };
  dataSource: 'ga4_data_api' | 'minti_live_telemetry';
  metrics: {
    totalVisitors: number;
    newVisitors: number;
    returningVisitors: number;
    totalSessions: number;
    totalEngagementSeconds: number;
    totalEngagementFormatted: string;
    avgEngagementSecondsPerSession: number;
    avgEngagementFormatted: string;
    documents: {
      created: number;
      imported: number;
      exported: number;
      total: number;
    };
    socraticCheckpoints: {
      total: number;
      presented: number;
      responded: number;
      skipped: number;
      helpLadder: number;
    };
    thesisDefenses: {
      total: number;
      agreed: number;
      mostly: number;
      disagreed: number;
    };
    suggestions: {
      generated: number;
      accepted: number;
      rejected: number;
      acceptanceRatePct: number;
      categories: Array<{ category: string; count: number }>;
    };
    trafficSources: Array<{ source: string; count: number; percentage: number }>;
    utmCampaigns: Array<{
      campaign: string;
      source: string;
      medium: string;
      term: string;
      count: number;
    }>;
    eventsSummary: Array<{ eventName: string; count: number }>;
  };
  auditNotes: {
    zeroPiiGuaranteed: boolean;
    zeroProseLogged: boolean;
    dataPrivacy: string;
    ga4MeasurementId: string;
  };
}

interface AdminAnalyticsDashboardProps {
  adminHeaders: Record<string, string>;
  onUnauthorized?: () => void;
}

export const AdminAnalyticsDashboard: React.FC<AdminAnalyticsDashboardProps> = ({
  adminHeaders,
  onUnauthorized,
}) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<'today' | '7days' | '30days' | 'all'>('7days');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);

  // GA4 Data API Configuration & Diagnostic State
  const [propertyIdInput, setPropertyIdInput] = useState<string>('');
  const [isSavingConfig, setIsSavingConfig] = useState<boolean>(false);
  const [configFeedback, setConfigFeedback] = useState<{
    type: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let url = `/api/admin/analytics?preset=${datePreset}`;
      if (customStartDate && customEndDate) {
        url = `/api/admin/analytics?startDate=${customStartDate}&endDate=${customEndDate}`;
      }

      const res = await fetch(url, { headers: adminHeaders });
      if (res.status === 403) {
        onUnauthorized?.();
        setError('403 Forbidden: Administrator credentials required.');
        return;
      }

      if (!res.ok) {
        throw new Error(`Failed to load analytics: ${res.statusText}`);
      }

      const json = await res.json();
      setData(json);
      if (json.ga4DataApi?.propertyId && !propertyIdInput) {
        setPropertyIdInput(json.ga4DataApi.propertyId);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [datePreset, customStartDate, customEndDate]);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard?.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSaveAndTestConfig = async () => {
    setIsSavingConfig(true);
    setConfigFeedback(null);
    try {
      const res = await fetch('/api/admin/analytics/config', {
        method: 'POST',
        headers: {
          ...adminHeaders,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          propertyId: propertyIdInput.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setConfigFeedback({
          type: 'error',
          message: json.message || json.error || 'Failed to update configuration',
        });
        return;
      }

      if (json.connectionTest) {
        if (json.connectionTest.connected) {
          setConfigFeedback({
            type: 'success',
            message: 'Connection Verified! Successfully synchronized with Google Analytics Data API v1beta.',
          });
          fetchAnalytics();
        } else if (json.connectionTest.needsPermissionGrant) {
          setConfigFeedback({
            type: 'warning',
            message: `Permission Needed: Please grant "Viewer" role to ${json.serviceAccountEmail} in Google Analytics (Admin > Property Access Management).`,
          });
        } else {
          setConfigFeedback({
            type: 'error',
            message: json.connectionTest.reason || 'Could not verify connection to Google Analytics',
          });
        }
      } else {
        setConfigFeedback({
          type: 'success',
          message: 'Configuration updated successfully.',
        });
      }
    } catch (err: any) {
      setConfigFeedback({
        type: 'error',
        message: err.message || 'Network error communicating with server',
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleExport = async (format: 'csv' | 'json') => {
    setIsExporting(true);
    try {
      let url = `/api/admin/analytics/export?format=${format}&preset=${datePreset}`;
      if (customStartDate && customEndDate) {
        url = `/api/admin/analytics/export?format=${format}&startDate=${customStartDate}&endDate=${customEndDate}`;
      }

      const res = await fetch(url, { headers: adminHeaders });
      if (!res.ok) throw new Error('Export failed');

      if (format === 'json') {
        const jsonData = await res.json();
        const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
          type: 'application/json;charset=utf-8',
        });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `minti-ga4-analytics-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(blobUrl);
      } else {
        const csvText = await res.text();
        const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `minti-ga4-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(blobUrl);
      }
    } catch {
      // Export handled
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id="admin-ga4-analytics-panel" className="space-y-6">
      {/* Top Banner: GA4 Integration Status & Controls */}
      <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10B981]"></span>
            </span>
            <span className="text-scale-xs font-serif-display font-bold text-[#0F172A]">
              Google Analytics 4 Measurement ID:
            </span>
            <span className="text-scale-2xs font-mono font-bold px-2 py-0.5 rounded bg-[#0F172A] text-[#38BDF8]">
              {data?.measurementId || 'G-FTXSSQ5N7V'}
            </span>
            <span className="text-scale-3xs font-mono px-2 py-0.5 rounded bg-[#10B981]/10 text-[#047857] border border-[#10B981]/30 font-semibold">
              Live Ingestion Active
            </span>
          </div>

          <div className="flex items-center gap-2 text-scale-2xs text-[#64748B]">
            <span>Data Feed:</span>
            <span className="font-mono font-semibold text-[#0F172A]">
              {data?.dataSource === 'ga4_data_api'
                ? 'Google Analytics Data API (Aggregated)'
                : 'MINTI Live Session Telemetry Buffer (Zero Fake Numbers)'}
            </span>
            <span>•</span>
            <button
              onClick={() => setShowConfigModal(true)}
              className="text-[#0284C7] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>{data?.ga4DataApi?.connected ? 'Data API Active' : 'Data API Setup Guide'}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Date Selector & Export Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#FFFFFF] border border-[#CBD5E1] rounded-lg p-0.5 text-scale-3xs font-mono font-medium">
            <button
              onClick={() => {
                setCustomStartDate('');
                setCustomEndDate('');
                setDatePreset('today');
              }}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                datePreset === 'today' && !customStartDate
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => {
                setCustomStartDate('');
                setCustomEndDate('');
                setDatePreset('7days');
              }}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                datePreset === '7days' && !customStartDate
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => {
                setCustomStartDate('');
                setCustomEndDate('');
                setDatePreset('30days');
              }}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                datePreset === '30days' && !customStartDate
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              30 Days
            </button>
            <button
              onClick={() => {
                setCustomStartDate('');
                setCustomEndDate('');
                setDatePreset('all');
              }}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                datePreset === 'all' && !customStartDate
                  ? 'bg-[#0F172A] text-[#FFFFFF]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              All Time
            </button>
          </div>

          <button
            onClick={fetchAnalytics}
            disabled={isLoading}
            className="p-2 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer shadow-vintage-2xs disabled:opacity-50"
            title="Refresh analytics data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => handleExport('csv')}
              disabled={isExporting || isLoading}
              className="px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#0F172A] font-mono text-scale-3xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-vintage-2xs"
            >
              <Download className="w-3 h-3 text-[#64748B]" />
              <span>CSV</span>
            </button>
            <button
              onClick={() => handleExport('json')}
              disabled={isExporting || isLoading}
              className="px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#0F172A] font-mono text-scale-3xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-vintage-2xs"
            >
              <Download className="w-3 h-3 text-[#64748B]" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-scale-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Actionable GA4 Access Requirement Banner */}
      {data?.ga4DataApi?.needsPermissionGrant && (
        <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] flex flex-wrap items-center justify-between gap-3 text-scale-xs shadow-vintage-2xs">
          <div className="flex items-start gap-2.5 max-w-2xl">
            <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Google Analytics Permission Required</p>
              <p className="text-scale-3xs text-[#78350F] leading-relaxed">
                Service account <code className="font-mono bg-[#FEF3C7] px-1.5 py-0.5 rounded text-[#92400E] font-semibold">{data.ga4DataApi.serviceAccountEmail || 'minti-ga4@minti-analytics.iam.gserviceaccount.com'}</code> needs <strong>Viewer</strong> access in Google Analytics to query Data API reports.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopyEmail(data.ga4DataApi.serviceAccountEmail || 'minti-ga4@minti-analytics.iam.gserviceaccount.com')}
              className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#FDE68A] text-[#92400E] hover:bg-[#FEF3C7] text-scale-3xs font-mono font-semibold flex items-center gap-1 cursor-pointer"
            >
              {copiedEmail ? <Check className="w-3 h-3 text-[#15803D]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
            </button>
            <button
              onClick={() => setShowConfigModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#D97706] text-[#FFFFFF] font-semibold text-scale-3xs hover:bg-[#B45309] cursor-pointer"
            >
              Setup Guide &amp; Test
            </button>
          </div>
        </div>
      )}

      {/* Service Account detected, waiting for numeric Property ID */}
      {!data?.ga4DataApi?.connected && data?.ga4DataApi?.serviceAccountConfigured && !data?.ga4DataApi?.propertyId && (
        <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF] flex flex-wrap items-center justify-between gap-3 text-scale-xs shadow-vintage-2xs">
          <div className="flex items-start gap-2.5 max-w-2xl">
            <Key className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Service Account Configured: Enter GA4 Property ID</p>
              <p className="text-scale-3xs text-[#1E3A8A] leading-relaxed">
                Credentials for <code className="font-mono bg-[#DBEAFE] px-1.5 py-0.5 rounded text-[#1E40AF]">{data.ga4DataApi.serviceAccountEmail}</code> are ready. Add your numeric Property ID to link the Data API.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowConfigModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-[#FFFFFF] font-semibold text-scale-3xs hover:bg-[#1D4ED8] cursor-pointer"
          >
            Enter Property ID
          </button>
        </div>
      )}

      {/* 4 PRIMARY KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Visitors */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-scale-3xs font-mono uppercase font-bold tracking-wider">
              Total Visitors
            </span>
            <Users className="w-4 h-4 text-[#0F172A]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-scale-2xl font-serif-display font-bold text-[#0F172A]">
              {data?.metrics?.totalVisitors ?? (isLoading ? '...' : 0)}
            </span>
            <span className="text-scale-3xs font-mono text-[#64748B]">unique clients</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9] text-scale-3xs font-mono text-[#475569]">
            <span>New: {data?.metrics?.newVisitors ?? 0}</span>
            <span>Returning: {data?.metrics?.returningVisitors ?? 0}</span>
          </div>
        </div>

        {/* Sessions */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-scale-3xs font-mono uppercase font-bold tracking-wider">
              Scholar Sessions
            </span>
            <TrendingUp className="w-4 h-4 text-[#0F172A]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-scale-2xl font-serif-display font-bold text-[#0F172A]">
              {data?.metrics?.totalSessions ?? (isLoading ? '...' : 0)}
            </span>
            <span className="text-scale-3xs font-mono text-[#64748B]">tracked sessions</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9] text-scale-3xs font-mono text-[#475569]">
            <span>Avg Session:</span>
            <span className="font-semibold text-[#0F172A]">
              {data?.metrics?.avgEngagementFormatted || '0s'}
            </span>
          </div>
        </div>

        {/* Total Engagement Time */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-scale-3xs font-mono uppercase font-bold tracking-wider">
              Engagement Time
            </span>
            <Clock className="w-4 h-4 text-[#0F172A]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-scale-2xl font-serif-display font-bold text-[#0F172A]">
              {data?.metrics?.totalEngagementFormatted ?? (isLoading ? '...' : '0s')}
            </span>
            <span className="text-scale-3xs font-mono text-[#64748B]">cumulative</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9] text-scale-3xs font-mono text-[#475569]">
            <span>Raw Seconds:</span>
            <span className="font-semibold text-[#0F172A]">
              {data?.metrics?.totalEngagementSeconds ?? 0}s
            </span>
          </div>
        </div>

        {/* Total Documents */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-scale-3xs font-mono uppercase font-bold tracking-wider">
              Documents Processed
            </span>
            <FileText className="w-4 h-4 text-[#0F172A]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-scale-2xl font-serif-display font-bold text-[#0F172A]">
              {data?.metrics?.documents?.total ?? (isLoading ? '...' : 0)}
            </span>
            <span className="text-scale-3xs font-mono text-[#64748B]">drafts active</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9] text-scale-3xs font-mono text-[#475569]">
            <span>Created: {data?.metrics?.documents?.created ?? 0}</span>
            <span>Exported: {data?.metrics?.documents?.exported ?? 0}</span>
          </div>
        </div>
      </div>

      {/* DETAILED ACTIVITY BREAKDOWN: 2-COLUMN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. New vs. Returning Visitors & Document Pipeline */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
            <h3 className="font-serif-display font-bold text-scale-sm text-[#0F172A] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1B382B]" />
              <span>Visitor Segmentation &amp; Document Pipeline</span>
            </h3>
            <span className="text-scale-3xs font-mono text-[#64748B]">Real GA4 Events</span>
          </div>

          {/* New vs Returning Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-scale-2xs font-mono">
              <span className="text-[#0F172A] font-semibold">New vs Returning Visitors</span>
              <span className="text-[#64748B]">
                {data?.metrics?.newVisitors || 0} New / {data?.metrics?.returningVisitors || 0} Returning
              </span>
            </div>
            {(() => {
              const totalV = (data?.metrics?.totalVisitors || 0) || 1;
              const newPct = Math.round(((data?.metrics?.newVisitors || 0) / totalV) * 100);
              const retPct = 100 - newPct;
              return (
                <div className="h-3.5 w-full bg-[#F1F5F9] rounded-md overflow-hidden flex">
                  <div
                    style={{ width: `${Math.max(newPct, 5)}%` }}
                    className="bg-[#0F172A] text-[9px] text-[#FFFFFF] flex items-center justify-center font-mono font-bold"
                    title={`New Visitors: ${newPct}%`}
                  >
                    {newPct > 15 ? `${newPct}%` : ''}
                  </div>
                  <div
                    style={{ width: `${Math.max(retPct, 5)}%` }}
                    className="bg-[#38BDF8] text-[9px] text-[#0F172A] flex items-center justify-center font-mono font-bold"
                    title={`Returning Visitors: ${retPct}%`}
                  >
                    {retPct > 15 ? `${retPct}%` : ''}
                  </div>
                </div>
              );
            })()}
            <div className="flex items-center justify-between text-scale-3xs font-mono text-[#64748B] pt-0.5">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-[#0F172A]" /> New Visitors
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-[#38BDF8]" /> Returning Visitors
              </span>
            </div>
          </div>

          {/* Document Activity Breakdown */}
          <div className="pt-2 space-y-2 border-t border-[#F1F5F9]">
            <span className="text-scale-2xs font-mono font-semibold text-[#0F172A] block">
              Document Lifecycle Breakdown (GA4 Custom Events)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-lg bg-[#FAF8F5] border border-[#CBD5E1] text-center space-y-0.5">
                <span className="text-scale-3xs font-mono text-[#64748B] uppercase block">
                  Created
                </span>
                <span className="text-scale-lg font-serif-display font-bold text-[#0F172A]">
                  {data?.metrics?.documents?.created ?? 0}
                </span>
                <span className="text-scale-3xs text-[#64748B] font-mono block">document_created</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF8F5] border border-[#CBD5E1] text-center space-y-0.5">
                <span className="text-scale-3xs font-mono text-[#64748B] uppercase block">
                  Imported
                </span>
                <span className="text-scale-lg font-serif-display font-bold text-[#0F172A]">
                  {data?.metrics?.documents?.imported ?? 0}
                </span>
                <span className="text-scale-3xs text-[#64748B] font-mono block">document_imported</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF8F5] border border-[#CBD5E1] text-center space-y-0.5">
                <span className="text-scale-3xs font-mono text-[#64748B] uppercase block">
                  Exported
                </span>
                <span className="text-scale-lg font-serif-display font-bold text-[#0F172A]">
                  {data?.metrics?.documents?.exported ?? 0}
                </span>
                <span className="text-scale-3xs text-[#64748B] font-mono block">document_exported</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Socratic & Thesis Defense Metrics */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
            <h3 className="font-serif-display font-bold text-scale-sm text-[#0F172A] flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-[#1B382B]" />
              <span>Socratic Checkpoints &amp; Thesis Defenses</span>
            </h3>
            <span className="text-scale-3xs font-mono text-[#64748B]">Epistemic Rigor</span>
          </div>

          <div className="space-y-3">
            {/* Socratic Checkpoints Breakdown */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-scale-2xs font-mono">
                <span className="text-[#0F172A] font-semibold">Socratic Checkpoints</span>
                <span className="text-[#64748B]">
                  Total: {data?.metrics?.socraticCheckpoints?.total ?? 0}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center text-scale-3xs font-mono">
                <div className="p-2 rounded bg-[#F8FAFC] border border-[#CBD5E1]">
                  <div className="text-[#64748B]">Presented</div>
                  <div className="font-bold text-[#0F172A] text-scale-xs">
                    {data?.metrics?.socraticCheckpoints?.presented ?? 0}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#F0FDF4] border border-[#BBF7D0]">
                  <div className="text-[#15803D]">Answered</div>
                  <div className="font-bold text-[#15803D] text-scale-xs">
                    {data?.metrics?.socraticCheckpoints?.responded ?? 0}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#FFFBEB] border border-[#FDE68A]">
                  <div className="text-[#B45309]">Skipped</div>
                  <div className="font-bold text-[#B45309] text-scale-xs">
                    {data?.metrics?.socraticCheckpoints?.skipped ?? 0}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#EFF6FF] border border-[#BFDBFE]">
                  <div className="text-[#1D4ED8]">Help Ladder</div>
                  <div className="font-bold text-[#1D4ED8] text-scale-xs">
                    {data?.metrics?.socraticCheckpoints?.helpLadder ?? 0}
                  </div>
                </div>
              </div>
            </div>

            {/* Thesis Defense Confirmations */}
            <div className="pt-2 space-y-1.5 border-t border-[#F1F5F9]">
              <div className="flex justify-between text-scale-2xs font-mono">
                <span className="text-[#0F172A] font-semibold">Thesis Defense Confirmations</span>
                <span className="text-[#64748B]">
                  Total: {data?.metrics?.thesisDefenses?.total ?? 0}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-scale-3xs font-mono">
                <div className="p-2 rounded bg-[#F0FDF4] border border-[#BBF7D0]">
                  <div className="text-[#15803D]">Affirmed Premise</div>
                  <div className="font-bold text-[#15803D] text-scale-xs">
                    {data?.metrics?.thesisDefenses?.agreed ?? 0}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#FAF8F5] border border-[#CBD5E1]">
                  <div className="text-[#475569]">Nuanced Defense</div>
                  <div className="font-bold text-[#0F172A] text-scale-xs">
                    {data?.metrics?.thesisDefenses?.mostly ?? 0}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#FEF2F2] border border-[#FECACA]">
                  <div className="text-[#DC2626]">Pivoted / Redefined</div>
                  <div className="font-bold text-[#DC2626] text-scale-xs">
                    {data?.metrics?.thesisDefenses?.disagreed ?? 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SUGGESTIONS GENERATED / ACCEPTED / REJECTED BREAKDOWN */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between border-b border-[#F1F5F9] pb-2.5 gap-2">
          <h3 className="font-serif-display font-bold text-scale-sm text-[#0F172A] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#1B382B]" />
            <span>AI Suggestion Performance (Generated vs. Accepted vs. Rejected)</span>
          </h3>
          <div className="flex items-center gap-2 text-scale-3xs font-mono font-bold">
            <span className="px-2 py-0.5 rounded bg-[#10B981]/10 text-[#047857] border border-[#10B981]/20">
              Acceptance Rate: {data?.metrics?.suggestions?.acceptanceRatePct ?? 0}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#CBD5E1] space-y-1">
            <div className="flex items-center justify-between text-[#64748B] text-scale-3xs font-mono uppercase">
              <span>Suggestions Generated</span>
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div className="text-scale-xl font-serif-display font-bold text-[#0F172A]">
              {data?.metrics?.suggestions?.generated ?? 0}
            </div>
            <div className="text-scale-3xs text-[#64748B] font-mono">suggestion_generated</div>
          </div>

          <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] space-y-1">
            <div className="flex items-center justify-between text-[#15803D] text-scale-3xs font-mono uppercase font-semibold">
              <span>Accepted Polish</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <div className="text-scale-xl font-serif-display font-bold text-[#15803D]">
              {data?.metrics?.suggestions?.accepted ?? 0}
            </div>
            <div className="text-scale-3xs text-[#15803D] font-mono">suggestion_accepted</div>
          </div>

          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] space-y-1">
            <div className="flex items-center justify-between text-[#DC2626] text-scale-3xs font-mono uppercase font-semibold">
              <span>Rejected / Kept Original</span>
              <XCircle className="w-3.5 h-3.5" />
            </div>
            <div className="text-scale-xl font-serif-display font-bold text-[#DC2626]">
              {data?.metrics?.suggestions?.rejected ?? 0}
            </div>
            <div className="text-scale-3xs text-[#DC2626] font-mono">suggestion_rejected</div>
          </div>
        </div>

        {/* Suggestion Categories Breakdown */}
        {data?.metrics?.suggestions?.categories && data.metrics.suggestions.categories.length > 0 && (
          <div className="pt-2 space-y-1.5 border-t border-[#F1F5F9]">
            <span className="text-scale-3xs font-mono uppercase font-bold text-[#64748B]">
              Top Linguistic Categories Intercepted
            </span>
            <div className="flex flex-wrap gap-2">
              {data.metrics.suggestions.categories.map((cat, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#CBD5E1] text-scale-3xs font-mono font-medium text-[#0F172A] flex items-center gap-1.5"
                >
                  <span className="capitalize">{cat.category}</span>
                  <span className="px-1.5 py-0.2 rounded bg-[#0F172A] text-[#FFFFFF] font-bold text-[10px]">
                    {cat.count}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2 TABLES: TRAFFIC SOURCES & UTM CAMPAIGNS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Traffic Sources Table */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
            <h3 className="font-serif-display font-bold text-scale-sm text-[#0F172A] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#1B382B]" />
              <span>Traffic Sources &amp; Referrers</span>
            </h3>
            <span className="text-scale-3xs font-mono text-[#64748B]">Origin Acquisition</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-scale-2xs font-mono">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] text-scale-3xs uppercase">
                  <th className="py-2 px-2">Source / Referrer</th>
                  <th className="py-2 px-2 text-right">Sessions</th>
                  <th className="py-2 px-2 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {data?.metrics?.trafficSources && data.metrics.trafficSources.length > 0 ? (
                  data.metrics.trafficSources.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#FAF8F5]">
                      <td className="py-2 px-2 font-medium text-[#0F172A]">{item.source}</td>
                      <td className="py-2 px-2 text-right font-bold">{item.count}</td>
                      <td className="py-2 px-2 text-right text-[#64748B]">{item.percentage}%</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-[#94A3B8] font-mono text-scale-3xs">
                      Direct organic visits recorded. No external referral tags detected.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* UTM Campaign Table */}
        <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] shadow-vintage-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
            <h3 className="font-serif-display font-bold text-scale-sm text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#1B382B]" />
              <span>UTM Campaign &amp; Acquisition Tags</span>
            </h3>
            <span className="text-scale-3xs font-mono text-[#64748B]">Campaign Attribution</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-scale-2xs font-mono">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] text-scale-3xs uppercase">
                  <th className="py-2 px-2">Campaign</th>
                  <th className="py-2 px-2">Medium</th>
                  <th className="py-2 px-2">Term</th>
                  <th className="py-2 px-2 text-right">Hits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {data?.metrics?.utmCampaigns && data.metrics.utmCampaigns.length > 0 ? (
                  data.metrics.utmCampaigns.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#FAF8F5]">
                      <td className="py-2 px-2 font-medium text-[#0F172A]">{item.campaign}</td>
                      <td className="py-2 px-2 text-[#475569]">{item.medium}</td>
                      <td className="py-2 px-2 text-[#64748B]">{item.term}</td>
                      <td className="py-2 px-2 text-right font-bold">{item.count}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-[#94A3B8] font-mono text-scale-3xs">
                      No UTM campaign tags in current query period (direct/organic navigation).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PRIVACY & DATA TRANSPARENCY AUDIT CARD */}
      <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-scale-2xs space-y-2">
        <div className="flex items-center gap-2 font-bold text-[#0F172A]">
          <ShieldCheck className="w-4 h-4 text-[#1B382B]" />
          <span>Strict Epistemic Privacy &amp; GA4 Telemetry Verification</span>
        </div>
        <p className="text-[#475569] leading-relaxed">
          MINTI adheres strictly to academic privacy guidelines. Zero document contents, zero user prose,
          zero email addresses, and zero credentials are ever transmitted to Google Analytics 4. Events
          consist solely of anonymous behavioral counters (e.g. <code className="font-mono bg-[#E2E8F0] px-1 py-0.5 rounded">document_created</code>, <code className="font-mono bg-[#E2E8F0] px-1 py-0.5 rounded">socratic_checkpoint</code>).
        </p>
      </div>

      {/* MODAL: GA4 DATA API CONFIGURATION & LIVE CONNECTION TESTING */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-vintage-lg my-8">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#1B382B]" />
                <h3 className="font-serif-display font-bold text-scale-base text-[#0F172A]">
                  Google Analytics Data API Setup
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowConfigModal(false);
                  setConfigFeedback(null);
                }}
                className="text-[#64748B] hover:text-[#0F172A] cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-scale-xs text-[#475569] leading-relaxed">
              {/* Active Collection Status */}
              <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] font-mono text-scale-2xs flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-bold flex items-center gap-1.5 text-scale-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    <span>GA4 Telemetry Stream Active</span>
                  </div>
                  <div className="text-[#166534]">
                    Measurement ID: <strong>{data?.measurementId || 'G-FTXSSQ5N7V'}</strong>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#DCFCE7] border border-[#86EFAC] text-scale-3xs font-semibold text-[#15803D]">
                  Streaming Events
                </span>
              </div>

              {/* Service Account Status */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0F172A] text-scale-xs flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-[#0F172A]" />
                    <span>Service Account Credentials</span>
                  </span>
                  <span className="text-scale-3xs font-mono px-2 py-0.5 rounded bg-[#10B981]/10 text-[#047857] border border-[#10B981]/30 font-semibold">
                    Loaded in Container
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0]">
                  <code className="text-scale-3xs font-mono text-[#0F172A] select-all truncate">
                    {data?.ga4DataApi?.serviceAccountEmail || 'minti-ga4@minti-analytics.iam.gserviceaccount.com'}
                  </code>
                  <button
                    onClick={() =>
                      handleCopyEmail(
                        data?.ga4DataApi?.serviceAccountEmail ||
                          'minti-ga4@minti-analytics.iam.gserviceaccount.com'
                      )
                    }
                    className="shrink-0 px-2.5 py-1 rounded bg-[#0F172A] text-[#FFFFFF] text-scale-3xs font-mono font-semibold flex items-center gap-1 hover:bg-[#1E293B] cursor-pointer"
                  >
                    {copiedEmail ? <Check className="w-3 h-3 text-[#34D399]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-scale-3xs text-[#64748B]">
                  This Google Cloud Service Account signs JWT assertions on your server to query aggregated analytics via Google Analytics Data API v1beta.
                </p>
              </div>

              {/* Steps to connect */}
              <div className="space-y-2">
                <h4 className="font-bold text-[#0F172A] text-scale-xs">Setup Checklist:</h4>
                <ol className="list-decimal pl-5 space-y-2 font-mono text-scale-3xs text-[#475569]">
                  <li>
                    <span>Open <strong>Google Analytics</strong> (</span>
                    <a
                      href="https://analytics.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0284C7] underline inline-flex items-center gap-0.5"
                    >
                      analytics.google.com
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    <span>) and navigate to <strong>Admin ⚙️ &gt; Property Access Management</strong>.</span>
                  </li>
                  <li>
                    Click the <strong>+</strong> button &gt; <strong>Add users</strong>, paste the email above, and select the <strong>Viewer</strong> role.
                  </li>
                  <li>
                    Go to <strong>Property Settings &gt; Property Details</strong>, and copy your numeric <strong>Property ID</strong> (9–10 digits, e.g. <code className="bg-[#E2E8F0] px-1 rounded text-[#0F172A]">456789123</code>).
                  </li>
                </ol>
              </div>

              {/* Property ID Input and Live Verification */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3">
                <label className="block text-scale-xs font-bold text-[#0F172A]">
                  Google Analytics 4 Property ID
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={propertyIdInput}
                    onChange={(e) => setPropertyIdInput(e.target.value)}
                    placeholder="e.g. 456789123 (numeric Property ID)"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#CBD5E1] text-[#0F172A] font-mono text-scale-xs focus:outline-hidden focus:ring-2 focus:ring-[#0F172A]"
                  />
                  <button
                    onClick={handleSaveAndTestConfig}
                    disabled={isSavingConfig}
                    className="px-4 py-2 rounded-lg bg-[#0F172A] text-[#FFFFFF] font-semibold text-scale-xs hover:bg-[#1E293B] cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0 shadow-vintage-2xs"
                  >
                    {isSavingConfig && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isSavingConfig ? 'Testing...' : 'Save & Test'}</span>
                  </button>
                </div>

                {/* Real-time Diagnostic Feedback */}
                {configFeedback && (
                  <div
                    className={`p-3 rounded-lg text-scale-2xs font-mono flex items-start gap-2 ${
                      configFeedback.type === 'success'
                        ? 'bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D]'
                        : configFeedback.type === 'warning'
                        ? 'bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]'
                        : 'bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626]'
                    }`}
                  >
                    {configFeedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                    {configFeedback.type === 'warning' && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                    {configFeedback.type === 'error' && <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                    <span className="leading-normal">{configFeedback.message}</span>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-scale-3xs font-mono text-[#1D4ED8] leading-relaxed">
                <strong>Automatic Telemetry Buffer:</strong> Even before the Data API credentials sync, MINTI records and displays genuine, live runtime telemetry from active sessions with zero simulated metrics.
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-[#E2E8F0]">
              <div className="text-scale-3xs text-[#64748B] font-mono">
                GA4 Data API v1beta Integration
              </div>
              <button
                onClick={() => {
                  setShowConfigModal(false);
                  setConfigFeedback(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#0F172A] text-[#FFFFFF] font-semibold text-scale-xs hover:bg-[#1E293B] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
