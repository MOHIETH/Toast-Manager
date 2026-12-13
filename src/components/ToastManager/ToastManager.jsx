import { useCallback, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { ToastContainer } from './ToastContainer.jsx';
import { ToastItemPropType } from './toastPropTypes.js';
import {
  DEFAULT_DURATION,
  DEFAULT_MAX_VISIBLE,
  TOAST_POSITIONS,
  normalizeMaxVisible,
  sanitizeToastList,
} from './toastUtils.js';

/**
 * Standalone, reusable ToastManager component.
 *
 * Works independently of any dashboard or dataset. Supports both:
 * - Controlled mode: pass `toasts` and `onDismiss` (e.g., from `useToast`).
 * - Standalone mode: pass `toasts` or `initialToasts` without `onDismiss` and
 *   ToastManager manages dismissal and queue slicing internally.
 *
 * Also safely sanitizes invalid toast items and renders loading, error, empty,
 * and active notification queue states.
 *
 * @param {object} props - Component props.
 * @param {Array<object>} [props.toasts] - Controlled list of queued notifications.
 * @param {Array<object>} [props.initialToasts] - Uncontrolled initial list of notifications.
 * @param {function(string): void} [props.onDismiss] - Callback fired when a notification is dismissed.
 * @param {number} [props.maxVisible=5] - Maximum active notifications displayed simultaneously.
 * @param {number} [props.defaultDuration=4000] - Fallback duration (ms) when a toast omits `duration`.
 * @param {'inline'|'top-right'|'top-left'|'bottom-right'|'bottom-left'} [props.position='inline'] - Display placement.
 * @param {boolean} [props.isLoading=false] - Shows loading state UI when true.
 * @param {string|null} [props.error=null] - Shows error state UI when non-empty.
 * @param {function(): void} [props.onRetry] - Optional recovery action shown in error state.
 * @param {string} [props.emptyTitle='No active notifications'] - Empty state title.
 * @param {string} [props.emptyMessage] - Empty state description.
 * @param {string} [props.ariaLabel='Toast notifications'] - Accessible label for the live region.
 * @param {string} [props.className=''] - Optional extra CSS classes.
 * @returns {JSX.Element} Reusable ToastManager component.
 */
export function ToastManager({
  toasts,
  initialToasts = [],
  onDismiss,
  maxVisible = DEFAULT_MAX_VISIBLE,
  defaultDuration = DEFAULT_DURATION,
  position = 'inline',
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = 'No active notifications',
  emptyMessage = 'Trigger a notification or load a preset dataset to preview the queue.',
  ariaLabel = 'Toast notifications',
  className = '',
}) {
  const isControlledArray = Array.isArray(toasts);
  const [internalDismissedIds, setInternalDismissedIds] = useState(() => new Set());
  const [uncontrolledToasts, setUncontrolledToasts] = useState(() =>
    sanitizeToastList(initialToasts, defaultDuration).validToasts
  );

  // Reset internal dismissed IDs when controlled toasts array receives a fresh set of IDs
  const sourceList = useMemo(() => {
    if (isControlledArray) {
      return sanitizeToastList(toasts, defaultDuration).validToasts;
    }
    return uncontrolledToasts;
  }, [isControlledArray, toasts, uncontrolledToasts, defaultDuration]);

  const effectiveToasts = useMemo(() => {
    if (typeof onDismiss === 'function' || !isControlledArray) {
      return sourceList;
    }
    return sourceList.filter((item) => !internalDismissedIds.has(item.id));
  }, [sourceList, onDismiss, isControlledArray, internalDismissedIds]);

  const handleDismiss = useCallback(
    (id) => {
      if (typeof onDismiss === 'function') {
        onDismiss(id);
        return;
      }

      if (isControlledArray) {
        setInternalDismissedIds((prev) => {
          if (prev.has(id)) {
            return prev;
          }
          const next = new Set(prev);
          next.add(id);
          return next;
        });
      } else {
        setUncontrolledToasts((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [onDismiss, isControlledArray]
  );

  const safeMaxVisible = normalizeMaxVisible(maxVisible);
  const activeToasts = effectiveToasts.slice(0, safeMaxVisible);
  const pendingCount = Math.max(0, effectiveToasts.length - activeToasts.length);

  return (
    <ToastContainer
      activeToasts={activeToasts}
      pendingCount={pendingCount}
      onDismiss={handleDismiss}
      defaultDuration={defaultDuration}
      position={position}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle={emptyTitle}
      emptyMessage={emptyMessage}
      ariaLabel={ariaLabel}
      className={className}
    />
  );
}

ToastManager.propTypes = {
  toasts: PropTypes.arrayOf(ToastItemPropType),
  initialToasts: PropTypes.arrayOf(ToastItemPropType),
  onDismiss: PropTypes.func,
  maxVisible: PropTypes.number,
  defaultDuration: PropTypes.number,
  position: PropTypes.oneOf(TOAST_POSITIONS),
  isLoading: PropTypes.bool,
  error: PropTypes.string,
  onRetry: PropTypes.func,
  emptyTitle: PropTypes.string,
  emptyMessage: PropTypes.string,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
};

export default ToastManager;
