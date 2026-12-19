import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import QuickRangeOption from '../components/QuickRangeOption/QuickRangeOption.vue';
import MonthSwitcher from '../components/MonthSwitcher/MonthSwitcher.vue';
import { dateSelector as ds, periodRange as pr } from '../../../../tests/cases/DateTimeItems';

describe(pr.name, () => {
  it(pr.button, async () => {
    const { emitted } = render(QuickRangeOption, { props: { label: 'Last 7 days' } });
    const btn = screen.getByRole('button', { name: 'Last 7 days' });
    expect(btn).toHaveAttribute('type', 'button');
    await userEvent.click(btn);
    expect(emitted('click')).toHaveLength(1);
  });

  it(pr.pressed, async () => {
    const { rerender } = render(QuickRangeOption, { props: { label: 'Today' } });
    expect(screen.getByRole('button', { name: 'Today' })).not.toHaveAttribute('aria-pressed');
    await rerender({ state: 'active-brand' });
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    await rerender({ state: 'disabled' });
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

describe(ds.name, () => {
  it(ds.label, () => {
    render(MonthSwitcher, { slots: { default: 'March 2026' } });
    expect(screen.getByText('March 2026')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(ds.nav, async () => {
    const { emitted } = render(MonthSwitcher, {
      props: { leftIcon: true, rightIcon: true, previousLabel: 'Previous month', nextLabel: 'Next month' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(emitted('previous')).toHaveLength(1);
    expect(emitted('next')).toHaveLength(1);
  });

  it(ds.disabled, () => {
    render(MonthSwitcher, { props: { leftIcon: true, rightIcon: true, previousDisabled: true } });
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });
});

