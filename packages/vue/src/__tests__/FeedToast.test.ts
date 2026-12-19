import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FeedToast from '../components/blocks/activityFeed/FeedParts/FeedToast.vue';
import FeedEmpty from '../components/blocks/activityFeed/FeedParts/FeedEmpty.vue';

describe('FeedToast', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it('sits in the flow, folds shut after its time and then reports done', async () => {
    const { container, emitted } = render(FeedToast, { props: { message: 'Link copied', ms: 1000 } });
    expect(screen.getByRole('status')).toHaveTextContent('Link copied');
    expect(container.querySelector('[data-open]')).toBeNull();
    await vi.advanceTimersByTimeAsync(50);
    expect(container.querySelector('[data-open]')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1000);
    expect(container.querySelector('[data-open]')).toBeNull();
    await vi.advanceTimersByTimeAsync(500);
    expect(emitted().done).toHaveLength(1);
  });

  it('an action runs its handler and dismisses the toast', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onView = vi.fn();
    const { emitted } = render(FeedToast, { props: { message: 'Saved', ms: 10000, actions: [{ label: 'View', onClick: onView }] } });
    await user.click(screen.getByRole('button', { name: 'View' }));
    expect(onView).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(500);
    expect(emitted().done).toHaveLength(1);
  });
});

describe('FeedEmpty', () => {
  it('Retry shows a loading state on the button until the block leaves error', async () => {
    const user = userEvent.setup();
    const { rerender, emitted } = render(FeedEmpty, { props: { state: 'error' } });
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(emitted().retry).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Retry/ })).toHaveAttribute('aria-busy', 'true');
    await rerender({ state: 'loading' });
    expect(screen.queryByRole('button', { name: /Retry/ })).toBeNull();
  });
});
