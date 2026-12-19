import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it, vi } from 'vitest';
import BlockBodyState from '../components/blocks/state/BlockBodyState/BlockBodyState.vue';
import { blockBodyState as c } from '../../../../tests/cases/BlockBodyState';

describe('BlockBodyState', () => {
  it(c.loading, () => {
    const { container } = render(BlockBodyState, { props: { state: 'loading', rows: 4, emptyTitle: 'Nothing' } });
    expect(container.querySelector('[data-state="loading"]')).not.toBeNull();
    expect(screen.queryByText('Nothing')).toBeNull();
  });

  it(c.empty, () => {
    render(BlockBodyState, { props: { state: 'empty', illustration: 'inbox-filled-floor', emptyTitle: 'Nothing needs you', emptyText: 'Anything that needs an answer shows up here.' } });
    expect(screen.getByText('Nothing needs you')).toBeInTheDocument();
    expect(screen.getByText('Anything that needs an answer shows up here.')).toBeInTheDocument();
  });

  it(c.error, async () => {
    const onRetry = vi.fn();
    render(BlockBodyState, { props: { state: 'error', emptyTitle: 'Nothing', onRetry } });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/couldn.t load/i)).toBeInTheDocument();
    await fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it(c.errorCopy, () => {
    render(BlockBodyState, { props: { state: 'error', emptyTitle: 'Nothing', errorTitle: 'Run failed', errorText: 'Try again later.', retryable: false } });
    expect(screen.getByText('Run failed')).toBeInTheDocument();
    expect(screen.getByText('Try again later.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });
});
