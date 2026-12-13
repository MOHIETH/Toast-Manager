import { useState } from 'react';
import { DEFAULT_TYPE_TEMPLATES, MOCK_TOAST_PRESET } from '../../data/mockToasts.js';
import { useToast } from '../../hooks/useToast.js';
import { ToastManager } from '../ToastManager/ToastManager.jsx';
import { DEFAULT_DURATION, DEFAULT_MAX_VISIBLE, TOAST_TYPES } from '../ToastManager/toastUtils.js';
import { NotificationControls } from './NotificationControls.jsx';
import { QueueStatistics } from './QueueStatistics.jsx';
import { ReuseDatasetDemo } from './ReuseDatasetDemo.jsx';

/**
 * Main SaaS testing dashboard for demonstrating and verifying the standalone ToastManager component.
 *
 * @returns {JSX.Element} Complete Dashboard layout.
 */
export function Dashboard() {
  const [duration, setDuration] = useState(DEFAULT_DURATION);
  const [maxVisible, setMaxVisible] = useState(DEFAULT_MAX_VISIBLE);
  const [customType, setCustomType] = useState(TOAST_TYPES.INFO);
  const [customTitle, setCustomTitle] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [isFloatingPreview, setIsFloatingPreview] = useState(false);

  const {
    toasts,
    activeToasts,
    pendingToasts,
    stats,
    isLoading,
    errorState,
    lastValidationError,
    addToast,
    dismissToast,
    clearAll,
    loadBatch,
    simulateLoading,
    triggerErrorState,
    clearErrorState,
    clearValidationError,
  } = useToast({
    initialToasts: [],
    maxVisible,
    defaultDuration: duration,
  });

  const uiState = isLoading
    ? 'loading'
    : errorState
      ? 'error'
      : stats.totalCount === 0
        ? 'empty'
        : 'normal';

  const handleTriggerType = (type) => {
    const template = DEFAULT_TYPE_TEMPLATES[type] || DEFAULT_TYPE_TEMPLATES[TOAST_TYPES.INFO];
    addToast({
      type,
      title: template.title,
      message: template.message,
      duration,
    });
  };

  const handleTriggerBurst = () => {
    const typesOrder = [
      TOAST_TYPES.SUCCESS,
      TOAST_TYPES.INFO,
      TOAST_TYPES.WARNING,
      TOAST_TYPES.ERROR,
      TOAST_TYPES.SUCCESS,
      TOAST_TYPES.INFO,
    ];

    typesOrder.forEach((type, index) => {
      const template = DEFAULT_TYPE_TEMPLATES[type];
      addToast({
        type,
        title: `${template.title} #${index + 1}`,
        message: `${template.message} (Queued burst item ${index + 1} of 6)`,
        duration,
      });
    });
  };

  const handleCustomSubmit = (payload) => {
    const result = addToast(payload);
    if (result.ok) {
      setCustomTitle('');
      setCustomMessage('');
    }
  };

  const handleTestInvalidInput = () => {
    // Deliberately pass an invalid payload to prove safe validation without crashes
    addToast({
      type: 'critical-unknown',
      message: '   ',
      duration: -500,
    });
  };

  const statusPillMap = {
    empty: {
      text: 'Queue Idle (Empty)',
      classes: 'border-slate-200 bg-slate-100 text-slate-700',
    },
    normal: {
      text: `Active (${stats.activeCount}) · Pending (${stats.pendingCount})`,
      classes: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    },
    loading: {
      text: 'Loading Queue…',
      classes: 'border-sky-200 bg-sky-50 text-sky-800',
    },
    error: {
      text: 'Error State Active',
      classes: 'border-rose-200 bg-rose-50 text-rose-800',
    },
  };

  const statusPill = statusPillMap[uiState];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white shadow-xs">
                TM
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">Toast Manager</h1>
                <p className="text-sm text-slate-600">
                  Standalone FIFO notification queue, timer lifecycle, and accessibility testbench.
                </p>
              </div>
            </div>
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center self-start rounded-full border px-3 py-1 text-xs font-semibold sm:self-auto ${statusPill.classes}`}
          >
            {statusPill.text}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Queue Statistics */}
        <QueueStatistics stats={stats} maxVisible={maxVisible} uiState={uiState} />

        {/* Primary Dashboard Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls & Configuration */}
          <div className="lg:col-span-6">
            <NotificationControls
              onTriggerType={handleTriggerType}
              onTriggerBurst={handleTriggerBurst}
              onLoadMockPreset={() => loadBatch(MOCK_TOAST_PRESET)}
              onClearAll={clearAll}
              onSimulateLoading={() =>
                simulateLoading({
                  delayMs: 1200,
                  resultToasts: MOCK_TOAST_PRESET,
                })
              }
              onTriggerErrorState={() =>
                triggerErrorState('Simulated network failure while fetching notification feed.')
              }
              onTestInvalidInput={handleTestInvalidInput}
              onCustomSubmit={handleCustomSubmit}
              customType={customType}
              onCustomTypeChange={setCustomType}
              customTitle={customTitle}
              onCustomTitleChange={setCustomTitle}
              customMessage={customMessage}
              onCustomMessageChange={setCustomMessage}
              duration={duration}
              onDurationChange={setDuration}
              maxVisible={maxVisible}
              onMaxVisibleChange={setMaxVisible}
              isFloatingPreview={isFloatingPreview}
              onToggleFloatingPreview={setIsFloatingPreview}
              validationError={lastValidationError}
              onClearValidationError={clearValidationError}
              hasActiveOrPending={stats.totalCount > 0}
            />
          </div>

          {/* Toast Preview Area & Live Queue Inspector */}
          <div className="space-y-6 lg:col-span-6">
            <section
              aria-label="Toast preview area"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Toast Preview Area</h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Press <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">Tab</kbd> to focus a toast and <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">Esc</kbd> or its close button to dismiss.
                  </p>
                </div>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  Stack Limit: {maxVisible}
                </span>
              </div>

              <ToastManager
                toasts={toasts}
                onDismiss={dismissToast}
                maxVisible={maxVisible}
                defaultDuration={duration}
                position="inline"
                isLoading={isLoading}
                error={errorState}
                onRetry={clearErrorState}
                emptyTitle="No active notifications"
                emptyMessage="Click Success, Error, Warning, or Info on the left to enqueue notifications."
                ariaLabel="Primary toast notification preview"
              />
            </section>

            {/* FIFO Queue Order Inspector */}
            <section
              aria-label="Queue order inspector"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <h2 className="text-sm font-semibold text-slate-900">FIFO Queue Inspector</h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Shows active notifications and queued overflow items waiting for promotion.
              </p>

              {stats.totalCount === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Queue is currently empty.</p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                      Active Stack ({activeToasts.length})
                    </p>
                    <ol className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {activeToasts.map((item, idx) => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                          <span className="truncate font-medium">
                            {idx + 1}. [{item.type}] {item.title || item.message}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                      Pending Overflow ({pendingToasts.length})
                    </p>
                    {pendingToasts.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-500">None waiting.</p>
                    ) : (
                      <ol className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {pendingToasts.map((item, idx) => (
                          <li key={item.id} className="truncate font-medium">
                            {idx + 1}. [{item.type}] {item.title || item.message}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Independent Reusability Demo with Alternate Dataset */}
        <ReuseDatasetDemo />
      </main>

      {/* Optional Floating Overlay Mirror */}
      {isFloatingPreview && (
        <ToastManager
          toasts={toasts}
          onDismiss={dismissToast}
          maxVisible={maxVisible}
          defaultDuration={duration}
          position="top-right"
          ariaLabel="Floating corner toast preview"
        />
      )}
    </div>
  );
}

export default Dashboard;
