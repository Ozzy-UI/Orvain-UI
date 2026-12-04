import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { iconClose, registerIcons } from '@orvain/icons';
import IconButton from '../components/IconButton/IconButton.vue';
import styles from '@orvain/styles/components/IconButton/IconButton.module.css';
import flat from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import FlatButton from '../components/FlatButton/FlatButton.vue';
import { iconButton as c } from '../../../../tests/cases/IconButton';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.role, () => {
    render(IconButton, { props: { icon: iconClose }, attrs: { 'aria-label': 'Close' } });
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.defaults, () => {
    render(IconButton, { props: { icon: iconClose }, attrs: { 'aria-label': 'Close' } });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-size', '32');
    for (const key of ['lookOutlined', 'lookSoft', 'lookFrosted', 'lookSolid', 'shapeRound']) {
      expect(button).not.toHaveClass(cls(styles, key));
    }
  });

  it(c.size36, () => {
    render(IconButton, { props: { icon: iconClose, size: 36 }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '36');
  });

  it(c.size16, () => {
    render(IconButton, { props: { icon: iconClose, size: 16 }, attrs: { 'aria-label': 'Remove' } });
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '16');
  });

  it(c.size28, () => {
    render(IconButton, { props: { icon: iconClose, size: 28 }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '28');
  });

  it(c.inverse, () => {
    render(IconButton, { props: { icon: iconClose, look: 'inverse' }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'lookInverse'));
  });

  it('look="glass" draws the dark glass chip for a photo', () => {
    render(IconButton, { props: { icon: iconClose, look: 'glass', shape: 'round' }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'lookGlass'));
  });

  it('look="veil" draws the theme-following frosted chip', () => {
    render(IconButton, { props: { icon: iconClose, look: 'veil', shape: 'round' }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'lookVeil'));
  });

  it(c.axes, () => {
    render(IconButton, {
      props: { icon: iconClose, size: 48, look: 'frosted', shape: 'round', state: 'pressed' }, attrs: { 'aria-label': 'Close' },
    });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-size', '48');
    expect(button).toHaveClass(cls(styles, 'lookFrosted'), cls(styles, 'shapeRound'), cls(styles, 'statePressed'));
  });

  it(c.iconName, () => {
    const { unmount } = render(IconButton, { props: { icon: iconClose }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button').querySelector('svg path')).not.toBeNull();
    unmount();
    registerIcons(iconClose);
    render(IconButton, { props: { icon: 'close' }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button').querySelector('svg path')).not.toBeNull();
  });

  it(c.click, async () => {
    const onClick = vi.fn();
    const { unmount } = render(IconButton, { props: { icon: iconClose }, attrs: { 'aria-label': 'Close', onClick } });
    await fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    unmount();
    render(IconButton, { props: { icon: iconClose, disabled: true }, attrs: { 'aria-label': 'Close', onClick } });
    expect(screen.getByRole('button')).toBeDisabled();
    await userEvent.setup({ pointerEventsCheck: 0 }).click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.keyboard, async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(IconButton, { props: { icon: iconClose }, attrs: { 'aria-label': 'Close', onClick } });
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it(c.size44, () => {
    render(IconButton, { props: { icon: iconClose, size: 44, shape: 'round' }, attrs: { 'aria-label': 'Close' } });
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '44');
  });

  it(c.size54, () => {
    render(IconButton, { props: { icon: iconClose, size: 54, shape: 'round' }, attrs: { 'aria-label': 'Add' } });
    expect(screen.getByRole('button')).toHaveAttribute('data-size', '54');
  });

  it(c.done, () => {
    render(IconButton, { props: { icon: iconClose, done: true }, attrs: { 'aria-label': 'Copied' } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'done'));
  });

  it(c.softDisabled, async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(IconButton, { props: { icon: iconClose, softDisabled: true }, attrs: { 'aria-label': 'Close', onClick } });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveClass(cls(styles, 'disabled'));
    await user.tab();
    expect(button).toHaveFocus();
    await fireEvent.click(button);
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.priorities, () => {
    render({
      components: { IconButton },
      setup: () => ({ iconClose }),
      template: `<div>
        <IconButton :icon="iconClose" aria-label="Primary" look="primary" />
        <IconButton :icon="iconClose" aria-label="Secondary" look="secondary" />
        <IconButton :icon="iconClose" aria-label="Tertiary" look="tertiary" />
      </div>`,
    });
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass(cls(styles, 'lookSolid'));
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(cls(styles, 'lookOutlined'));
    const tertiary = screen.getByRole('button', { name: 'Tertiary' });
    for (const key of ['lookOutlined', 'lookSoft', 'lookSolid']) expect(tertiary).not.toHaveClass(cls(styles, key));
  });

  it(c.legacyLooks, () => {
    const { container } = render({
      components: { IconButton },
      setup: () => ({ iconClose }),
      template: `<div>
        <IconButton :icon="iconClose" aria-label="A" look="solid" />
        <IconButton :icon="iconClose" aria-label="B" look="primary" />
        <IconButton :icon="iconClose" aria-label="C" look="outlined" />
        <IconButton :icon="iconClose" aria-label="D" look="secondary" />
        <IconButton :icon="iconClose" aria-label="E" look="plain" />
        <IconButton :icon="iconClose" aria-label="F" look="tertiary" />
      </div>`,
    });
    const b = [...container.querySelectorAll('button')];
    expect(b[0]!.className).toBe(b[1]!.className);
    expect(b[2]!.className).toBe(b[3]!.className);
    expect(b[4]!.className).toBe(b[5]!.className);
  });

  it(c.matched, () => {
    const { container } = render({
      components: { IconButton, FlatButton },
      template: `<div>
        <IconButton look="tertiary" intent="neutral" size="xs" aria-label="Close" class="x"><svg data-glyph="" /></IconButton>
        <FlatButton variant="tertiary" intent="neutral" size="xs" icon-only aria-label="Close" class="x"><template #swapSoloIcon><svg data-glyph="" /></template></FlatButton>
        <IconButton look="secondary" size="sm" shape="round" aria-label="Menu" />
        <FlatButton variant="secondary" intent="neutral" size="sm" pill icon-only aria-label="Menu" />
      </div>`,
    });
    const b = [...container.querySelectorAll('button')];
    expect(b[0]!.outerHTML).toBe(b[1]!.outerHTML);
    expect(b[2]!.outerHTML).toBe(b[3]!.outerHTML);
    expect(b[0]).toHaveAttribute('data-size', 'xs');
    expect(b[0]).toHaveClass(cls(flat, 'variantTertiary'), cls(flat, 'intentNeutral'), cls(flat, 'iconOnly'));
  });

  it(c.matchedRound, () => {
    const { container } = render({
      components: { IconButton, FlatButton },
      template: `<div>
        <IconButton look="secondary" intent="neutral" surface="raised" :size="30" shape="round" aria-label="Add" />
        <FlatButton variant="secondary" intent="neutral" surface="raised" icon-only :round-size="30" aria-label="Add" />
        <IconButton look="tertiary" intent="brand" :size="24" shape="round" aria-label="Close" />
      </div>`,
    });
    const b = [...container.querySelectorAll('button')];
    expect(b[0]!.outerHTML).toBe(b[1]!.outerHTML);
    expect(b[0]).toHaveAttribute('data-round', '30');
    expect(b[2]).toHaveAttribute('data-size', '2xs');
    expect(b[2]).toHaveClass(cls(flat, 'pill'));
    expect(b[2]).not.toHaveAttribute('data-round');
  });

  it(c.axe, async () => {
    const { container } = render(IconButton, { props: { icon: iconClose, look: 'secondary' }, attrs: { 'aria-label': 'Close' } });
    expect((await axe(container)).violations).toEqual([]);
  });
});
