import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { iconClose, registerIcons } from '@orvain/icons';
import { IconButton } from '../components/IconButton';
import styles from '@orvain/styles/components/IconButton/IconButton.module.css';
import flat from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import { FlatButton } from '../components/FlatButton';
import { iconButton as c } from '../../../../tests/cases/IconButton';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.role, () => {
    render(<IconButton icon={iconClose} aria-label="Close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.defaults, () => {
    render(<IconButton icon={iconClose} aria-label="Close" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-size', '32');
    for (const key of ['lookOutlined', 'lookSoft', 'lookFrosted', 'lookSolid', 'shapeRound']) {
      expect(button).not.toHaveClass(cls(styles, key));
    }
  });

  it(c.size36, () => {
    render(<IconButton icon={iconClose} aria-label="Close" size={36} />);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '36');
  });

  it(c.size16, () => {
    render(<IconButton icon={iconClose} aria-label="Remove" size={16} />);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '16');
  });

  it(c.size28, () => {
    render(<IconButton icon={iconClose} aria-label="Close" size={28} />);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '28');
  });

  it(c.inverse, () => {
    render(<IconButton icon={iconClose} aria-label="Close" look="inverse" />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'lookInverse'));
  });

  it('look="glass" draws the dark glass chip for a photo', () => {
    render(<IconButton icon={iconClose} aria-label="Close" look="glass" shape="round" />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'lookGlass'));
  });

  it('look="veil" draws the theme-following frosted chip', () => {
    render(<IconButton icon={iconClose} aria-label="Close" look="veil" shape="round" />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'lookVeil'));
  });

  it(c.axes, () => {
    render(<IconButton icon={iconClose} aria-label="Close" size={48} look="frosted" shape="round" state="pressed" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-size', '48');
    expect(button).toHaveClass(cls(styles, 'lookFrosted'), cls(styles, 'shapeRound'), cls(styles, 'statePressed'));
  });

  it(c.iconName, () => {
    const { rerender } = render(<IconButton icon={iconClose} aria-label="Close" />);
    expect(screen.getByRole('button').querySelector('svg path')).not.toBeNull();
    registerIcons(iconClose);
    rerender(<IconButton icon="close" aria-label="Close" />);
    expect(screen.getByRole('button').querySelector('svg path')).not.toBeNull();
  });

  it(c.click, () => {
    const onClick = vi.fn();
    const { rerender } = render(<IconButton icon={iconClose} aria-label="Close" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<IconButton icon={iconClose} aria-label="Close" onClick={onClick} disabled />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.keyboard, async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<IconButton icon={iconClose} aria-label="Close" onClick={onClick} />);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it(c.size44, () => {
    render(<IconButton icon={iconClose} aria-label="Close" size={44} shape="round" />);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '44');
  });

  it(c.size54, () => {
    render(<IconButton icon={iconClose} aria-label="Add" size={54} shape="round" />);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '54');
  });

  it(c.done, () => {
    render(<IconButton icon={iconClose} aria-label="Copied" done />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'done'));
  });

  it(c.softDisabled, async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<IconButton icon={iconClose} aria-label="Close" softDisabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveClass(cls(styles, 'disabled'));
    await user.tab();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.priorities, () => {
    render(
      <>
        <IconButton icon={iconClose} aria-label="Primary" look="primary" />
        <IconButton icon={iconClose} aria-label="Secondary" look="secondary" />
        <IconButton icon={iconClose} aria-label="Tertiary" look="tertiary" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass(cls(styles, 'lookSolid'));
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(cls(styles, 'lookOutlined'));
    const tertiary = screen.getByRole('button', { name: 'Tertiary' });
    for (const key of ['lookOutlined', 'lookSoft', 'lookSolid']) expect(tertiary).not.toHaveClass(cls(styles, key));
  });

  it(c.legacyLooks, () => {
    const { container } = render(
      <>
        <IconButton icon={iconClose} aria-label="A" look="solid" />
        <IconButton icon={iconClose} aria-label="B" look="primary" />
        <IconButton icon={iconClose} aria-label="C" look="outlined" />
        <IconButton icon={iconClose} aria-label="D" look="secondary" />
        <IconButton icon={iconClose} aria-label="E" look="plain" />
        <IconButton icon={iconClose} aria-label="F" look="tertiary" />
      </>,
    );
    const b = [...container.querySelectorAll('button')];
    expect(b[0]!.className).toBe(b[1]!.className);
    expect(b[2]!.className).toBe(b[3]!.className);
    expect(b[4]!.className).toBe(b[5]!.className);
  });

  it(c.matched, () => {
    const glyph = <svg data-glyph="" />;
    const { container } = render(
      <>
        <IconButton look="tertiary" intent="neutral" size="xs" aria-label="Close" className="x">
          {glyph}
        </IconButton>
        <FlatButton variant="tertiary" intent="neutral" size="xs" iconOnly aria-label="Close" className="x" swapSoloIcon={glyph} />
        <IconButton look="secondary" size="sm" shape="round" aria-label="Menu" />
        <FlatButton variant="secondary" intent="neutral" size="sm" pill iconOnly aria-label="Menu" />
      </>,
    );
    const b = [...container.querySelectorAll('button')];
    expect(b[0]!.outerHTML).toBe(b[1]!.outerHTML);
    expect(b[2]!.outerHTML).toBe(b[3]!.outerHTML);
    expect(b[0]).toHaveAttribute('data-size', 'xs');
    expect(b[0]).toHaveClass(cls(flat, 'variantTertiary'), cls(flat, 'intentNeutral'), cls(flat, 'iconOnly'));
  });

  it(c.matchedRound, () => {
    const { container } = render(
      <>
        <IconButton look="secondary" intent="neutral" surface="raised" size={30} shape="round" aria-label="Add" />
        <FlatButton variant="secondary" intent="neutral" surface="raised" iconOnly roundSize={30} aria-label="Add" />
        <IconButton look="tertiary" intent="brand" size={24} shape="round" aria-label="Close" />
      </>,
    );
    const b = [...container.querySelectorAll('button')];
    expect(b[0]!.outerHTML).toBe(b[1]!.outerHTML);
    expect(b[0]).toHaveAttribute('data-round', '30');
    expect(b[2]).toHaveAttribute('data-size', '2xs');
    expect(b[2]).toHaveClass(cls(flat, 'pill'));
    expect(b[2]).not.toHaveAttribute('data-round');
  });

  it(c.axe, async () => {
    const { container } = render(<IconButton icon={iconClose} aria-label="Close" look="secondary" />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
