import PropTypes from 'prop-types';
import { DURATION_PRESETS } from '../../data/mockToasts.js';
import { TOAST_TYPES, VALID_TOAST_TYPES } from '../ToastManager/toastUtils.js';

/**
 * Interactive control panel for triggering notifications, configuring message/duration/capacity,
 * and demonstrating loading, error, empty, and invalid-input states.
 *
 * @param {object} props - Component props.
 * @param {function(string): void} props.onTriggerType - Fires a preset toast for the given type.
 * @param {function(): void} props.onTriggerBurst - Enqueues 6 notifications to test FIFO queueing.
 * @param {function(): void} props.onLoadMockPreset - Loads the primary mock dataset.
 * @param {function(): void} props.onClearAll - Clears all active and pending notifications.
 * @param {function(): void} props.onSimulateLoading - Triggers a mock loading transition.
 * @param {function(): void} props.onTriggerErrorState - Triggers the mock error UI state.
 * @param {function(): void} props.onTestInvalidInput - Demonstrates safe invalid-input rejection.
 * @param {function(object): void} props.onCustomSubmit - Submits the custom message form.
 * @param {string} props.customType - Selected custom toast type.
 * @param {function(string): void} props.onCustomTypeChange - Updates custom toast type.
 * @param {string} props.customTitle - Optional custom toast title.
 * @param {function(string): void} props.onCustomTitleChange - Updates custom toast title.
 * @param {string} props.customMessage - Custom toast message body.
 * @param {function(string): void} props.onCustomMessageChange - Updates custom toast message.
 * @param {number} props.duration - Configured notification duration in ms.
 * @param {function(number): void} props.onDurationChange - Updates duration in ms.
 * @param {number} props.maxVisible - Configured active stack capacity.
 * @param {function(number): void} props.onMaxVisibleChange - Updates stack capacity.
 * @param {boolean} props.isFloatingPreview - Whether floating corner preview is also active.
 * @param {function(boolean): void} props.onToggleFloatingPreview - Toggles floating overlay preview.
 * @param {string|null} props.validationError - Last validation error message from invalid input.
 * @param {function(): void} props.onClearValidationError - Dismisses the validation alert.
 * @param {boolean} props.hasActiveOrPending - Whether any notifications currently exist.
 * @returns {JSX.Element} Dashboard controls panel.
 */
