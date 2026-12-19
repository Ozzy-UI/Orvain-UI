import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { iconCheck } from '@orvain/icons';
import Timeline, { type TimelineEntry, type TimelineSection } from '../components/blocks/data/Timeline/Timeline.vue';
import TimelineConnectorLine from '../components/blocks/data/TimelineConnectorLine/TimelineConnectorLine.vue';
import TimelineStatusIcon from '../components/blocks/data/TimelineStatusIcon/TimelineStatusIcon.vue';
import styles from '@orvain/styles/components/blocks/data/Timeline/Timeline.module.css';
import lineStyles from '@orvain/styles/components/blocks/data/TimelineConnectorLine/TimelineConnectorLine.module.css';
import iconStyles from '@orvain/styles/components/blocks/data/TimelineStatusIcon/TimelineStatusIcon.module.css';
import { timelineFamily as c } from '../../../../tests/cases/TimelineFamily';
import { cls } from './utils';

const SECTIONS: TimelineSection[] = [{ key: 's', time: '10:30', tasks: [{ key: 't', title: 'Task' }] }];
const ENTRIES: TimelineEntry[] = [
  { key: 'a', time: '09:00', title: 'Picked up', labels: [{ type: 'primary', label: 'Picked up' }] },
  { key: 'b', time: '10:00', title: 'Delivered', labels: [{ type: 'primary', label: 'Delivered' }] },
];

describe('Timeline family', () => {
  it(c.railLook, async () => {
    const { container, rerender } = render(TimelineConnectorLine);
    const line = container.firstElementChild!;
    expect(line).not.toHaveClass(cls(lineStyles, 'dashed'));
    expect(line).not.toHaveClass(cls(lineStyles, 'horizontal'));
    await rerender({ look: 'dashed', orientation: 'horizontal' });
    expect(container.firstElementChild).toHaveClass(cls(lineStyles, 'dashed'));
    expect(container.firstElementChild).toHaveClass(cls(lineStyles, 'horizontal'));
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.nodeShape, async () => {
    const { container, rerender } = render(TimelineStatusIcon, { props: { state: 'default', icon: iconCheck } });
    expect(container.firstElementChild).not.toHaveClass(cls(iconStyles, 'square'));
    expect(container.querySelector('svg')).toHaveAttribute('width', '16');
    await rerender({ state: 'default', shape: 'square', size: 'sm', icon: iconCheck });
    expect(container.firstElementChild).toHaveClass(cls(iconStyles, 'square'));
    expect(container.firstElementChild).toHaveClass(cls(iconStyles, 'sm'));
    expect(container.querySelector('svg')).toHaveAttribute('width', '14');
  });

  it(c.nodeSlot, () => {
    const { container, getByTestId } = render(TimelineStatusIcon, {
      props: { state: 'default' },
      slots: { default: () => h('span', { 'data-testid': 'dot' }) },
    });
    expect(getByTestId('dot')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
    expect(container.firstElementChild).toHaveClass(cls(iconStyles, 'slot'));
  });

  it(c.density, async () => {
    const { container, rerender } = render(Timeline, { props: { variant: 'v1', sections: SECTIONS } });
    expect(container.querySelector('ol')).toHaveClass(cls(styles, 'compact'));
    await rerender({ variant: 'v1', density: 'comfortable', sections: SECTIONS });
    expect(container.querySelector('ol')).not.toHaveClass(cls(styles, 'compact'));
  });

  it(c.squareNodes, () => {
    const { container, getAllByTestId } = render(Timeline, {
      props: { variant: 'v3', node: 'square', entries: ENTRIES },
      slots: { node: () => h('span', { 'data-testid': 'face' }) },
    });
    expect(container.querySelector('ol')).toHaveClass(cls(styles, 'v3Square'));
    const tiles = container.querySelectorAll(`.${cls(iconStyles, 'square')}`);
    expect(tiles).toHaveLength(2);
    tiles.forEach((tile) => {
      expect(tile).toHaveClass(cls(iconStyles, 'sm'));
      expect(tile).toHaveClass(cls(iconStyles, 'soft'));
    });
    expect(tiles[0]!.contains(getAllByTestId('face')[0]!)).toBe(true);
  });

  it(c.timeColumn, () => {
    const { container } = render(Timeline, { props: { variant: 'v2', timeColumn: 72, hasMore: true, entries: ENTRIES } });
    expect((container.querySelector('ol') as HTMLElement).style.getPropertyValue('--tl-time-col')).toBe('72px');
    expect((container.querySelector(`.${cls(styles, 'loadMore')}`) as HTMLElement).style.getPropertyValue('--tl-time-col')).toBe('72px');
  });

  it(c.checkTick, async () => {
    const { emitted } = render(Timeline, { props: { variant: 'v1', sections: SECTIONS } });
    const box = screen.getByRole('checkbox', { name: 'Task' });
    expect(box).not.toBeChecked();
    await userEvent.click(box);
    expect(box).toBeChecked();
    expect(emitted('taskCheckedChange')).toEqual([['t', true]]);
  });

  it(c.nodePerEntry, () => {
    const { queryAllByTestId } = render(Timeline, {
      props: { variant: 'v3', entries: ENTRIES },
      slots: { node: ({ entry }: { entry: TimelineEntry }) => (entry.key === 'a' ? h('span', { 'data-testid': 'face' }) : null) },
    });
    expect(queryAllByTestId('face')).toHaveLength(1);
  });

  it('shows the shared state box in place of the list, with a Retry pill on error', async () => {
    const { rerender, emitted } = render(Timeline, { props: { variant: 'v2', entries: ENTRIES, state: 'empty' } });
    expect(screen.getByText('No data')).toBeInTheDocument();
    expect(screen.queryByRole('list')).toBeNull();
    await rerender({ variant: 'v2', entries: ENTRIES, state: 'error', retry: true });
    expect(screen.getByText("Couldn't load")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));
    expect(emitted().retry).toHaveLength(1);
  });
});
