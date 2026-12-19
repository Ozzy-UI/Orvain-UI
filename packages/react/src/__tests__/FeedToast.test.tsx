import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FeedToast } from '../components/blocks/activityFeed/FeedParts/FeedToast';
import { FeedEmpty } from '../components/blocks/activityFeed/FeedParts/FeedEmpty';

describe('FeedToast', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it('sits in the flow, folds shut after its time and then reports done', () => {
    const onDone = vi.fn();
    const { container } = render(<FeedToast message="Link copied" ms={1000} onDone={onDone} />);
    expect(screen.getByRole('status')).toHaveTextContent('Link copied');
    // in the flow: no absolute placement on the chip itself, it lives in a Fold row
    expect(container.querySelector('[data-open]')).toBeNull();
    act(() => void vi.advanceTimersByTime(50));
    expect(container.querySelector('[data-open]')).not.toBeNull();
    act(() => void vi.advanceTimersByTime(1000));
    expect(container.querySelector('[data-open]')).toBeNull();
    act(() => void vi.advanceTimersByTime(500));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('an action runs its handler and dismisses the toast', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onView = vi.fn();
    const onDone = vi.fn();
    render(<FeedToast message="Saved" ms={10000} actions={[{ label: 'View', onClick: onView }]} onDone={onDone} />);
    await user.click(screen.getByRole('button', { name: 'View' }));
    expect(onView).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(500));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe('FeedEmpty', () => {
  it('Retry shows a loading state on the button until the block leaves error', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<FeedEmpty state="error" onRetry={onRetry} />);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /Retry/ })).toHaveAttribute('aria-busy', 'true');
    rerender(<FeedEmpty state="loading" onRetry={onRetry} />);
    expect(screen.queryByRole('button', { name: /Retry/ })).toBeNull();
  });
});
