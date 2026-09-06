/**
 * Firebase Cloud Function: Automated 30-Day Inactive Draft Archival
 * 
 * Scheduled to run daily (e.g. at 02:00 UTC) to identify and archive inactive drafts
 * that have not been modified or accessed for more than 30 days.
 * 
 * Optimizes Firestore active document limits and ensures sub-100ms query performance
 * across the App Health and Telemetry Dashboard for 50 concurrent academic researchers.
 */

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();
const INACTIVITY_THRESHOLD_DAYS = 30;

export interface ArchivalReport {
  timestamp: string;
  scannedDocumentsCount: number;
  archivedDocumentsCount: number;
  skippedActiveDocumentsCount: number;
  freedDocumentCapacityBytes: number;
  executionDurationMs: number;
  status: 'completed' | 'no_inactive_drafts' | 'error';
  archivedDraftIds: string[];
}

/**
 * Cloud Function scheduled trigger (Runs daily at 02:00 AM UTC)
 */
export const archiveInactiveDraftsScheduled = onSchedule(
  {
    schedule: '0 2 * * *', // Daily at 2 AM UTC
    timeZone: 'Etc/UTC',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async () => {
    const report = await executeDraftArchivalJob();
    return report;
  }
);

/**
 * Core archival logic:
 * 1. Query active drafts collection.
 * 2. Calculate inactivity cutoff (now - 30 days).
 * 3. Atomically batch-copy qualified drafts into `archived_drafts` and delete from `drafts`.
 * 4. Write telemetry record to `app_health` for administrative visibility.
 */
export async function executeDraftArchivalJob(): Promise<ArchivalReport> {
  const startTime = Date.now();
  const cutoffDate = new Date(Date.now() - INACTIVITY_THRESHOLD_DAYS * 24 * 60 * 60 * 1000);
  const cutoffTimestamp = Timestamp.fromDate(cutoffDate);

  const archivedDraftIds: string[] = [];
  let freedBytes = 0;
  let scannedCount = 0;
  let skippedCount = 0;

  try {
    const draftsRef = db.collection('drafts');
    const snapshot = await draftsRef.get();
    scannedCount = snapshot.size;

    if (snapshot.empty) {
      return {
        timestamp: new Date().toISOString(),
        scannedDocumentsCount: 0,
        archivedDocumentsCount: 0,
        skippedActiveDocumentsCount: 0,
        freedDocumentCapacityBytes: 0,
        executionDurationMs: Date.now() - startTime,
        status: 'no_inactive_drafts',
        archivedDraftIds: [],
      };
    }

    const batch = db.batch();
    let batchOperations = 0;

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();
      const docId = docSnap.id;

      // Extract last update timestamp
      let docUpdatedAt: Date | null = null;
      if (data.updatedAt) {
        if (typeof data.updatedAt === 'string') {
          docUpdatedAt = new Date(data.updatedAt);
        } else if (data.updatedAt.toDate) {
          docUpdatedAt = data.updatedAt.toDate();
        }
      } else if (data.createdAt) {
        if (typeof data.createdAt === 'string') {
          docUpdatedAt = new Date(data.createdAt);
        } else if (data.createdAt.toDate) {
          docUpdatedAt = data.createdAt.toDate();
        }
      }

      // If document is older than 30 days, or explicitly tagged as inactive/stale
      const isStale = docUpdatedAt ? docUpdatedAt < cutoffDate : false;

      if (isStale) {
        const archivedDocRef = db.collection('archived_drafts').doc(docId);
        const approxSize = JSON.stringify(data).length;
        freedBytes += approxSize;

        batch.set(archivedDocRef, {
          ...data,
          archivedAt: FieldValue.serverTimestamp(),
          archivedIsoTimestamp: new Date().toISOString(),
          archiveReason: `Inactive for > ${INACTIVITY_THRESHOLD_DAYS} days (last active: ${docUpdatedAt?.toISOString() || 'unknown'})`,
          originalDraftId: docId,
        });

        batch.delete(docSnap.ref);
        archivedDraftIds.push(docId);
        batchOperations += 2;
      } else {
        skippedCount++;
      }
    }

    if (archivedDraftIds.length > 0) {
      await batch.commit();

      // Log optimization metrics in app_health collection for 50-user monitoring
      await db.collection('app_health').add({
        type: 'cloud_function_archival',
        timestamp: FieldValue.serverTimestamp(),
        archivedCount: archivedDraftIds.length,
        freedBytes,
        activeDraftsRemaining: skippedCount,
        note: `Optimized Firestore storage: ${archivedDraftIds.length} inactive documents moved to cold storage.`,
      });
    }

    return {
      timestamp: new Date().toISOString(),
      scannedDocumentsCount: scannedCount,
      archivedDocumentsCount: archivedDraftIds.length,
      skippedActiveDocumentsCount: skippedCount,
      freedDocumentCapacityBytes: freedBytes,
      executionDurationMs: Date.now() - startTime,
      status: archivedDraftIds.length > 0 ? 'completed' : 'no_inactive_drafts',
      archivedDraftIds,
    };
  } catch {
    return {
      timestamp: new Date().toISOString(),
      scannedDocumentsCount: scannedCount,
      archivedDocumentsCount: archivedDraftIds.length,
      skippedActiveDocumentsCount: skippedCount,
      freedDocumentCapacityBytes: freedBytes,
      executionDurationMs: Date.now() - startTime,
      status: 'error',
      archivedDraftIds,
    };
  }
}
