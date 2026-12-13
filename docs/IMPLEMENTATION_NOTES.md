# Toast Manager — Implementation Notes

## 1. Project Architecture

The application follows a **two-layer separation of concerns**:

1. **Core Reusable Library (`src/components/ToastManager/` + `src/hooks/useToast.js`)**:
   Completely decoupled from any dashboard, layout, or mock dataset. Can be embedded inline inside a page or rendered as a fixed corner overlay (`top-right`, `top-left`, `bottom-right`, `bottom-left`).
2. **Testing & Demonstration Dashboard (`src/components/Dashboard/` + `src/data/`)**:
   A SaaS-style testbench wired to `mockToasts.js` plus a standalone `ReuseDatasetDemo` wired to `alternateMockToasts.js`.

## 2. Technologies Used

- **React 19 (JavaScript / JSX)** — component UI and Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`).
- **Vite** — fast ESM dev server and production bundler.
- **Tailwind CSS v4 (`@tailwindcss/vite`)** — clean utility-first SaaS styling, responsive grid, and keyframe animations.
- **PropTypes & JSDoc** — runtime prop validation and full IDE/source-level input documentation without TypeScript.
- **Node.js `node:test`** — zero-dependency unit testing for queue invariants and input sanitization.

## 3. Component Structure

- `toastUtils.js`: Pure functions (`validateToastInput`, `normalizeToast`, `sanitizeToastList`, `createQueueState`, `enqueueToastToQueue`, `dismissToastFromQueue`, `rebalanceQueue`, `clearQueueState`, `getQueueStats`) and `TOAST_TYPE_META` styling/ARIA mapping.
- `toastPropTypes.js`: Shared `ToastItemPropType` contract.
- `ToastIcons.jsx`: Accessible inline SVG icons (`aria-hidden="true"`).
- `Toast.jsx`: Individual notification card managing its own auto-dismiss timer, 150ms exit animation, duplicate-dismissal ref guard, `Escape` key dismissal, and timer cleanup on unmount.
- `ToastContainer.jsx`: Renders Loading, Error (with retry), Empty, or active Toast list plus pending queue overflow indicator.
- `ToastManager.jsx`: Public entry point supporting both controlled (`toasts` + `onDismiss`) and uncontrolled/standalone (`initialToasts` or `toasts` without `onDismiss`) modes while sanitizing malformed entries.
- `useToast.js`: Hook exposing `addToast`, `notifySuccess`, `notifyError`, `notifyWarning`, `notifyInfo`, `dismissToast`, `clearAll`, `loadBatch`, `simulateLoading`, `triggerErrorState`, `clearErrorState`, `stats`, and validation feedback.

## 4. Queue Management Approach

- **FIFO Ordering**: New valid notifications append to `active` if `active.length < maxVisible`, otherwise to `pending`.
- **Automatic Overflow Promotion**: Dismissing an active notification removes it idempotently and shifts the oldest item from `pending` into `active`.
- **Dynamic Rebalancing**: Changing `maxVisible` recalculates `active` and `pending` slices deterministically in `useMemo` without effect-triggered cascading renders.
- **Timer Safety**:
  - `dismissedRef` prevents duplicate `onDismiss` invocations when manual click and `setTimeout` race.
  - `onDismissRef` keeps the latest callback without resetting active countdown timers on parent re-renders.
  - Both `autoTimerRef` and `exitTimerRef` are cleared in `useEffect` cleanup on unmount.

## 5. Key Features

- Four semantic types (`success`, `error`, `warning`, `info`) with distinguishable icons, badges, colors, and progress bars.
- Configurable durations (2s, 4s, 6s, 10s, or persistent `0ms`) and configurable queue capacity (2–6).
- Real-time Queue Statistics and FIFO Queue Inspector showing active vs. pending order.
- Meaningful UI representations for Loading, Empty, Error, Normal, and Invalid Input states.
- Full keyboard accessibility (`Tab`, `Enter`/`Space` on close button, `Escape` on focused toast, visible `:focus-visible` outlines, and ARIA live regions).

## 6. Reusability

`<ToastManager />` accepts generic, documented props (`toasts`, `onDismiss`, `maxVisible`, `defaultDuration`, `position`, `isLoading`, `error`, `onRetry`) and never imports from `src/data/` or `src/components/Dashboard/`.

`src/components/Dashboard/ReuseDatasetDemo.jsx` proves reusability by mounting a second independent `<ToastManager />` instance backed by `src/data/alternateMockToasts.js` (an Order Fulfillment & DevOps domain) with a 3-item capacity, independent loading/error triggers, and zero modifications to `ToastManager`.

## 7. Testing Approach

1. **Automated Unit Tests (`tests/toastUtils.test.js`)**: Verifies input validation, malformed item filtering, FIFO enqueue/overflow/promotion, duplicate-dismissal idempotency, capacity rebalancing, queue clearing, and second-dataset compatibility.
2. **Static Verification**: `npm run lint` (`oxlint`) confirms zero errors and zero warnings; `npm run build` confirms clean production bundling.
3. **Interactive & Browser Testing**: Verified live in browser across desktop and mobile viewports: single/multiple notifications, all 4 types, manual and automatic dismissal, empty/loading/error states, invalid input rejection, keyboard navigation (`Tab`/`Escape`), second dataset reuse, and zero console/React errors.