export function NotificationControls({
  onTriggerType,
  onTriggerBurst,
  onLoadMockPreset,
  onClearAll,
  onSimulateLoading,
  onTriggerErrorState,
  onTestInvalidInput,
  onCustomSubmit,
  customType,
  onCustomTypeChange,
  customTitle,
  onCustomTitleChange,
  customMessage,
  onCustomMessageChange,
  duration,
  onDurationChange,
  maxVisible,
  onMaxVisibleChange,
  isFloatingPreview,
  onToggleFloatingPreview,
  validationError,
  onClearValidationError,
  hasActiveOrPending,
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    onCustomSubmit({
      type: customType,
      title: customTitle,
      message: customMessage,
      duration,
    });
  };

  return (
    <div className="space-y-6">
      {/* Quick Notification Triggers */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Notification Controls</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Trigger individual notification types or test multi-item queue bursts.
            </p>
          </div>
          <button
            type="button"
            onClick={onClearAll}
            disabled={!hasActiveOrPending}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear Queue
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => onTriggerType(TOAST_TYPES.SUCCESS)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-800"
          >
            Success
          </button>
          <button
            type="button"
            onClick={() => onTriggerType(TOAST_TYPES.ERROR)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-700 bg-rose-700 px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-rose-800"
          >
            Error
          </button>
          <button
            type="button"
            onClick={() => onTriggerType(TOAST_TYPES.WARNING)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-600 bg-amber-500 px-3 py-2.5 text-sm font-semibold text-slate-950 shadow-xs transition-colors hover:bg-amber-600"
          >
            Warning
          </button>
          <button
            type="button"
            onClick={() => onTriggerType(TOAST_TYPES.INFO)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-sky-700 bg-sky-700 px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sky-800"
          >
            Info
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onTriggerBurst}
            className="rounded-lg border border-slate-300 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Burst 6 Notifications
          </button>
          <button
            type="button"
            onClick={onLoadMockPreset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            Load Mock Dataset (7)
          </button>
        </div>
      </section>

      {/* Configuration & Custom Message Testing */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Configuration &amp; Custom Message</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Customize duration, active stack capacity, and test custom notification payloads.
        </p>

        <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="toast-duration-select" className="block text-xs font-semibold text-slate-800">
                Auto-Dismiss Duration
              </label>
              <select
                id="toast-duration-select"
                value={duration}
                onChange={(e) => onDurationChange(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {DURATION_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="toast-capacity-select" className="block text-xs font-semibold text-slate-800">
                Active Queue Capacity
              </label>
              <select
                id="toast-capacity-select"
                value={maxVisible}
                onChange={(e) => onMaxVisibleChange(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {[2, 3, 4, 5, 6].map((cap) => (
                  <option key={cap} value={cap}>
                    {cap} visible notifications
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-toast-type" className="block text-xs font-semibold text-slate-800">
                Custom Notification Type
              </label>
              <select
                id="custom-toast-type"
                value={customType}
                onChange={(e) => onCustomTypeChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 capitalize"
              >
                {VALID_TOAST_TYPES.map((typeValue) => (
                  <option key={typeValue} value={typeValue}>
                    {typeValue}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="custom-toast-title" className="block text-xs font-semibold text-slate-800">
                Optional Title
              </label>
              <input
                id="custom-toast-title"
                type="text"
                value={customTitle}
                onChange={(e) => onCustomTitleChange(e.target.value)}
                placeholder="e.g. Deployment Complete"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="custom-toast-message" className="block text-xs font-semibold text-slate-800">
              Notification Message
            </label>
            <input
              id="custom-toast-message"
              type="text"
              value={customMessage}
              onChange={(e) => onCustomMessageChange(e.target.value)}
              placeholder="Enter a custom notification message..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={isFloatingPreview}
                onChange={(e) => onToggleFloatingPreview(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              Mirror in floating top-right overlay
            </label>

            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Send Custom Toast
            </button>
          </div>
        </form>

        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
          >
            <div>
              <span className="font-semibold">Input Validation Handled: </span>
              <span>{validationError}</span>
            </div>
            <button
              type="button"
              onClick={onClearValidationError}
              aria-label="Dismiss input validation message"
              className="shrink-0 font-semibold text-amber-900 underline hover:text-amber-950"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* UI State & Edge-Case Demonstrations */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">State &amp; Edge-Case Demonstrations</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Simulate asynchronous loading, error fallback, empty state, and invalid payload safety.
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onSimulateLoading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            Simulate Loading State
          </button>
          <button
            type="button"
            onClick={onTriggerErrorState}
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
          >
            Simulate Error State
          </button>
          <button
            type="button"
            onClick={onTestInvalidInput}
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100"
          >
            Test Invalid Input
          </button>
        </div>
      </section>
    </div>
  );
}

NotificationControls.propTypes = {
  onTriggerType: PropTypes.func.isRequired,
  onTriggerBurst: PropTypes.func.isRequired,
  onLoadMockPreset: PropTypes.func.isRequired,
  onClearAll: PropTypes.func.isRequired,
  onSimulateLoading: PropTypes.func.isRequired,
  onTriggerErrorState: PropTypes.func.isRequired,
  onTestInvalidInput: PropTypes.func.isRequired,
  onCustomSubmit: PropTypes.func.isRequired,
  customType: PropTypes.oneOf(VALID_TOAST_TYPES).isRequired,
  onCustomTypeChange: PropTypes.func.isRequired,
  customTitle: PropTypes.string.isRequired,
  onCustomTitleChange: PropTypes.func.isRequired,
  customMessage: PropTypes.string.isRequired,
  onCustomMessageChange: PropTypes.func.isRequired,
  duration: PropTypes.number.isRequired,
  onDurationChange: PropTypes.func.isRequired,
  maxVisible: PropTypes.number.isRequired,
  onMaxVisibleChange: PropTypes.func.isRequired,
  isFloatingPreview: PropTypes.bool.isRequired,
  onToggleFloatingPreview: PropTypes.func.isRequired,
  validationError: PropTypes.string,
  onClearValidationError: PropTypes.func.isRequired,
  hasActiveOrPending: PropTypes.bool.isRequired,
};

export default NotificationControls;
