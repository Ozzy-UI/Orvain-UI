import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from '../components/SegmentedControl';
import { Pagination } from '../components/Pagination';
import { pagination as pg, segmented as sg } from '../../../../tests/cases/Tabs';
import { axe } from './utils';

describe(sg.name, () => {
  const items = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month', disabled: true },
    { value: 'year', label: 'Year' },
  ];

  it(sg.role, () => {
    render(<SegmentedControl items={items} aria-label="Range" defaultValue="week" />);
    expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'false');
  });

  it(sg.click, async () => {
    const onChange = vi.fn();
    render(<SegmentedControl items={items} aria-label="Range" onValueChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Year' }));
    expect(onChange).toHaveBeenCalledWith('year', { item: items[3] });
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'true');
  });

  it(sg.arrows, async () => {
    const onChange = vi.fn();
    render(<SegmentedControl items={items} aria-label="Range" onValueChange={onChange} />);
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}'); // Month is disabled
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'true');
    expect(onChange.mock.calls.map(([v]) => v)).toEqual(['week', 'year', 'day']);
  });

  it(sg.disabled, () => {
    const onChange = vi.fn();
    render(<SegmentedControl items={items} aria-label="Range" onValueChange={onChange} />);
    const month = screen.getByRole('radio', { name: 'Month' });
    expect(month).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(month);
    expect(onChange).not.toHaveBeenCalled();
  });

  it(sg.controlled, async () => {
    const onChange = vi.fn();
    render(<SegmentedControl items={items} aria-label="Range" value="week" onValueChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Year' }));
    expect(onChange).toHaveBeenCalledWith('year', { item: items[3] });
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'false');
  });

  it(sg.tabs, async () => {
    const tabItems = [
      { value: 'overview', label: 'Overview', id: 't-overview', panelId: 'p-overview' },
      { value: 'activity', label: 'Activity', id: 't-activity', panelId: 'p-activity' },
    ];
    render(<SegmentedControl tabs items={tabItems} aria-label="Project" />);
    const list = screen.getByRole('tablist', { name: 'Project' });
    const [overview, activity] = within(list).getAllByRole('tab');
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(overview).toHaveAttribute('aria-controls', 'p-overview');
    expect(overview).toHaveAttribute('id', 't-overview');
    expect(overview).not.toHaveAttribute('aria-checked');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(activity).toHaveFocus();
    expect(activity).toHaveAttribute('aria-selected', 'true');
  });

  it(sg.axe, async () => {
    const { container } = render(<SegmentedControl items={items} aria-label="Range" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(pg.name, () => {
  it(pg.role, () => {
    render(<Pagination page={3} pageCount={5} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(nav).getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('button', { name: 'Page 2' })).not.toHaveAttribute('aria-current');
  });

  it(pg.click, async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Page 5' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' })); // current: no-op
    expect(onPageChange.mock.calls).toEqual([[5], [4], [2]]);
  });

  it(pg.bounds, () => {
    const { rerender } = render(<Pagination page={1} pageCount={5} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    rerender(<Pagination page={5} pageCount={5} />);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it(pg.ellipsis, () => {
    const { container } = render(<Pagination page={10} pageCount={20} />);
    const pages = screen.getAllByRole('button', { name: /^Page / }).map((b) => b.textContent);
    expect(pages).toEqual(['1', '9', '10', '11', '20']);
    expect(container.querySelectorAll('li[aria-hidden="true"]')).toHaveLength(2);
  });

  it(pg.links, () => {
    render(<Pagination page={2} pageCount={3} getItemHref={(p) => `?page=${p}`} />);
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '?page=3');
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  it(pg.axe, async () => {
    const { container } = render(<Pagination page={10} pageCount={20} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

