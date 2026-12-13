# Toast Manager — Presentation Deck Outline

Use this 9-slide structure for the PowerPoint submission (`Toast_Manager_Presentation.pptx`).

---

## Slide 1: Title Slide
- **Title**: Toast Manager — Reusable Notification Queue System
- **Subtitle**: Frontend Development Technical Assessment (React.js, JavaScript, Tailwind CSS)
- **Key Highlights**: Standalone Component • FIFO Queue • Accessible • Zero TypeScript

## Slide 2: Problem & Objectives
- **Goal**: Build a standalone, reusable Toast Notification Manager in pure React.js (ES6+/JSX).
- **Core Capabilities**:
  - Queue, display, and dismiss multiple notifications in FIFO order.
  - Support 4 semantic types: Success, Error, Warning, Info.
  - Handle Loading, Empty, Error, and Invalid Input states gracefully.
  - Meet WCAG-aligned keyboard and screen-reader accessibility standards.

## Slide 3: Technology Stack & Constraints
- **Frontend**: React 19 (Hooks), ES6+ JavaScript, JSX, Vite
- **Styling**: Tailwind CSS v4 (clean light SaaS UI, keyframe transitions)
- **Documentation & Contracts**: PropTypes + JSDoc (zero TypeScript / `.ts` / `.tsx`)
- **Testing & Tooling**: Node.js `node:test`, `oxlint`, Git

## Slide 4: Architecture Overview
- **Separation of Concerns**:
  - `components/ToastManager/` — Self-contained, dataset-agnostic UI + `toastUtils.js` queue engine
  - `hooks/useToast.js` — Reusable React state & simulation hook
  - `components/Dashboard/` — Interactive testbench & FIFO Queue Inspector
  - `data/` — Two independent mock datasets (`mockToasts.js` & `alternateMockToasts.js`)

## Slide 5: FIFO Queue & Timer Lifecycle
- **Queue Flow**:
  - `active` stack holds up to `maxVisible` items; overflow waits in `pending`.
  - Dismissing an active toast promotes `pending[0]` in strict FIFO order.
- **Reliability Guards**:
  - `dismissedRef` prevents duplicate dismissal races.
  - `onDismissRef` prevents parent re-renders from resetting countdown timers.
  - `useEffect` cleanup clears both auto-dismiss and exit-animation timers on unmount.

## Slide 6: UI States & Edge-Case Handling
- **Normal State**: Organized vertical stack with type icon, badge, countdown bar, and close button.
- **Empty State**: Informative fallback card when queue has zero active items.
- **Loading State**: Accessible `aria-busy="true"` spinner state during async simulation.
- **Error State**: `role="alert"` fallback card with recovery action (`onRetry`).
- **Invalid Inputs**: `validateToastInput` rejects empty messages, invalid types, or negative durations safely without crashes.

## Slide 7: Accessibility & Responsive Design
- `aria-live="polite"` container with semantic `role="status"` (Info/Success) and `role="alert"` (Warning/Error).
- Descriptive `aria-label` on every dismiss button.
- Visible `:focus-visible` rings, `Tab` focusability, and `Escape` key dismissal.
- Responsive 12-column SaaS layout adapting cleanly from desktop to mobile.

## Slide 8: Component Reusability Proof
- **Dataset #1 (`mockToasts.js`)**: SaaS Workspace notifications inside main Dashboard.
- **Dataset #2 (`alternateMockToasts.js`)**: Order Fulfillment & DevOps Pipeline notifications in `ReuseDatasetDemo`.
- Both render the **exact same `<ToastManager />` component** with isolated state and zero internal edits.

## Slide 9: Testing, Results & Conclusion
- **Unit Tests**: `tests/toastUtils.test.js` covering validation, FIFO queuing, promotion, and idempotent dismissal.
- **Static Checks**: `oxlint` (0 errors, 0 warnings) and `vite build` production bundle.
- **Browser Verification**: Tested all triggers, timers, states, keyboard flows, and responsive viewports with 0 console errors.
