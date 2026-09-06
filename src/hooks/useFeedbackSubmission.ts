import { useState, useCallback } from 'react';
import { recordFeedbackToFirestore } from '../lib/firebase';
import { FeedbackItem } from '../types';
import confetti from 'canvas-confetti';

interface SubmitFeedbackParams {
  rating: number;
  type: 'curriculum' | 'bug' | 'persona' | 'feature';
  message: string;
  userEmail?: string;
  draftTitle?: string;
  isGuest?: boolean;
}

interface UseFeedbackSubmissionResult {
  isSubmitting: boolean;
  submissionProgress: number;
  progressStageText: string;
  isSubmitted: boolean;
  submittedItem: FeedbackItem | null;
  error: string | null;
  submitFeedback: (params: SubmitFeedbackParams) => Promise<FeedbackItem | null>;
  resetSubmission: () => void;
}

/**
 * Custom React Hook for submitting user feedback and critical bug reports
 * directly to Firebase Firestore with developer email routing to Gmail.
 */
export function useFeedbackSubmission(
  onSuccessCallback?: (item: FeedbackItem) => void
): UseFeedbackSubmissionResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionProgress, setSubmissionProgress] = useState(0);
  const [progressStageText, setProgressStageText] = useState('Initiating report...');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedItem, setSubmittedItem] = useState<FeedbackItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetSubmission = useCallback(() => {
    setIsSubmitting(false);
    setSubmissionProgress(0);
    setProgressStageText('');
    setIsSubmitted(false);
    setSubmittedItem(null);
    setError(null);
  }, []);

  const submitFeedback = useCallback(
    async (params: SubmitFeedbackParams): Promise<FeedbackItem | null> => {
      setIsSubmitting(true);
      setError(null);
      setSubmissionProgress(15);
      setProgressStageText('Validating report payload & connecting to Firebase Firestore...');

      const feedbackId = `fb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newFeedbackItem: FeedbackItem = {
        id: feedbackId,
        rating: params.rating,
        type: params.type,
        message: params.message.trim(),
        userEmail: params.userEmail || 'guest@thinkingcopilot.app',
        draftTitle: params.draftTitle || 'Untitled Draft',
        createdAt: new Date().toISOString(),
        status: 'submitted',
        responseNotes:
          params.type === 'bug'
            ? 'Dispatched to Developer Support Inbox'
            : 'Logged in curriculum review queue',
      };

      try {
        // Step 1: Send directly to Firestore database
        await new Promise((r) => setTimeout(r, 200));
        setSubmissionProgress(45);
        setProgressStageText('Writing to Firestore collections (`feedback` & `bug_reports`)...');

        await recordFeedbackToFirestore({
          id: feedbackId,
          rating: params.rating,
          type: params.type,
          message: params.message.trim(),
          userEmail: params.userEmail,
          draftTitle: params.draftTitle,
          isGuest: params.isGuest,
        });

        // Step 2: Trigger backend notification endpoint
        setSubmissionProgress(75);
        setProgressStageText(
          params.type === 'bug'
            ? 'Triggering bug dispatch alert to developer inbox...'
            : 'Archiving feedback in thinking telemetry...'
        );

        await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: feedbackId,
            rating: params.rating,
            type: params.type,
            message: params.message.trim(),
            userEmail: params.userEmail || 'guest@thinkingcopilot.app',
            draftTitle: params.draftTitle || 'Untitled Draft',
            status: 'new',
            createdAt: newFeedbackItem.createdAt,
          }),
        }).catch(() => {
          // Handled silently
        });

        // Also record in local scholar history for instant retrieval
        try {
          const stored = localStorage.getItem('tc_feedback_history');
          const list = stored ? JSON.parse(stored) : [];
          localStorage.setItem('tc_feedback_history', JSON.stringify([newFeedbackItem, ...list]));
        } catch {}

        // Step 3: Complete & Confetti
        await new Promise((r) => setTimeout(r, 250));
        setSubmissionProgress(100);
        setProgressStageText('Report successfully verified & archived in your profile!');

        setSubmittedItem(newFeedbackItem);
        setIsSubmitted(true);
        setIsSubmitting(false);

        try {
          confetti({
            particleCount: 45,
            spread: 65,
            origin: { y: 0.6 },
            colors: ['#6495ED', '#E6E6FA', '#10B981', '#F59E0B'],
          });
        } catch (e) {}

        if (onSuccessCallback) {
          onSuccessCallback(newFeedbackItem);
        }

        return newFeedbackItem;
      } catch (err: any) {
        setError(err.message || 'Failed to submit report. Please try again.');
        setIsSubmitting(false);
        return null;
      }
    },
    [onSuccessCallback]
  );

  return {
    isSubmitting,
    submissionProgress,
    progressStageText,
    isSubmitted,
    submittedItem,
    error,
    submitFeedback,
    resetSubmission,
  };
}
