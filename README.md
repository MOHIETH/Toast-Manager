# Toast Manager — Standalone React Notification System

A production-quality, standalone **Toast Manager** prototype built with **React.js (JavaScript/JSX)**, **Tailwind CSS**, **Vite**, **PropTypes**, and **JSDoc** — zero TypeScript and zero backend dependencies.

## Features

- **FIFO Notification Queue**: Maintains ordered `active` and `pending` notification queues with configurable active capacity (`maxVisible`) and automatic overflow promotion.
- **Four Semantic Notification Types**: `success`, `error`, `warning`, and `info`, each with distinct colors, badges, ARIA roles, and accessible SVG icons.
- **Auto-Dismiss & Manual Dismissal**: Configurable per-toast durations (`0` for persistent manual-only toasts), countdown progress indicator, duplicate-dismissal guards, and complete timer cleanup on unmount.
- **Standalone & Reusable**: `<ToastManager />` works independently of any dashboard or dataset — proven via a second live **Order Fulfillment & Deployment Pipeline** dataset (`src/data/alternateMockToasts.js`).
- **All UI States Covered**: Normal stack, empty state, simulated loading state, error fallback state with recovery, and invalid-input validation handling.
- **Accessibility First**: Live regions (`aria-live="polite"`, `role="status"` / `role="alert"`), descriptive `aria-label` close buttons, visible `:focus-visible` keyboard rings, and `Escape`-to-dismiss keyboard support.

## Project Structure

```text
src/
|-- components/
|   |-- ToastManager/
|   |   |-- ToastManager.jsx      # Standalone reusable public component
|   |   |-- ToastContainer.jsx    # Stack layout + loading/error/empty UI states
|   |   |-- Toast.jsx             # Individual toast item with timer & a11y lifecycle
|   |   |-- ToastIcons.jsx        # Accessible inline SVG icons
|   |   |-- toastPropTypes.js     # Shared PropTypes definitions
|   |   |-- toastUtils.js         # Validation, normalization & pure FIFO queue logic
|   |
|   |-- Dashboard/
|       |-- Dashboard.jsx         # SaaS testing dashboard & FIFO queue inspector
|       |-- NotificationControls.jsx
|       |-- QueueStatistics.jsx
|       |-- ReuseDatasetDemo.jsx  # Secondary independent dataset integration
|
|-- data/
|   |-- mockToasts.js             # Primary SaaS workspace mock dataset
|   |-- alternateMockToasts.js    # Secondary fulfillment/DevOps mock dataset
|
|-- hooks/
|   |-- useToast.js               # Reusable React hook for queue & UI state management
|
|-- App.jsx
|-- main.jsx
|-- index.css
tests/
|-- toastUtils.test.js            # Unit tests using Node built-in test runner
docs/
|-- IMPLEMENTATION_NOTES.md       # Architecture & submission notes
|-- PRESENTATION_DECK.md          # Slide-by-slide presentation guide
```

## Getting Started

```bash
npm install
npm run dev
```

## Verification Scripts

```bash
npm test       # Runs pure queue/validation unit tests (node:test)
npm run lint   # Runs oxlint static analysis
npm run build  # Builds production bundle via Vite
```

## Reusable Component API (`<ToastManager />`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `toasts` | `Array<ToastItem>` | `undefined` | Controlled list of queued toast items |
| `initialToasts` | `Array<ToastItem>` | `[]` | Initial seed items when used uncontrolled |
| `onDismiss` | `(id: string) => void` | `undefined` | Dismiss callback (optional in standalone mode) |
| `maxVisible` | `number` | `5` | Max simultaneously visible active toasts |
| `defaultDuration` | `number` | `4000` | Default auto-dismiss duration in ms (`0` = persistent) |
| `position` | `'inline' \| 'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left'` | `'inline'` | Stack placement |
| `isLoading` | `boolean` | `false` | Displays loading state UI |
| `error` | `string \| null` | `null` | Displays error state UI |
| `onRetry` | `() => void` | `undefined` | Optional recovery callback in error state |

Each `ToastItem` supports: `id` (string, required), `type` (`'success' | 'error' | 'warning' | 'info'`, required), `message` (string, required), `title` (string, optional), `duration` (number, optional), and `dismissible` (boolean, optional).

## Publishing to GitHub

```bash
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```
