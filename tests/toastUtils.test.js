import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_DURATION,
  TOAST_TYPES,
  clearQueueState,
  createQueueState,
  dismissToastFromQueue,
  enqueueToastToQueue,
  getQueueStats,
  normalizeToast,
  rebalanceQueue,
  sanitizeToastList,
  validateToastInput,
} from '../src/components/ToastManager/toastUtils.js';

describe('toastUtils - validation & normalization', () => {
  it('accepts valid notification inputs across all 4 supported types', () => {
    for (const type of Object.values(TOAST_TYPES)) {
      const result = validateToastInput({
        id: `id-${type}`,
        type,
        title: 'Notice',
        message: 'Sample message',
        duration: 3000,
      });
      assert.equal(result.valid, true);
      assert.equal(result.error, null);
    }
  });

  it('rejects invalid inputs safely without throwing', () => {
    assert.equal(validateToastInput(null).valid, false);
    assert.equal(validateToastInput([]).valid, false);
    assert.equal(validateToastInput({ type: 'success', message: '   ' }).valid, false);
    assert.equal(validateToastInput({ type: 'unknown', message: 'Hi' }).valid, false);
    assert.equal(validateToastInput({ type: 'info', message: 'Hi', duration: -100 }).valid, false);
    assert.equal(validateToastInput({ type: 'info', message: 'Hi', duration: Number.NaN }).valid, false);
    assert.equal(validateToastInput({ type: 'info', message: 'Hi', id: '  ' }).valid, false);
  });

  it('normalizes valid inputs with defaults and filters invalid items from arrays', () => {
    const normalized = normalizeToast({ message: '  Saved!  ' });
    assert.ok(normalized);
    assert.equal(normalized.type, TOAST_TYPES.INFO);
    assert.equal(normalized.message, 'Saved!');
    assert.equal(normalized.duration, DEFAULT_DURATION);
    assert.ok(normalized.id.startsWith('toast-'));

    const { validToasts, invalidCount } = sanitizeToastList([
      { id: 'a', type: 'success', message: 'First' },
      { id: 'a', type: 'info', message: 'Duplicate ID should be skipped' },
      { type: 'invalid-type', message: 'Bad type' },
      { type: 'warning', message: '   ' },
      { id: 'b', type: 'error', message: 'Second valid' },
    ]);

    assert.equal(validToasts.length, 2);
    assert.equal(invalidCount, 3);
    assert.deepEqual(
      validToasts.map((t) => t.id),
      ['a', 'b']
    );
  });
});

describe('toastUtils - FIFO queue management & dismissal', () => {
  it('enqueues multiple toasts in FIFO order and respects maxVisible capacity', () => {
    let state = createQueueState([], 3, 4000);

    for (let i = 1; i <= 5; i += 1) {
      const outcome = enqueueToastToQueue(
        state,
        { id: `t-${i}`, type: TOAST_TYPES.INFO, message: `Message ${i}` },
        { maxVisible: 3, defaultDuration: 4000 }
      );
      assert.equal(outcome.error, null);
      state = outcome.nextState;
    }

    const stats = getQueueStats(state);
    assert.equal(stats.totalCount, 5);
    assert.equal(stats.activeCount, 3);
    assert.equal(stats.pendingCount, 2);
    assert.deepEqual(
      state.active.map((t) => t.id),
      ['t-1', 't-2', 't-3']
    );
    assert.deepEqual(
      state.pending.map((t) => t.id),
      ['t-4', 't-5']
    );
  });

  it('promotes pending items in FIFO order on dismissal and prevents duplicate dismissal', () => {
    let state = createQueueState(
      [
        { id: 't-1', type: TOAST_TYPES.SUCCESS, message: 'One' },
        { id: 't-2', type: TOAST_TYPES.WARNING, message: 'Two' },
        { id: 't-3', type: TOAST_TYPES.ERROR, message: 'Three' },
        { id: 't-4', type: TOAST_TYPES.INFO, message: 'Four' },
      ],
      2,
      4000
    );

    state = dismissToastFromQueue(state, 't-1', 2);
    assert.deepEqual(
      state.active.map((t) => t.id),
      ['t-2', 't-3']
    );
    assert.deepEqual(
      state.pending.map((t) => t.id),
      ['t-4']
    );
    assert.equal(state.totalDismissed, 1);

    // Duplicate dismissal of already dismissed ID is a safe no-op
    const afterDuplicate = dismissToastFromQueue(state, 't-1', 2);
    assert.equal(afterDuplicate, state);
    assert.equal(afterDuplicate.totalDismissed, 1);
  });

  it('rebalances active and pending queues cleanly when capacity changes or queue is cleared', () => {
    let state = createQueueState(
      [
        { id: '1', type: TOAST_TYPES.INFO, message: 'A' },
        { id: '2', type: TOAST_TYPES.INFO, message: 'B' },
        { id: '3', type: TOAST_TYPES.INFO, message: 'C' },
        { id: '4', type: TOAST_TYPES.INFO, message: 'D' },
      ],
      2,
      4000
    );

    state = rebalanceQueue(state, 3);
    assert.deepEqual(
      state.active.map((t) => t.id),
      ['1', '2', '3']
    );
    assert.deepEqual(
      state.pending.map((t) => t.id),
      ['4']
    );

    state = clearQueueState(state);
    assert.equal(state.active.length, 0);
    assert.equal(state.pending.length, 0);
    assert.equal(state.totalDismissed, 4);
  });

  it('works identically with a second independent mock dataset', () => {
    const alternateDataset = [
      { id: 'order-1', type: TOAST_TYPES.SUCCESS, title: 'Paid', message: 'Order confirmed', duration: 0 },
      { id: 'order-2', type: TOAST_TYPES.ERROR, title: 'Webhook', message: 'Timeout', duration: 0 },
    ];
    const state = createQueueState(alternateDataset, 5, 5000);
    assert.equal(state.active.length, 2);
    assert.equal(state.active[0].title, 'Paid');
    assert.equal(state.active[1].type, TOAST_TYPES.ERROR);
  });
});
