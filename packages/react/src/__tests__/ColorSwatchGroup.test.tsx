import { createRef, type KeyboardEvent } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ColorSwatch } from '../components/ColorSwatch';
import { ColorSwatchGroup, type ColorSwatchGroupProps } from '../components/ColorSwatchGroup';
import styles from '@orvain/styles/components/ColorSwatchGroup/ColorSwatchGroup.module.css';
import { colorSwatchGroup as c } from '../../../../tests/cases/ColorSwatchGroup';
import { axe, cls } from './utils';

const HEX = ['#3E7BFA', '#FF6B4A', '#12B76A', '#F79009', '#7A5AF8', '#EE46BC'];

function group(props: ColorSwatchGroupProps = {}, on = 0) {
  return render(
    <ColorSwatchGroup aria-label="Colour" {...props}>
      {HEX.map((hex, i) => (
        <ColorSwatch key={hex} readOnly name="c" fill={hex} checked={i === on} aria-label={hex} />
      ))}
    </ColorSwatchGroup>,
  );
}
const radios = () => screen.getAllByRole('radio');
const at = (i: number) => radios()[i] as HTMLElement;

describe(c.name, () => {
  it(c.roleName, () => {
    const ref = createRef<HTMLDivElement>();
    group({ ref } as ColorSwatchGroupProps);
    const root = screen.getByRole('radiogroup', { name: 'Colour' });
    expect(root).toHaveClass(cls(styles, 'root'));
    expect(root).not.toHaveClass(cls(styles, 'grid'));
    expect(ref.current).toBe(root);
    expect(radios()).toHaveLength(6);
  });

  it(c.grid, () => {
    group({ columns: 3, gap: 'sm' });
    const root = screen.getByRole('radiogroup');
    expect(root).toHaveClass(cls(styles, 'root'), cls(styles, 'grid'), cls(styles, 'gapSm'));
    expect(root.style.getPropertyValue('--cmp-columns')).toBe('3');
  });

  it(c.bare, () => {
    const onMove = vi.fn();
    group({ bare: true, columns: 3, className: 'mine', onMove });
    const root = screen.getByRole('radiogroup');
    expect(root).toHaveClass('mine');
    expect(root).not.toHaveClass(cls(styles, 'root'));
    expect(root).not.toHaveClass(cls(styles, 'grid'));
    expect(root.style.getPropertyValue('--cmp-columns')).toBe('');
    at(0).focus();
    fireEvent.keyDown(at(0), { key: 'ArrowDown' });
    expect(onMove).toHaveBeenLastCalledWith(3);
  });

  it(c.arrows, () => {
    const onMove = vi.fn();
    group({ onMove });
    at(0).focus();
    fireEvent.keyDown(at(0), { key: 'ArrowRight' });
    expect(at(1)).toHaveFocus();
    expect(onMove).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(at(1), { key: 'ArrowLeft' });
    fireEvent.keyDown(at(0), { key: 'ArrowLeft' });
    expect(at(5)).toHaveFocus();
    expect(onMove).toHaveBeenLastCalledWith(5);
    // One line: Down moves by one, like Right.
    fireEvent.keyDown(at(5), { key: 'ArrowDown' });
    expect(at(0)).toHaveFocus();
  });

  it(c.noWrap, () => {
    const onMove = vi.fn();
    group({ wrap: false, onMove });
    at(0).focus();
    fireEvent.keyDown(at(0), { key: 'ArrowLeft' });
    expect(at(0)).toHaveFocus();
    expect(onMove).not.toHaveBeenCalled();
  });

  it(c.lines, () => {
    const onMove = vi.fn();
    group({ columns: 3, onMove });
    at(1).focus();
    fireEvent.keyDown(at(1), { key: 'ArrowDown' });
    expect(at(4)).toHaveFocus();
    fireEvent.keyDown(at(4), { key: 'ArrowUp' });
    expect(at(1)).toHaveFocus();
    fireEvent.keyDown(at(1), { key: 'End' });
    expect(at(5)).toHaveFocus();
    fireEvent.keyDown(at(5), { key: 'Home' });
    expect(at(0)).toHaveFocus();
    expect(onMove.mock.calls.map((x) => x[0])).toEqual([4, 1, 5, 0]);
  });

  it(c.ownKey, () => {
    const onMove = vi.fn();
    const onKeyDown = vi.fn((e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') e.preventDefault();
    });
    group({ onMove, onKeyDown });
    at(0).focus();
    fireEvent.keyDown(at(0), { key: 'ArrowRight' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(at(0)).toHaveFocus();
    expect(onMove).not.toHaveBeenCalled();
    fireEvent.keyDown(at(0), { key: 'ArrowLeft' });
    expect(onMove).toHaveBeenLastCalledWith(5);
  });

  it(c.axe, async () => {
    const { container } = group({ columns: 3 });
    expect(await axe(container)).toHaveNoViolations();
  });
});
