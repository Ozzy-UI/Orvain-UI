import { render } from '@testing-library/vue';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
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
    const { container, rerender } = render(TimelineStatusIcon, { props: { state: 'default' } });
    expect(container.firstElementChild).not.toHaveClass(cls(iconStyles, 'square'));
    expect(container.querySelector('svg')).toHaveAttribute('width', '16');
    await rerender({ state: 'default', shape: 'square', size: 'sm' });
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
      expect(tile).toHaveClass(cls(iconStyles, 'tint'));
    });
    expect(tiles[0]!.contains(getAllByTestId('face')[0]!)).toBe(true);
  });

  it(c.timeColumn, () => {
    const { container } = render(Timeline, { props: { variant: 'v2', timeColumn: 72, hasMore: true, entries: ENTRIES } });
    expect((container.querySelector('ol') as HTMLElement).style.getPropertyValue('--tl-time-col')).toBe('72px');
    expect((container.querySelector(`.${cls(styles, 'loadMore')}`) as HTMLElement).style.getPropertyValue('--tl-time-col')).toBe('72px');
  });
});
