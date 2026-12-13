import { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { CloseIcon, ToastTypeIcon } from './ToastIcons.jsx';
import { DEFAULT_DURATION, TOAST_TYPE_META, TOAST_TYPES, VALID_TOAST_TYPES } from './toastUtils.js';

const EXIT_ANIMATION_MS = 150;

/**
 * Individual dismissible Toast notification item with timer lifecycle management,
 * smooth enter/exit transitions, and full keyboard/screen-reader accessibility.
 *
 * @param {object} props - Component props.
 * @param {string} props.id - Unique identifier for the toast.
 * @param {'success'|'error'|'warning'|'info'} props.type - Semantic notification type.
 * @param {string} props.message - Primary notification body text.
 * @param {string} [props.title] - Optional heading displayed above the message.
 * @param {number} [props.duration=4000] - Auto-dismiss delay in milliseconds (0 disables auto-dismiss).
 * @param {boolean} [props.dismissible=true] - Whether the user can manually dismiss the toast.
 * @param {function(string): void} props.onDismiss - Callback invoked once with the toast ID on dismissal.
 * @returns {JSX.Element} Rendered toast notification card.
 */
export function Toast({
  id,
  type,
  message,
  title,
  duration = DEFAULT_DURATION,
  dismissible = true,
  onDismiss,
}) {
  const [isExiting, setIsExiting] = useState(false);

  // Guard against duplicate dismissal (e.g., manual click racing with auto-dismiss timer)
  const dismissedRef = useRef(false);
  const autoTimerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const safeType = VALID_TOAST_TYPES.includes(type) ? type : TOAST_TYPES.INFO;
  const meta = TOAST_TYPE_META[safeType];
  const safeDuration =
    typeof duration === 'number' && Number.isFinite(duration) && duration >= 0
      ? duration
      : DEFAULT_DURATION;

  const triggerDismiss = useCallback(() => {
    if (dismissedRef.current) {
      return;
    }
    dismissedRef.current = true;

    if (autoTimerRef.current !== null) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    setIsExiting(true);
    exitTimerRef.current = setTimeout(() => {
      exitTimerRef.current = null;
      if (typeof onDismissRef.current === 'function') {
        onDismissRef.current(id);
      }
    }, EXIT_ANIMATION_MS);
  }, [id]);

  // Schedule auto-dismiss timer when duration > 0 and clean up all timers on unmount
  useEffect(() => {
    dismissedRef.current = false;

    if (safeDuration > 0) {
      autoTimerRef.current = setTimeout(() => {
        triggerDismiss();
      }, safeDuration);
    }

    return () => {
      if (autoTimerRef.current !== null) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [id, safeDuration, triggerDismiss]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && dismissible) {
      event.stopPropagation();
      triggerDismiss();
    }
  };

  const displayTitle = title && title.trim().length > 0 ? title.trim() : meta.defaultTitle;
  const durationLabel =
    safeDuration > 0 ? `${(safeDuration / 1000).toFixed(safeDuration % 1000 === 0 ? 0 : 1)}s` : 'Persistent';

  return (
    <article
      role={meta.ariaRole}
      aria-atomic="true"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-testid={`toast-item-${id}`}
      data-toast-type={safeType}
      className={`group relative overflow-hidden rounded-xl border transition-shadow focus-visible:ring-2 focus-visible:ring-blue-700 ${
        meta.cardClasses
      } ${isExiting ? 'animate-toast-out pointer-events-none' : 'animate-toast-in'}`}
    >
      <div className="flex items-start gap-3 p-4">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.iconWrapperClasses}`}
        >
          <ToastTypeIcon type={safeType} className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">{displayTitle}</h3>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClasses}`}
            >
              {meta.label}
            </span>
            <span className="text-[11px] font-medium text-slate-500">{durationLabel}</span>
          </div>

          <p className="mt-1 break-words text-sm leading-relaxed text-slate-700">{message}</p>
        </div>

        {dismissible && (
          <button
            type="button"
            onClick={triggerDismiss}
            aria-label={`Dismiss ${meta.label} notification: ${displayTitle} - ${message}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {safeDuration > 0 && !isExiting && (
        <div className="h-1 w-full bg-slate-100" aria-hidden="true">
          <div
            className={`animate-toast-progress h-full w-full ${meta.progressClasses}`}
            style={{ animationDuration: `${safeDuration}ms` }}
          />
        </div>
      )}
    </article>
  );
}

Toast.propTypes = {
  id: PropTypes.string.isRequired,
  type: PropTypes.oneOf(VALID_TOAST_TYPES).isRequired,
  message: PropTypes.string.isRequired,
  title: PropTypes.string,
  duration: PropTypes.number,
  dismissible: PropTypes.bool,
  onDismiss: PropTypes.func.isRequired,
};

export default Toast;
