import PropTypes from 'prop-types';
import { Toast } from './Toast.jsx';
import { ToastItemPropType } from './toastPropTypes.js';
import { DEFAULT_DURATION } from './toastUtils.js';

const POSITION_CLASSES = {
  inline: 'relative w-full',
  'top-right': 'fixed top-4 right-4 z-50 w-full max-w-md px-4 sm:px-0',
  'top-left': 'fixed top-4 left-4 z-50 w-full max-w-md px-4 sm:px-0',
  'bottom-right': 'fixed bottom-4 right-4 z-50 w-full max-w-md px-4 sm:px-0',
  'bottom-left': 'fixed bottom-4 left-4 z-50 w-full max-w-md px-4 sm:px-0',
};

/**
 * Layout container responsible for rendering the organized stack of active toast notifications,
 * as well as loading, error, and empty UI states.
 *
 * @param {object} props - Component props.
 * @param {Array<object>} props.activeToasts - Visible toast items currently rendered in the stack.
 * @param {number} [props.pendingCount=0] - Number of queued items waiting for an active slot.
 * @param {function(string): void} props.onDismiss - Dismiss handler passed to each Toast.
 * @param {number} [props.defaultDuration=4000] - Fallback auto-dismiss duration in ms.
 * @param {'inline'|'top-right'|'top-left'|'bottom-right'|'bottom-left'} [props.position='inline'] - Placement mode.
 * @param {boolean} [props.isLoading=false] - Whether the manager is currently in a loading state.
 * @param {string|null} [props.error=null] - Error message to show in the error demonstration/state.
 * @param {function(): void} [props.onRetry] - Optional retry callback rendered during an error state.
 * @param {string} [props.emptyTitle='No active notifications'] - Heading for empty state.
 * @param {string} [props.emptyMessage='Trigger a notification above or load a preset dataset to preview the queue.'] - Body for empty state.
 * @param {string} [props.ariaLabel='Notification stack'] - Accessible label for the live region.
 * @param {string} [props.className=''] - Optional extra container classes.
 * @returns {JSX.Element} Toast stack or state representation.
 */
export function ToastContainer({
  activeToasts,
  pendingCount = 0,
  onDismiss,
  defaultDuration = DEFAULT_DURATION,
  position = 'inline',
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = 'No active notifications',
  emptyMessage = 'Trigger a notification or load a preset dataset to preview the queue.',
  ariaLabel = 'Notification stack',
  className = '',
}) {
  const placementClass = POSITION_CLASSES[position] || POSITION_CLASSES.inline;
  const isFloating = position !== 'inline';

  if (isLoading) {
    return (
      <section
        aria-label={ariaLabel}
        aria-busy="true"
        role="status"
        className={`${placementClass} ${className}`}
      >
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-900">Loading notifications…</p>
          <p className="mt-1 text-xs text-slate-600">
            Synchronizing notification queue and preparing status messages.
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section aria-label={ariaLabel} role="alert" className={`${placementClass} ${className}`}>
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-700">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-rose-950">
                Unable to load notifications
              </h3>
              <p className="mt-1 text-sm text-rose-900">{error}</p>
              {typeof onRetry === 'function' && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 inline-flex items-center rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-rose-700"
                >
                  Recover &amp; Clear Error
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (activeToasts.length === 0) {
    if (isFloating) {
      return null;
    }
    return (
      <section aria-label={ariaLabel} aria-live="polite" className={`${placementClass} ${className}`}>
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-6 py-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">{emptyTitle}</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600">{emptyMessage}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={ariaLabel}
      aria-live="polite"
      aria-relevant="additions removals"
      className={`${placementClass} ${className}`}
    >
      <ul className="flex flex-col gap-3" role="list">
        {activeToasts.map((toast) => (
          <li key={toast.id} className="list-none">
            <Toast
              id={toast.id}
              type={toast.type}
              title={toast.title}
              message={toast.message}
              duration={toast.duration !== undefined ? toast.duration : defaultDuration}
              dismissible={toast.dismissible}
              onDismiss={onDismiss}
            />
          </li>
        ))}
      </ul>

      {pendingCount > 0 && (
        <div
          role="status"
          className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-100/90 px-3.5 py-2 text-xs font-medium text-slate-700"
        >
          <span>Queue capacity reached — {pendingCount} more {pendingCount === 1 ? 'notification' : 'notifications'} waiting</span>
          <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
            +{pendingCount} queued
          </span>
        </div>
      )}
    </section>
  );
}

ToastContainer.propTypes = {
  activeToasts: PropTypes.arrayOf(ToastItemPropType).isRequired,
  pendingCount: PropTypes.number,
  onDismiss: PropTypes.func.isRequired,
  defaultDuration: PropTypes.number,
  position: PropTypes.oneOf(['inline', 'top-right', 'top-left', 'bottom-right', 'bottom-left']),
  isLoading: PropTypes.bool,
  error: PropTypes.string,
  onRetry: PropTypes.func,
  emptyTitle: PropTypes.string,
  emptyMessage: PropTypes.string,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
};

export default ToastContainer;
