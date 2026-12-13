/**
 * Utility constants, input validation, and pure FIFO queue operations
 * for the standalone Toast Manager system.
 */

export const TOAST_TYPES = Object.freeze({
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
});

export const VALID_TOAST_TYPES = Object.freeze(Object.values(TOAST_TYPES));

export const TOAST_POSITIONS = Object.freeze([
  'inline',
  'top-right',
  'top-left',
  'bottom-right',
  'bottom-left',
]);

export const DEFAULT_DURATION = 4000;
export const DEFAULT_MAX_VISIBLE = 5;

let fallbackCounter = 0;

/**
 * Generates a unique toast identifier even under rapid successive calls.
 *
 * @param {string} [prefix='toast'] - Optional identifier prefix.
 * @returns {string} A unique toast ID.
 */
export function generateToastId(prefix = 'toast') {
  fallbackCounter += 1;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${fallbackCounter}`;
}

/**
 * Visual metadata and ARIA role configuration for each supported toast type.
 */
export const TOAST_TYPE_META = Object.freeze({
  [TOAST_TYPES.SUCCESS]: {
    label: 'Success',
    defaultTitle: 'Success',
    ariaRole: 'status',
    cardClasses: 'border-emerald-200 bg-white text-slate-900 shadow-sm',
    accentClasses: 'bg-emerald-600',
    iconWrapperClasses: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    badgeClasses: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    progressClasses: 'bg-emerald-600',
  },
  [TOAST_TYPES.ERROR]: {
    label: 'Error',
    defaultTitle: 'Error',
    ariaRole: 'alert',
    cardClasses: 'border-rose-200 bg-white text-slate-900 shadow-sm',
    accentClasses: 'bg-rose-600',
    iconWrapperClasses: 'bg-rose-50 text-rose-700 border border-rose-200',
    badgeClasses: 'bg-rose-50 text-rose-800 border-rose-200',
    progressClasses: 'bg-rose-600',
  },
  [TOAST_TYPES.WARNING]: {
    label: 'Warning',
    defaultTitle: 'Warning',
    ariaRole: 'alert',
    cardClasses: 'border-amber-200 bg-white text-slate-900 shadow-sm',
    accentClasses: 'bg-amber-500',
    iconWrapperClasses: 'bg-amber-50 text-amber-700 border border-amber-200',
    badgeClasses: 'bg-amber-50 text-amber-800 border-amber-200',
    progressClasses: 'bg-amber-500',
  },
  [TOAST_TYPES.INFO]: {
    label: 'Info',
    defaultTitle: 'Info',
    ariaRole: 'status',
    cardClasses: 'border-sky-200 bg-white text-slate-900 shadow-sm',
    accentClasses: 'bg-sky-600',
    iconWrapperClasses: 'bg-sky-50 text-sky-700 border border-sky-200',
    badgeClasses: 'bg-sky-50 text-sky-800 border-sky-200',
    progressClasses: 'bg-sky-600',
  },
});

/**
 * Validates raw toast input before adding it to the notification queue.
 *
 * @param {object} input - Candidate toast payload.
 * @returns {{ valid: boolean, error: string|null }} Validation result.
 */
export function validateToastInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      valid: false,
      error: 'Toast input must be a non-null object.',
    };
  }

  if (typeof input.message !== 'string' || input.message.trim().length === 0) {
    return {
      valid: false,
      error: 'Toast message must be a non-empty string.',
    };
  }

  if (input.type !== undefined && !VALID_TOAST_TYPES.includes(input.type)) {
    return {
      valid: false,
      error: `Invalid toast type "${String(input.type)}". Expected one of: ${VALID_TOAST_TYPES.join(', ')}.`,
    };
  }

  if (input.duration !== undefined) {
    if (
      typeof input.duration !== 'number' ||
      !Number.isFinite(input.duration) ||
      input.duration < 0
    ) {
      return {
        valid: false,
        error: 'Toast duration must be a finite number greater than or equal to 0.',
      };
    }
  }

  if (input.title !== undefined && input.title !== null && typeof input.title !== 'string') {
    return {
      valid: false,
      error: 'Toast title must be a string when provided.',
    };
  }

  if (input.id !== undefined && input.id !== null) {
    if (typeof input.id !== 'string' || input.id.trim().length === 0) {
      return {
        valid: false,
        error: 'Toast id must be a non-empty string when provided.',
      };
    }
  }

  return { valid: true, error: null };
}

/**
 * Normalizes a validated toast object with safe defaults.
 * Returns null if the input cannot produce a valid toast.
 *
 * @param {object} input - Raw toast input.
 * @param {number} [defaultDuration=DEFAULT_DURATION] - Fallback duration in ms.
 * @returns {object|null} Normalized toast item or null.
 */
export function normalizeToast(input, defaultDuration = DEFAULT_DURATION) {
  const validation = validateToastInput(input);
  if (!validation.valid) {
    return null;
  }

  const safeDefaultDuration =
    typeof defaultDuration === 'number' && Number.isFinite(defaultDuration) && defaultDuration >= 0
      ? defaultDuration
      : DEFAULT_DURATION;

  const trimmedTitle = typeof input.title === 'string' ? input.title.trim() : '';

  return {
    id: input.id ? input.id.trim() : generateToastId('toast'),
    type: input.type || TOAST_TYPES.INFO,
    title: trimmedTitle || undefined,
    message: input.message.trim(),
    duration: input.duration !== undefined ? input.duration : safeDefaultDuration,
    dismissible: input.dismissible !== false,
    createdAt: typeof input.createdAt === 'number' && Number.isFinite(input.createdAt)
      ? input.createdAt
      : Date.now(),
  };
}

/**
 * Sanitizes an external array of toast items so invalid entries never crash rendering.
 *
 * @param {Array<object>} rawToasts - External toast array.
 * @param {number} [defaultDuration=DEFAULT_DURATION] - Fallback duration in ms.
 * @returns {{ validToasts: Array<object>, invalidCount: number }} Sanitized toasts and skipped count.
 */
export function sanitizeToastList(rawToasts, defaultDuration = DEFAULT_DURATION) {
  if (!Array.isArray(rawToasts)) {
    return { validToasts: [], invalidCount: rawToasts == null ? 0 : 1 };
  }

  const seenIds = new Set();
  const validToasts = [];
  let invalidCount = 0;

  for (const item of rawToasts) {
    const normalized = normalizeToast(item, defaultDuration);
    if (!normalized || seenIds.has(normalized.id)) {
      invalidCount += 1;
      continue;
    }
    seenIds.add(normalized.id);
    validToasts.push(normalized);
  }

  return { validToasts, invalidCount };
}

/**
 * Creates an initial FIFO queue state from an optional list of initial toasts.
 *
 * @param {Array<object>} [initialToasts=[]] - Initial notifications.
 * @param {number} [maxVisible=DEFAULT_MAX_VISIBLE] - Maximum active notifications shown at once.
 * @param {number} [defaultDuration=DEFAULT_DURATION] - Default auto-dismiss duration in ms.
 * @returns {{ active: Array<object>, pending: Array<object>, totalAdded: number, totalDismissed: number }}
 */
export function createQueueState(
  initialToasts = [],
  maxVisible = DEFAULT_MAX_VISIBLE,
  defaultDuration = DEFAULT_DURATION
) {
  const safeMax = normalizeMaxVisible(maxVisible);
  const { validToasts } = sanitizeToastList(initialToasts, defaultDuration);
  return {
    active: validToasts.slice(0, safeMax),
    pending: validToasts.slice(safeMax),
    totalAdded: validToasts.length,
    totalDismissed: 0,
  };
}

/**
 * Ensures maxVisible is a positive integer >= 1.
 *
 * @param {number} maxVisible - Candidate max visible count.
 * @returns {number} Safe positive integer.
 */
export function normalizeMaxVisible(maxVisible) {
  if (typeof maxVisible !== 'number' || !Number.isFinite(maxVisible) || maxVisible < 1) {
    return DEFAULT_MAX_VISIBLE;
  }
  return Math.floor(maxVisible);
}

/**
 * Adds a validated toast to the queue, placing it in active or pending FIFO order.
 *
 * @param {object} state - Current queue state.
 * @param {object} input - Candidate toast payload.
 * @param {object} [options] - Queue options.
 * @param {number} [options.maxVisible=DEFAULT_MAX_VISIBLE] - Max active capacity.
 * @param {number} [options.defaultDuration=DEFAULT_DURATION] - Default duration in ms.
 * @returns {{ nextState: object, addedToast: object|null, error: string|null }}
 */
export function enqueueToastToQueue(
  state,
  input,
  { maxVisible = DEFAULT_MAX_VISIBLE, defaultDuration = DEFAULT_DURATION } = {}
) {
  const validation = validateToastInput(input);
  if (!validation.valid) {
    return {
      nextState: state,
      addedToast: null,
      error: validation.error,
    };
  }

  const normalized = normalizeToast(input, defaultDuration);
  if (!normalized) {
    return {
      nextState: state,
      addedToast: null,
      error: 'Unable to normalize toast notification.',
    };
  }

  const duplicateExists =
    state.active.some((toast) => toast.id === normalized.id) ||
    state.pending.some((toast) => toast.id === normalized.id);

  if (duplicateExists) {
    return {
      nextState: state,
      addedToast: null,
      error: `Duplicate toast ID "${normalized.id}" is already in the queue.`,
    };
  }

  const safeMax = normalizeMaxVisible(maxVisible);
  if (state.active.length < safeMax) {
    return {
      nextState: {
        ...state,
        active: [...state.active, normalized],
        totalAdded: state.totalAdded + 1,
      },
      addedToast: normalized,
      error: null,
    };
  }

  return {
    nextState: {
      ...state,
      pending: [...state.pending, normalized],
      totalAdded: state.totalAdded + 1,
    },
    addedToast: normalized,
    error: null,
  };
}

/**
 * Idempotently removes a toast by ID and promotes the next pending toast if capacity opens.
 *
 * @param {object} state - Current queue state.
 * @param {string} id - Toast ID to dismiss.
 * @param {number} [maxVisible=DEFAULT_MAX_VISIBLE] - Max active capacity.
 * @returns {object} Updated queue state (or same reference if ID not found).
 */
export function dismissToastFromQueue(state, id, maxVisible = DEFAULT_MAX_VISIBLE) {
  if (typeof id !== 'string' || id.trim().length === 0) {
    return state;
  }

  const activeIndex = state.active.findIndex((toast) => toast.id === id);
  const pendingIndex = state.pending.findIndex((toast) => toast.id === id);

  if (activeIndex === -1 && pendingIndex === -1) {
    return state;
  }

  const safeMax = normalizeMaxVisible(maxVisible);
  let nextActive = state.active;
  let nextPending = state.pending;

  if (activeIndex !== -1) {
    nextActive = state.active.filter((toast) => toast.id !== id);
    if (nextPending.length > 0 && nextActive.length < safeMax) {
      const slotsOpen = safeMax - nextActive.length;
      const promoted = nextPending.slice(0, slotsOpen);
      nextActive = [...nextActive, ...promoted];
      nextPending = nextPending.slice(slotsOpen);
    }
  } else {
    nextPending = state.pending.filter((toast) => toast.id !== id);
  }

  return {
    ...state,
    active: nextActive,
    pending: nextPending,
    totalDismissed: state.totalDismissed + 1,
  };
}

/**
 * Rebalances active and pending arrays when maxVisible changes while preserving FIFO order.
 *
 * @param {object} state - Current queue state.
 * @param {number} maxVisible - New max visible capacity.
 * @returns {object} Rebalanced queue state.
 */
export function rebalanceQueue(state, maxVisible = DEFAULT_MAX_VISIBLE) {
  const safeMax = normalizeMaxVisible(maxVisible);
  const combined = [...state.active, ...state.pending];
  return {
    ...state,
    active: combined.slice(0, safeMax),
    pending: combined.slice(safeMax),
  };
}

/**
 * Clears all active and pending notifications from the queue.
 *
 * @param {object} state - Current queue state.
 * @returns {object} Emptied queue state.
 */
export function clearQueueState(state) {
  const clearedCount = state.active.length + state.pending.length;
  if (clearedCount === 0) {
    return state;
  }

  return {
    ...state,
    active: [],
    pending: [],
    totalDismissed: state.totalDismissed + clearedCount,
  };
}

/**
 * Computes summary queue statistics for dashboard display.
 *
 * @param {object} state - Current queue state.
 * @returns {{ totalCount: number, activeCount: number, pendingCount: number, totalAdded: number, totalDismissed: number }}
 */
export function getQueueStats(state) {
  const activeCount = state.active.length;
  const pendingCount = state.pending.length;
  return {
    totalCount: activeCount + pendingCount,
    activeCount,
    pendingCount,
    totalAdded: state.totalAdded,
    totalDismissed: state.totalDismissed,
  };
}
