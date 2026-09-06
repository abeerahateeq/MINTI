// Google Analytics 4 (GA4) Tracking Service for MINTI
// Measurement ID: G-FTXSSQ5N7V
// Strict Privacy Guarantee: Zero PII, Zero Document Content, Zero Author Prose.
// Only anonymous operational metadata (action type, category, confidence tier, session metrics).

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Configurable GA4 Measurement ID
// Primary default is the user-provided GA4 Measurement ID: G-FTXSSQ5N7V
export const GA_MEASUREMENT_ID: string =
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string) || 'G-FTXSSQ5N7V';

let isInitialized = false;
let sessionStartTime = Date.now();
let lastHeartbeatTime = Date.now();
let activeSessionId = '';
let activeClientId = '';

export interface AnalyticsAcquisitionData {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  referrerDomain?: string;
  landingPath?: string;
}

/**
 * Generates or retrieves an anonymous, privacy-safe client ID from localStorage
 */
export function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return 'anon-server';
  try {
    let cid = localStorage.getItem('minti_ga_client_id');
    if (!cid) {
      cid = `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('minti_ga_client_id', cid);
    }
    return cid;
  } catch {
    return 'anon-session';
  }
}

/**
 * Retrieves or establishes a session ID
 */
export function getOrCreateSessionId(): string {
  if (activeSessionId) return activeSessionId;
  activeSessionId = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return activeSessionId;
}

/**
 * Parses traffic acquisition parameters (UTMs and referrer) safely
 */
export function getAcquisitionData(): AnalyticsAcquisitionData {
  if (typeof window === 'undefined') return {};

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const utmSource = urlParams.get('utm_source') || undefined;
    const utmMedium = urlParams.get('utm_medium') || undefined;
    const utmCampaign = urlParams.get('utm_campaign') || undefined;
    const utmTerm = urlParams.get('utm_term') || undefined;
    const utmContent = urlParams.get('utm_content') || undefined;

    let referrerDomain: string | undefined;
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.hostname !== window.location.hostname) {
          referrerDomain = refUrl.hostname;
        }
      } catch {
        referrerDomain = 'external';
      }
    }

    return {
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      referrerDomain,
      landingPath: window.location.pathname,
    };
  } catch {
    return {};
  }
}

/**
 * Initialize Google Analytics 4 (gtag.js) once without blocking execution
 */
export function initGA4(measurementId: string = GA_MEASUREMENT_ID): boolean {
  if (typeof window === 'undefined' || isInitialized) {
    return false;
  }

  try {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag('js', new Date());

    activeClientId = getOrCreateClientId();
    activeSessionId = getOrCreateSessionId();
    const isReturning = !!localStorage.getItem('minti_ga_visited');
    const acquisition = getAcquisitionData();

    // Default configuration with privacy-first options
    window.gtag('config', measurementId, {
      send_page_view: false, // Handled manually for SPA view tracking
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      campaign_source: acquisition.utmSource,
      campaign_medium: acquisition.utmMedium,
      campaign_name: acquisition.utmCampaign,
      campaign_term: acquisition.utmTerm,
      campaign_content: acquisition.utmContent,
    });

    // Dynamically insert gtag.js script if not already in document
    const existingScript = document.querySelector(
      `script[src*="googletagmanager.com/gtag/js?id=${measurementId}"]`
    );
    if (!existingScript && measurementId) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      script.onerror = () => {
        // Handled silently if blocked by adblocker
      };
      document.head.appendChild(script);
    }

    isInitialized = true;
    sessionStartTime = Date.now();
    lastHeartbeatTime = Date.now();

    // Initial session start event
    trackEvent('session_start', {
      session_id: activeSessionId,
      is_returning_user: isReturning,
      acquisition_source: acquisition.utmSource || acquisition.referrerDomain || 'direct',
      acquisition_medium: acquisition.utmMedium || 'direct',
      acquisition_campaign: acquisition.utmCampaign || 'organic',
      acquisition_term: acquisition.utmTerm || 'none',
      referrer_domain: acquisition.referrerDomain || 'direct',
    });

    // Mark user as visited for new vs returning segmentation
    try {
      localStorage.setItem('minti_ga_visited', 'true');
    } catch {}

    // Track active engagement heartbeat every 45 seconds
    setInterval(() => {
      const now = Date.now();
      const intervalSec = Math.round((now - lastHeartbeatTime) / 1000);
      lastHeartbeatTime = now;
      if (document.visibilityState === 'visible' && intervalSec > 0) {
        trackEvent('user_engagement', {
          engagement_time_sec: intervalSec,
          session_id: activeSessionId,
        });
      }
    }, 45000);

    // Track session ended or engagement time on unload
    window.addEventListener('beforeunload', () => {
      const engagementTimeSec = Math.round((Date.now() - sessionStartTime) / 1000);
      trackEvent('session_ended', {
        engagement_time_sec: engagementTimeSec,
        session_id: activeSessionId,
      });
    });

    return true;
  } catch (err) {
    // Non-blocking fallback
    return false;
  }
}

/**
 * Generic safe event dispatcher:
 * 1. Strictly filters out all PII, document prose, and sensitive fields.
 * 2. Transmits event to window.gtag (Google Analytics 4).
 * 3. Bridges event to local server telemetry buffer (/api/telemetry/event) non-blocking.
 */
export function trackEvent(eventName: string, params: Record<string, any> = {}) {
  if (typeof window === 'undefined') return;

  try {
    // Strip any potentially sensitive keys (defensive privacy guard)
    const sanitizedParams: Record<string, any> = {};
    for (const [key, val] of Object.entries(params)) {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey.includes('text') ||
        lowerKey.includes('content') ||
        lowerKey.includes('prose') ||
        lowerKey.includes('body') ||
        lowerKey.includes('email') ||
        lowerKey.includes('name') ||
        lowerKey.includes('password') ||
        lowerKey.includes('secret') ||
        lowerKey.includes('token') ||
        lowerKey.includes('credential')
      ) {
        continue;
      }
      sanitizedParams[key] = val;
    }

    // Attach basic anonymous session identifiers
    sanitizedParams.session_id = sanitizedParams.session_id || activeSessionId || getOrCreateSessionId();
    sanitizedParams.is_returning = !!localStorage.getItem('minti_ga_visited');

    // 1. Dispatch to GA4 gtag
    if (window.gtag) {
      window.gtag('event', eventName, sanitizedParams);
    } else if (window.dataLayer) {
      window.dataLayer.push({
        event: eventName,
        ...sanitizedParams,
      });
    }

    // 2. Synchronize to server telemetry buffer non-blocking
    const telemetryPayload = JSON.stringify({
      eventName,
      params: sanitizedParams,
      clientId: activeClientId || getOrCreateClientId(),
      sessionId: sanitizedParams.session_id,
      timestamp: new Date().toISOString(),
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([telemetryPayload], { type: 'application/json' });
      navigator.sendBeacon('/api/telemetry/event', blob);
    } else {
      fetch('/api/telemetry/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: telemetryPayload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Silent fail if analytics blocked
  }
}

/**
 * Page / Screen View Tracking (for SPA views like Landing, Workspace, Socratic Mode)
 */
export function trackPageView(pageTitle: string, pagePath: string = window.location.pathname) {
  trackEvent('page_view', {
    page_title: pageTitle,
    page_location: window.location.href,
    page_path: pagePath,
  });
}

/**
 * MANDATORY CUSTOM GA4 EVENTS REQUIRED BY USER SPECIFICATION:
 * 1. document_created
 * 2. document_imported
 * 3. document_exported
 * 4. socratic_checkpoint
 * 5. thesis_defense_confirmed
 * 6. suggestion_generated
 * 7. suggestion_accepted
 * 8. suggestion_rejected
 */

export function trackDocumentCreated(category: string = 'blank_scholar_draft') {
  trackEvent('document_created', {
    document_category: category,
  });
}

export function trackDocumentImported(format: string = 'text') {
  trackEvent('document_imported', {
    import_format: format,
  });
}

export function trackDocumentExported(format: string) {
  trackEvent('document_exported', {
    export_format: format,
  });
}

export function trackSocraticCheckpoint(data: {
  action: 'presented' | 'respond' | 'skip' | 'help_ladder' | 'defend';
  stage?: string;
  issueType?: string;
}) {
  trackEvent('socratic_checkpoint', {
    interaction_action: data.action,
    socratic_stage: data.stage || 'clarify',
    issue_type: data.issueType || 'general_dialectic',
  });
}

export function trackThesisDefenseConfirmed(data: {
  choice: 'agree' | 'mostly' | 'disagree';
  stage?: string;
}) {
  trackEvent('thesis_defense_confirmed', {
    defense_choice: data.choice,
    stage: data.stage || 'author_defense',
  });
}

export function trackSuggestionGenerated(metadata: {
  category: string;
  confidenceTier: string;
  count?: number;
}) {
  trackEvent('suggestion_generated', {
    issue_category: metadata.category,
    confidence_tier: metadata.confidenceTier,
    suggestions_count: metadata.count || 1,
  });
}

export function trackSuggestionAccepted(
  categoryOrData: string | { category: string; confidenceTier?: string },
  confidenceTier?: string
) {
  const category = typeof categoryOrData === 'string' ? categoryOrData : categoryOrData.category;
  const tier = typeof categoryOrData === 'string' ? confidenceTier || 'direct_correction' : categoryOrData.confidenceTier || 'direct_correction';

  trackEvent('suggestion_accepted', {
    issue_category: category,
    confidence_tier: tier,
  });
}

export function trackSuggestionRejected(
  categoryOrData: string | { category: string; confidenceTier?: string },
  confidenceTier?: string
) {
  const category = typeof categoryOrData === 'string' ? categoryOrData : categoryOrData.category;
  const tier = typeof categoryOrData === 'string' ? confidenceTier || 'possible_issue' : categoryOrData.confidenceTier || 'possible_issue';

  trackEvent('suggestion_rejected', {
    issue_category: category,
    confidence_tier: tier,
  });
}

// Backward-compatible alias helpers
export const trackAiSuggestionGenerated = trackSuggestionGenerated;
export const trackAiSuggestionAccepted = trackSuggestionAccepted;
export const trackAiSuggestionRejected = trackSuggestionRejected;

export function trackCriticalThinkingInteraction(metadata: {
  action: 'respond' | 'skip' | 'help_ladder' | 'defend' | 'integrate_bridge';
  stage?: string;
  issueType?: string;
}) {
  trackSocraticCheckpoint({
    action: metadata.action === 'integrate_bridge' ? 'respond' : metadata.action,
    stage: metadata.stage,
    issueType: metadata.issueType,
  });
}

export function trackWritingEditorOpened(triggerSource: string = 'navigation') {
  trackEvent('writing_editor_opened', {
    trigger_source: triggerSource,
  });
}

export function trackAiAnalysisRequested(metadata: {
  workMode?: string;
  language?: string;
  wordCountRange?: string;
}) {
  trackEvent('ai_analysis_requested', {
    work_mode: metadata.workMode || 'research',
    language: metadata.language || 'en',
    word_count_range: metadata.wordCountRange || '0-100',
  });
}

export function trackIssueDetected(metadata: {
  category: string;
  severity: string;
  confidenceTier: string;
}) {
  trackEvent('issue_detected', {
    issue_category: metadata.category,
    severity: metadata.severity,
    confidence_tier: metadata.confidenceTier,
  });
}

export function trackSignUpStarted(method: 'google' | 'guest') {
  trackEvent('sign_up_started', {
    method,
  });
}

export function trackSignUpCompleted(method: 'google' | 'guest') {
  trackEvent('sign_up_completed', {
    method,
  });
}

export function trackLogin(method: 'google' | 'session_restore') {
  trackEvent('login', {
    method,
  });
}

export function trackMainFeatureUsed(featureName: string) {
  trackEvent('main_feature_used', {
    feature_name: featureName,
  });
}

export function trackProductHuntClick(placement: string = 'landing_embed') {
  trackEvent('product_hunt_click', {
    placement,
    target_url: 'https://www.producthunt.com/products/minti-2',
  });
}
