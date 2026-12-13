import { useState } from 'react';
import { ALTERNATE_EVENT_TRIGGERS, ALTERNATE_MOCK_TOASTS } from '../../data/alternateMockToasts.js';
import { useToast } from '../../hooks/useToast.js';
import { ToastManager } from '../ToastManager/ToastManager.jsx';

/**
 * Demonstrates independent reuse of the ToastManager component with a completely
 * separate mock dataset (E-Commerce & DevOps Fulfillment domain) and isolated state.
 *
 * @returns {JSX.Element} Independent component reuse showcase.
 */
export function ReuseDatasetDemo() {
  const [eventCursor, setEventCursor] = useState(0);

  const {
    toasts,
    stats,
    isLoading,
    errorState,
    addToast,
    dismissToast,
    clearAll,
    loadBatch,
    simulateLoading,
    triggerErrorState,
    clearErrorState,
  } = useToast({
    initialToasts: ALTERNATE_MOCK_TOASTS,
    maxVisible: 3,
    defaultDuration: 5000,
  });

  const handleTriggerAlternateEvent = () => {
    const template = ALTERNATE_EVENT_TRIGGERS[eventCursor % ALTERNATE_EVENT_TRIGGERS.length];
    addToast(template);
    setEventCursor((prev) => prev + 1);
  };

  return (
    <section
      aria-label="Component Reusability Demonstration"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            Independent Reuse Demo — Dataset #2
          </div>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">
            Order Fulfillment &amp; Deployment Pipeline
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            This section renders the exact same <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-800">&lt;ToastManager /&gt;</code> component
            with <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-800">alternateMockToasts.js</code> and a 3-slot capacity, with zero changes to the component source.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleTriggerAlternateEvent}
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Enqueue Pipeline Event
          </button>
          <button
            type="button"
            onClick={() => loadBatch(ALTERNATE_MOCK_TOASTS)}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            Reload Dataset #2
          </button>
          <button
            type="button"
            onClick={() =>
              simulateLoading({
                delayMs: 900,
                resultToasts: ALTERNATE_MOCK_TOASTS,
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            Test Loading
          </button>
          <button
            type="button"
            onClick={() =>
              triggerErrorState('Order webhook stream disconnected during mock polling.')
            }
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
          >
            Test Error
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={stats.totalCount === 0}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-600">
            <span>
              Active: <strong className="text-slate-900">{stats.activeCount}</strong> / 3 | Pending:{' '}
              <strong className="text-slate-900">{stats.pendingCount}</strong>
            </span>
            <span>Dataset: alternateMockToasts.js</span>
          </div>

          <ToastManager
            toasts={toasts}
            onDismiss={dismissToast}
            maxVisible={3}
            defaultDuration={5000}
            isLoading={isLoading}
            error={errorState}
            onRetry={clearErrorState}
            emptyTitle="All pipeline alerts cleared"
            emptyMessage="Click 'Enqueue Pipeline Event' or 'Reload Dataset #2' to reuse ToastManager with fulfillment events."
            ariaLabel="Order fulfillment notifications"
          />
        </div>

        <div className="lg:col-span-5">
          <div className="h-full rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              Reusable Integration Contract
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Any dataset conforming to the documented PropTypes shape (<code className="font-mono">id</code>, <code className="font-mono">type</code>, <code className="font-mono">message</code>, optional <code className="font-mono">title</code> and <code className="font-mono">duration</code>) works out of the box:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100">
{`<ToastManager
  toasts={toasts}
  onDismiss={dismissToast}
  maxVisible={3}
  defaultDuration={5000}
  isLoading={isLoading}
  error={errorState}
  onRetry={clearErrorState}
/>`}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReuseDatasetDemo;
