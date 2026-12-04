import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { QuickRangeOption } from '../components/QuickRangeOption';
import { MonthSwitcher } from '../components/MonthSwitcher';
import { dateSelector as ds, periodRange as pr } from '../../../../tests/cases/DateTimeItems';

describe(pr.name, () => {
  it(pr.button, async () => {
    const onClick = vi.fn();
    render(<QuickRangeOption onClick={onClick}>Last 7 days</QuickRangeOption>);
    const btn = screen.getByRole('button', { name: 'Last 7 days' });
    expect(btn).toHaveAttribute('type', 'button');
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(pr.pressed, () => {
    const { rerender } = render(<QuickRangeOption>Today</QuickRangeOption>);
    expect(screen.getByRole('button', { name: 'Today' })).not.toHaveAttribute('aria-pressed');
    rerender(<QuickRangeOption state="active-brand">Today</QuickRangeOption>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    rerender(<QuickRangeOption state="disabled">Today</QuickRangeOption>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

describe(ds.name, () => {
  it(ds.label, () => {
    render(<MonthSwitcher>March 2026</MonthSwitcher>);
    expect(screen.getByText('March 2026')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(ds.nav, async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <MonthSwitcher leftIcon rightIcon previousLabel="Previous month" nextLabel="Next month" onPrevious={onPrevious} onNext={onNext} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it(ds.disabled, () => {
    render(<MonthSwitcher leftIcon rightIcon previousDisabled />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });
});

