import { fireEvent, render, screen, within } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import SegmentedControl from '../components/SegmentedControl/SegmentedControl.vue';
import Pagination from '../components/Pagination/Pagination.vue';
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
    render(SegmentedControl, { props: { items, defaultValue: 'week' }, attrs: { 'aria-label': 'Range' } });
    expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'false');
  });

  it(sg.click, async () => {
    const { emitted } = render(SegmentedControl, { props: { items }, attrs: { 'aria-label': 'Range' } });
    await userEvent.click(screen.getByRole('radio', { name: 'Year' }));
    expect(emitted('update:modelValue')).toEqual([['year']]);
    expect(emitted('valueChange')).toEqual([['year', { item: items[3] }]]);
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'true');
  });

  it(sg.arrows, async () => {
    const { emitted } = render(SegmentedControl, { props: { items }, attrs: { 'aria-label': 'Range' } });
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}'); // Month is disabled
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('aria-checked', 'true');
    expect(emitted('update:modelValue')).toEqual([['week'], ['year'], ['day']]);
  });

  it(sg.disabled, async () => {
    const { emitted } = render(SegmentedControl, { props: { items }, attrs: { 'aria-label': 'Range' } });
    const month = screen.getByRole('radio', { name: 'Month' });
    expect(month).toHaveAttribute('aria-disabled', 'true');
    await fireEvent.click(month);
    expect(emitted('update:modelValue')).toBeUndefined();
  });

  it(sg.controlled, async () => {
    const { emitted } = render(SegmentedControl, { props: { items, modelValue: 'week' }, attrs: { 'aria-label': 'Range' } });
    await userEvent.click(screen.getByRole('radio', { name: 'Year' }));
    expect(emitted('update:modelValue')).toEqual([['year']]);
    expect(emitted('valueChange')).toEqual([['year', { item: items[3] }]]);
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Year' })).toHaveAttribute('aria-checked', 'false');
  });

  it(sg.tabs, async () => {
    const tabItems = [
      { value: 'overview', label: 'Overview', id: 't-overview', panelId: 'p-overview' },
      { value: 'activity', label: 'Activity', id: 't-activity', panelId: 'p-activity' },
    ];
    render(SegmentedControl, { props: { tabs: true, items: tabItems }, attrs: { 'aria-label': 'Project' } });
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
    const { container } = render(SegmentedControl, { props: { items }, attrs: { 'aria-label': 'Range' } });
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(pg.name, () => {
  it(pg.role, () => {
    render(Pagination, { props: { page: 3, pageCount: 5 } });
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(nav).getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('button', { name: 'Page 2' })).not.toHaveAttribute('aria-current');
  });

  it(pg.click, async () => {
    const { emitted } = render(Pagination, { props: { page: 3, pageCount: 5 } });
    await userEvent.click(screen.getByRole('button', { name: 'Page 5' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' })); // current: no-op
    expect(emitted('pageChange')).toEqual([[5], [4], [2]]);
  });

  it(pg.bounds, async () => {
    const { rerender } = render(Pagination, { props: { page: 1, pageCount: 5 } });
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    await rerender({ page: 5, pageCount: 5 });
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it(pg.ellipsis, () => {
    const { container } = render(Pagination, { props: { page: 10, pageCount: 20 } });
    const pages = screen.getAllByRole('button', { name: /^Page / }).map((b) => b.textContent?.trim());
    expect(pages).toEqual(['1', '9', '10', '11', '20']);
    expect(container.querySelectorAll('li[aria-hidden="true"]')).toHaveLength(2);
  });

  it(pg.links, () => {
    render(Pagination, { props: { page: 2, pageCount: 3, getItemHref: (p: number) => `?page=${p}` } });
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '?page=3');
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });

  it(pg.axe, async () => {
    const { container } = render(Pagination, { props: { page: 10, pageCount: 20 } });
    expect(await axe(container)).toHaveNoViolations();
  });
});
