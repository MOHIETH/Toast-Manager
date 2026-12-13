import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_DURATION,
  DEFAULT_MAX_VISIBLE,
  TOAST_TYPES,
  clearQueueState,
  createQueueState,
  dismissToastFromQueue,
  enqueueToastToQueue,
  getQueueStats,
  normalizeMaxVisible,
  normalizeToast,
  rebalanceQueue,
  validateToastInput,
} from '../components/ToastManager/toastUtils.js';

/**
 * Custom React hook encapsulating FIFO toast queue management,
 * input validation, loading/error UI state simulation, and clean timer lifecycle.
 *
 * @param {object} [options] - Configuration options.
 * @param {Array<object>} [options.initialToasts=[]] - Optional seed notifications.
 * @param {number} [options.maxVisible=5] - Maximum active notifications shown simultaneously.
 * @param {number} [options.defaultDuration=4000] - Default auto-dismiss duration in ms.
 * @returns {object} Queue state, statistics, UI state flags, and action helpers.
 */
export function useToast({
  initialToasts = [],
  maxVisible = DEFAULT_MAX_VISIBLE,
  defaultDuration = DEFAULT_DURATION,
} = {}) {
  const safeMaxVisible = normalizeMaxVisible(maxVisible);

  const [queueState, setQueueState] = useState(() =>
    createQueueState(initialToasts, safeMaxVisible, defaultDuration)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [lastValidationError, setLastValidationError] = useState(null);

  const loadingTimerRef = useRef(null);

  // Clean up any simulated loading timer on unmount
  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) {
        clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
    };
  }, []);

  /**
   * Validates and enqueues a new toast notification.
   *
   * @param {object} toastInput - Notification payload.
   * @returns {{ ok: boolean, toast: object|null, error: string|null }} Enqueue outcome.
   */
  const addToast = useCallback(
    (toastInput) => {
      const validation = validateToastInput(toastInput);
      if (!validation.valid) {
        setLastValidationError(validation.error);
        return { ok: false, toast: null, error: validation.error };
      }

      const normalized = normalizeToast(toastInput, defaultDuration);
      if (!normalized) {
        const err = 'Unable to normalize toast notification.';
        setLastValidationError(err);
        return { ok: false, toast: null, error: err };
      }

      setQueueState((prev) => {
        const result = enqueueToastToQueue(prev, normalized, {
          maxVisible: safeMaxVisible,
          defaultDuration,
        });
        return result.error ? prev : result.nextState;
      });

      setLastValidationError(null);
      setErrorState(null);

      return { ok: true, toast: normalized, error: null };
    },
    [safeMaxVisible, defaultDuration]
  );

  /**
   * Dismisses an active or pending toast by ID (idempotent).
   *
   * @param {string} id - Toast ID to dismiss.
   */
  const dismissToast = useCallback(
    (id) => {
      setQueueState((prev) => dismissToastFromQueue(prev, id, safeMaxVisible));
    },
    [safeMaxVisible]
  );

  /**
   * Clears all active and pending toasts from the queue.
   */
  const clearAll = useCallback(() => {
    setQueueState((prev) => clearQueueState(prev));
    setLastValidationError(null);
  }, []);

  /**
   * Replaces or loads a batch of mock notifications into the queue cleanly.
   *
   * @param {Array<object>} mockItems - Array of notification objects.
   */
  const loadBatch = useCallback(
    (mockItems) => {
      setErrorState(null);
      setLastValidationError(null);
      setQueueState(createQueueState(mockItems, safeMaxVisible, defaultDuration));
    },
    [safeMaxVisible, defaultDuration]
  );

  /**
   * Simulates an asynchronous fetch/loading transition and optionally loads mock data.
   *
   * @param {object} [opts] - Simulation options.
   * @param {number} [opts.delayMs=1200] - Simulated loading duration in ms.
   * @param {Array<object>} [opts.resultToasts] - Toasts to populate after loading completes.
   * @param {string|null} [opts.failWithError=null] - Optional error message to simulate failure.
   */
  const simulateLoading = useCallback(
    ({ delayMs = 1200, resultToasts = null, failWithError = null } = {}) => {
      if (loadingTimerRef.current !== null) {
        clearTimeout(loadingTimerRef.current);
      }

      setErrorState(null);
      setLastValidationError(null);
      setIsLoading(true);

      loadingTimerRef.current = setTimeout(() => {
        loadingTimerRef.current = null;
        setIsLoading(false);

        if (failWithError) {
          setErrorState(failWithError);
          return;
        }

        if (Array.isArray(resultToasts)) {
          setQueueState(createQueueState(resultToasts, safeMaxVisible, defaultDuration));
        }
      }, delayMs);
    },
    [safeMaxVisible, defaultDuration]
  );

  const triggerErrorState = useCallback((message) => {
    if (loadingTimerRef.current !== null) {
      clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    setIsLoading(false);
    setErrorState(
      typeof message === 'string' && message.trim().length > 0
        ? message.trim()
        : 'Notification service failed to synchronize with the queue.'
    );
  }, []);

  const clearErrorState = useCallback(() => {
    setErrorState(null);
  }, []);

  const clearValidationError = useCallback(() => {
    setLastValidationError(null);
  }, []);

  // Convenience type-specific triggers
  const notifySuccess = useCallback(
    (message, overrides = {}) => addToast({ ...overrides, type: TOAST_TYPES.SUCCESS, message }),
    [addToast]
  );

  const notifyError = useCallback(
    (message, overrides = {}) => addToast({ ...overrides, type: TOAST_TYPES.ERROR, message }),
    [addToast]
  );

  const notifyWarning = useCallback(
    (message, overrides = {}) => addToast({ ...overrides, type: TOAST_TYPES.WARNING, message }),
    [addToast]
  );

  const notifyInfo = useCallback(
    (message, overrides = {}) => addToast({ ...overrides, type: TOAST_TYPES.INFO, message }),
    [addToast]
  );

  const balancedQueue = useMemo(
    () => rebalanceQueue(queueState, safeMaxVisible),
    [queueState, safeMaxVisible]
  );

  const allToasts = useMemo(
    () => [...balancedQueue.active, ...balancedQueue.pending],
    [balancedQueue.active, balancedQueue.pending]
  );

  const stats = useMemo(() => getQueueStats(balancedQueue), [balancedQueue]);

  return {
    toasts: allToasts,
    activeToasts: balancedQueue.active,
    pendingToasts: balancedQueue.pending,
    stats,
    isLoading,
    errorState,
    lastValidationError,
    addToast,
    notifySuccess,
    notifyError,
    notifyWarning,
    notifyInfo,
    dismissToast,
    clearAll,
    loadBatch,
    simulateLoading,
    triggerErrorState,
    clearErrorState,
    clearValidationError,
  };
}

export default useToast;
