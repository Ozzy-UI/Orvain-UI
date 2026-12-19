import { render, fireEvent } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import ButtonGroup from '../components/ButtonGroup/ButtonGroup.vue';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';
import { buttonGroup as c } from '../../../../tests/cases/ButtonGroup';

const RANGE = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

describe(c.name, () => {
  it(c.named, () => {
    const { getByRole, getAllByRole } = render(ButtonGroup, {
      props: { label: 'Range', items: RANGE },
    });
    const group = getByRole('group', { name: 'Range' });
    expect(group).toHaveClass(styles.bordered!, styles.dividers!, styles.cells!, styles.size36!);
    expect(getAllByRole('button')).toHaveLength(3);
  });

  it(c.single, async () => {
    const { getByRole, emitted } = render(ButtonGroup, {
      props: { label: 'Range', items: RANGE, selection: 'single', modelValue: 'week' },
    });
    expect(getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true');
    expect(getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'false');
    await fireEvent.click(getByRole('button', { name: 'Month' }));
    expect(emitted('update:modelValue')).toEqual([['month']]);
    expect(emitted('press')).toEqual([['month']]);
  });

  it(c.multi, async () => {
    const { getByRole, emitted } = render(ButtonGroup, {
      props: { label: 'Style', items: RANGE, selection: 'multi', modelValue: ['day'] },
    });
    await fireEvent.click(getByRole('button', { name: 'Week' }));
    await fireEvent.click(getByRole('button', { name: 'Day' }));
    expect(emitted('update:modelValue')).toEqual([[['day', 'week']], [[]]]);
  });

  it(c.none, async () => {
    const { getByRole, emitted } = render(ButtonGroup, { props: { label: 'Range', items: RANGE } });
    expect(getByRole('button', { name: 'Day' })).not.toHaveAttribute('aria-pressed');
    await fireEvent.click(getByRole('button', { name: 'Day' }));
    expect(emitted('press')).toEqual([['day']]);
    expect(emitted('update:modelValue')).toBeUndefined();
  });

  it(c.menu, () => {
    const { getByRole } = render(ButtonGroup, {
      props: {
        label: 'Create',
        split: true,
        expanded: 'more',
        items: [
          { value: 'go', label: 'New' },
          { value: 'more', 'aria-label': 'More', menu: true },
        ],
      },
    });
    expect(getByRole('group')).toHaveClass(styles.split!);
    const more = getByRole('button', { name: 'More' });
    expect(more).toHaveAttribute('aria-haspopup', 'menu');
    expect(more).toHaveAttribute('aria-expanded', 'true');
  });

  it(c.popup, () => {
    const { getByRole } = render(ButtonGroup, {
      props: {
        label: 'Range',
        expanded: 'cal',
        items: [
          { value: 'pre', label: 'Preset', menu: true, haspopup: 'listbox' },
          { value: 'cal', 'aria-label': 'Dates', haspopup: 'dialog' },
        ],
      },
    });
    const pre = getByRole('button', { name: 'Preset' });
    expect(pre).toHaveAttribute('aria-haspopup', 'listbox');
    expect(pre).toHaveAttribute('aria-expanded', 'false');
    expect(pre).toHaveAttribute('data-item', 'pre');
    const cal = getByRole('button', { name: 'Dates' });
    expect(cal).toHaveAttribute('aria-haspopup', 'dialog');
    expect(cal).toHaveAttribute('aria-expanded', 'true');
  });

  it(c.disabled, async () => {
    const { getByRole, emitted } = render(ButtonGroup, {
      props: {
        label: 'Range',
        selection: 'single',
        items: [{ value: 'a', label: 'A', disabled: true }],
      },
    });
    const a = getByRole('button', { name: 'A' });
    expect(a).toHaveAttribute('aria-disabled', 'true');
    await fireEvent.click(a);
    expect(emitted('press')).toBeUndefined();
  });

  it(c.tray, () => {
    const { getByRole } = render(ButtonGroup, {
      props: {
        label: 'Range',
        items: RANGE,
        look: 'tray',
        tone: 'dark',
        size: 28,
        corners: 'round',
      },
    });
    const group = getByRole('group');
    expect(group).toHaveClass(styles.tray!, styles.toneDark!, styles.size28!, styles.round!);
    expect(group).not.toHaveClass(styles.dividers!);
  });

  it('tray tone ink: dark in both themes', () => {
    const { getByRole } = render(ButtonGroup, { props: { label: 'Range', items: RANGE, look: 'tray', tone: 'ink' } });
    expect(getByRole('group')).toHaveClass(styles.tray!, styles.toneInk!);
  });

  it(c.joinedBrand, () => {
    const { getByRole } = render(ButtonGroup, {
      props: {
        label: 'Days',
        look: 'tray',
        joined: true,
        selection: 'multi',
        selectedTone: 'brand',
        modelValue: ['0'],
        items: [{ value: '0', label: 'M', description: 'Monday' }],
      },
    });
    expect(getByRole('group')).toHaveClass(styles.tray!, styles.joined!, styles.onBrand!);
    const cell = getByRole('button', { name: 'M' });
    expect(cell).toHaveAttribute('aria-pressed', 'true');
    expect(cell).toHaveAttribute('aria-description', 'Monday');
  });

  it(c.separated, () => {
    const { getByRole, container } = render(ButtonGroup, {
      props: { label: 'Show', look: 'separated', selection: 'multi', modelValue: ['day'], items: RANGE },
    });
    expect(getByRole('group')).toHaveClass(styles.separated!, styles.cells!);
    expect(getByRole('group')).not.toHaveClass(styles.bordered!, styles.dividers!);
    expect(container.querySelectorAll(`.${styles.tick}`)).toHaveLength(3);
  });

  it(c.ownDividers, () => {
    const { getByRole, container } = render(ButtonGroup, {
      props: { label: 'Actions', look: 'tray', ownButtons: true, dividers: true },
      slots: {
        default: () => [
          h('button', { type: 'button' }, 'One'),
          h('button', { type: 'button' }, 'Two'),
          h('button', { type: 'button' }, 'Three'),
        ],
      },
    });
    expect(getByRole('group')).not.toHaveClass(styles.cells!);
    expect(container.querySelectorAll(`.${styles.divider}`)).toHaveLength(2);
  });
});
