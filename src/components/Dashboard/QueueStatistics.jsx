import PropTypes from 'prop-types';

/**
 * Displays live queue metrics and current Toast Manager operational state.
 *
 * @param {object} props - Component props.
 * @param {object} props.stats - Computed queue statistics.
 * @param {number} props.stats.totalCount - Total notifications currently in queue (active + pending).
 * @param {number} props.stats.activeCount - Currently visible active notifications.
 * @param {number} props.stats.pendingCount - Queued notifications waiting for an active slot.
 * @param {number} props.stats.totalAdded - Cumulative notifications enqueued this session.
 * @param {number} props.stats.totalDismissed - Cumulative notifications dismissed this session.
 * @param {number} props.maxVisible - Configured maximum active stack capacity.
 * @param {'normal'|'empty'|'loading'|'error'} props.uiState - Current UI state label.
 * @returns {JSX.Element} Statistics grid.
 */
export function QueueStatistics({ stats, maxVisible, uiState }) {
  const cards = [
    {
      label: 'Total Notifications',
      value: stats.totalCount,
      helper: `${stats.totalAdded} added / ${stats.totalDismissed} dismissed`,
      highlight: 'text-slate-900',
    },
    {
      label: 'Active Notifications',
      value: stats.activeCount,
      helper: `Capacity: ${stats.activeCount} of ${maxVisible} slots`,
      highlight: 'text-blue-900',
    },
    {
      label: 'Pending Queue',
      value: stats.pendingCount,
      helper:
        stats.pendingCount > 0
          ? 'Waiting in FIFO order'
          : 'No overflow notifications waiting',
      highlight: stats.pendingCount > 0 ? 'text-amber-700' : 'text-slate-900',
    },
    {
      label: 'Manager UI State',
      value: uiState.charAt(0).toUpperCase() + uiState.slice(1),
      helper:
        uiState === 'loading'
          ? 'Simulating async sync'
          : uiState === 'error'
          ? 'Error fallback active'
          : uiState === 'empty'
          ? 'Queue is idle'
          : 'Displaying active stack',
      highlight:
        uiState === 'error'
          ? 'text-rose-700'
          : uiState === 'loading'
          ? 'text-sky-700'
          : 'text-emerald-700',
    },
  ];

  return (
    <section aria-label="Queue statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {card.label}
          </p>
          <p className={`mt-2 text-2xl font-bold tracking-tight ${card.highlight}`}>
            {card.value}
          </p>
          <p className="mt-1 text-xs text-slate-600">{card.helper}</p>
        </div>
      ))}
    </section>
  );
}

QueueStatistics.propTypes = {
  stats: PropTypes.shape({
    totalCount: PropTypes.number.isRequired,
    activeCount: PropTypes.number.isRequired,
    pendingCount: PropTypes.number.isRequired,
    totalAdded: PropTypes.number.isRequired,
    totalDismissed: PropTypes.number.isRequired,
  }).isRequired,
  maxVisible: PropTypes.number.isRequired,
  uiState: PropTypes.oneOf(['normal', 'empty', 'loading', 'error']).isRequired,
};

export default QueueStatistics;
