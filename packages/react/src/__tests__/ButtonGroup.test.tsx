import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ButtonGroup } from '../components/ButtonGroup';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';
import { buttonGroup as c } from '../../../../tests/cases/ButtonGroup';

const RANGE = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

describe(c.name, () => {
  it(c.named, () => {
    const { getByRole, getAllByRole } = render(<ButtonGroup label="Range" items={RANGE} />);
    const group = getByRole('group', { name: 'Range' });
    expect(group).toHaveClass(styles.bordered!, styles.dividers!, styles.cells!, styles.size36!);
    expect(getAllByRole('button')).toHaveLength(3);
  });

  it(c.single, () => {
    const onChange = vi.fn();
    const onPress = vi.fn();
    const { getByRole } = render(
      <ButtonGroup
        label="Range"
        items={RANGE}
        selection="single"
        value="week"
        onValueChange={onChange}
        onPress={onPress}
      />,
    );
    expect(getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true');
    expect(getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(getByRole('button', { name: 'Month' }));
    expect(onChange).toHaveBeenCalledWith('month');
    expect(onPress).toHaveBeenCalledWith('month');
  });

  it(c.multi, () => {
    const onChange = vi.fn();
    const { getByRole } = render(
      <ButtonGroup
        label="Style"
        items={RANGE}
        selection="multi"
        value={['day']}
        onValueChange={onChange}
      />,
    );
    fireEvent.click(getByRole('button', { name: 'Week' }));
    fireEvent.click(getByRole('button', { name: 'Day' }));
    expect(onChange.mock.calls).toEqual([[['day', 'week']], [[]]]);
  });

  it(c.none, () => {
    const onChange = vi.fn();
    const onPress = vi.fn();
    const { getByRole } = render(
      <ButtonGroup label="Range" items={RANGE} onValueChange={onChange} onPress={onPress} />,
    );
    expect(getByRole('button', { name: 'Day' })).not.toHaveAttribute('aria-pressed');
    fireEvent.click(getByRole('button', { name: 'Day' }));
    expect(onPress).toHaveBeenCalledWith('day');
    expect(onChange).not.toHaveBeenCalled();
  });

  it(c.menu, () => {
    const { getByRole } = render(
      <ButtonGroup
        label="Create"
        split
        expanded="more"
        items={[
          { value: 'go', label: 'New' },
          { value: 'more', 'aria-label': 'More', menu: true },
        ]}
      />,
    );
    expect(getByRole('group')).toHaveClass(styles.split!);
    const more = getByRole('button', { name: 'More' });
    expect(more).toHaveAttribute('aria-haspopup', 'menu');
    expect(more).toHaveAttribute('aria-expanded', 'true');
  });

  it(c.popup, () => {
    const { getByRole } = render(
      <ButtonGroup
        label="Range"
        expanded="cal"
        items={[
          { value: 'pre', label: 'Preset', menu: true, haspopup: 'listbox' },
          { value: 'cal', 'aria-label': 'Dates', haspopup: 'dialog' },
        ]}
      />,
    );
    const pre = getByRole('button', { name: 'Preset' });
    expect(pre).toHaveAttribute('aria-haspopup', 'listbox');
    expect(pre).toHaveAttribute('aria-expanded', 'false');
    expect(pre).toHaveAttribute('data-item', 'pre');
    const cal = getByRole('button', { name: 'Dates' });
    expect(cal).toHaveAttribute('aria-haspopup', 'dialog');
    expect(cal).toHaveAttribute('aria-expanded', 'true');
  });

  it(c.disabled, () => {
    const onPress = vi.fn();
    const { getByRole } = render(
      <ButtonGroup
        label="Range"
        selection="single"
        onPress={onPress}
        items={[{ value: 'a', label: 'A', disabled: true }]}
      />,
    );
    const a = getByRole('button', { name: 'A' });
    expect(a).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(a);
    expect(onPress).not.toHaveBeenCalled();
  });

  it(c.tray, () => {
    const { getByRole } = render(
      <ButtonGroup label="Range" items={RANGE} look="tray" tone="dark" size={28} corners="round" />,
    );
    const group = getByRole('group');
    expect(group).toHaveClass(styles.tray!, styles.toneDark!, styles.size28!, styles.round!);
    expect(group).not.toHaveClass(styles.dividers!);
  });

  it('tray tone ink: dark in both themes', () => {
    const { getByRole } = render(<ButtonGroup label="Range" items={RANGE} look="tray" tone="ink" />);
    expect(getByRole('group')).toHaveClass(styles.tray!, styles.toneInk!);
  });

  it(c.joinedBrand, () => {
    const { getByRole } = render(
      <ButtonGroup
        label="Days"
        look="tray"
        joined
        selection="multi"
        selectedTone="brand"
        value={['0']}
        items={[{ value: '0', label: 'M', description: 'Monday' }]}
      />,
    );
    expect(getByRole('group')).toHaveClass(styles.tray!, styles.joined!, styles.onBrand!);
    const cell = getByRole('button', { name: 'M' });
    expect(cell).toHaveAttribute('aria-pressed', 'true');
    expect(cell).toHaveAttribute('aria-description', 'Monday');
  });

  it(c.separated, () => {
    const { getByRole, container } = render(
      <ButtonGroup label="Show" look="separated" selection="multi" value={['day']} items={RANGE} />,
    );
    expect(getByRole('group')).toHaveClass(styles.separated!, styles.cells!);
    expect(getByRole('group')).not.toHaveClass(styles.bordered!, styles.dividers!);
    expect(container.querySelectorAll(`.${styles.tick}`)).toHaveLength(3);
  });

  it(c.ownDividers, () => {
    const { getByRole, container } = render(
      <ButtonGroup label="Actions" look="tray" ownButtons dividers>
        <button type="button">One</button>
        <>
          <button type="button">Two</button>
          <button type="button">Three</button>
        </>
        {null}
      </ButtonGroup>,
    );
    expect(getByRole('group')).not.toHaveClass(styles.cells!);
    expect(container.querySelectorAll(`.${styles.divider}`)).toHaveLength(2);
  });
});
