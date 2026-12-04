import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FlatButton } from '../components/FlatButton';
import { LinkButton } from '../components/LinkButton';
import { CloseButton } from '../internal/CloseButton';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import raisedStyles from '@orvain/styles/components/FlatButton/FlatButtonRaised.module.css';
import linkStyles from '@orvain/styles/components/LinkButton/LinkButton.module.css';
import { closeButton as x, flatButton as c, linkButton as l } from '../../../../tests/cases/FlatButton';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.role, () => {
    render(<FlatButton label="Save" />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it(c.variant, () => {
    render(<FlatButton label="Go" variant="secondary" intent="error" pill size="sm" />);
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button).toHaveClass(cls(styles, 'variantSecondary'), cls(styles, 'intentError'), cls(styles, 'pill'));
    expect(button).not.toHaveClass(cls(styles, 'variantPrimary'));
    expect(button).toHaveAttribute('data-size', 'sm');
  });

  it(c.size36, () => {
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft'] as const) {
      const { unmount } = render(<FlatButton label={`S ${variant}`} variant={variant} size="xsm" pill />);
      const button = screen.getByRole('button', { name: `S ${variant}` });
      expect(button).toHaveAttribute('data-size', 'xsm');
      expect(button).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.size28, () => {
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft'] as const) {
      const { unmount } = render(<FlatButton label={`S ${variant}`} variant={variant} size="3xs" pill />);
      const button = screen.getByRole('button', { name: `S ${variant}` });
      expect(button).toHaveAttribute('data-size', '3xs');
      expect(button).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.inverse, async () => {
    const onClick = vi.fn();
    for (const variant of ['primary', 'secondary', 'tertiary'] as const) {
      const { unmount } = render(<FlatButton label={`I ${variant}`} variant={variant} intent="inverse" onClick={onClick} />);
      const button = screen.getByRole('button', { name: `I ${variant}` });
      expect(button).toHaveClass(cls(styles, 'intentInverse'), cls(styles, `variant${variant[0]!.toUpperCase()}${variant.slice(1)}`));
      expect(button).not.toHaveClass(cls(styles, 'intentInverseOnDark'));
      unmount();
    }
    render(<FlatButton label="Undo" intent="inverse" onClick={onClick} />);
    screen.getByRole('button', { name: 'Undo' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.soft, () => {
    render(<FlatButton label="Log in" variant="soft" size="sm" />);
    const soft = screen.getByRole('button', { name: 'Log in' });
    expect(soft).toHaveClass(cls(styles, 'variantSoft'));
    expect(soft).not.toHaveClass(cls(styles, 'variantPrimary'));
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft'] as const) {
      const { unmount } = render(<FlatButton label={`P ${variant}`} variant={variant} pill />);
      expect(screen.getByRole('button', { name: `P ${variant}` })).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.iconOnly, () => {
    render(<FlatButton label="Open menu" iconOnly />);
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveClass(cls(styles, 'iconOnly'));
    expect(button).not.toHaveTextContent('Open menu');
  });

  it(c.paint, () => {
    render(
      <>
        <FlatButton label="Light" variant="primary" paint="yellow-light" />
        <FlatButton label="Dark" variant="primary" paint="var(--brand-ink)" paintText="#ffffff" />
      </>,
    );
    const light = screen.getByRole('button', { name: 'Light' });
    expect(light).toHaveClass(cls(styles, 'painted'));
    expect(light.style.getPropertyValue('--btn-paint')).toBe('var(--orvain-chart-dot-yellow-light)');
    expect(light.style.getPropertyValue('--btn-paint-text')).toBe('');
    const dark = screen.getByRole('button', { name: 'Dark' });
    expect(dark.style.getPropertyValue('--btn-paint')).toBe('var(--brand-ink)');
    expect(dark.style.getPropertyValue('--btn-paint-text')).toBe('#ffffff');
  });

  it(c.click, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.keyboard, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" onClick={onClick} />);
    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it(c.disabled, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" disabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    // The stylesheet sets pointer-events: none; skip that check to prove native disabled blocks the click too.
    await userEvent.setup({ pointerEventsCheck: 0 }).click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.loading, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" loading onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    await userEvent.tab();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.surface, () => {
    render(
      <>
        <FlatButton label="Secondary" variant="secondary" intent="neutral" surface="raised" />
        <FlatButton label="Tertiary" variant="tertiary" intent="neutral" surface="raised" />
        <FlatButton label="Primary" variant="primary" surface="raised" />
        <FlatButton label="Plain" variant="secondary" intent="neutral" />
      </>,
    );
    const raised = cls(styles, 'surfaceRaised');
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(raised);
    expect(screen.getByRole('button', { name: 'Tertiary' })).toHaveClass(raised);
    expect(screen.getByRole('button', { name: 'Primary' })).not.toHaveClass(raised);
    expect(screen.getByRole('button', { name: 'Plain' })).not.toHaveClass(raised);
  });

  it(c.depthRaised, () => {
    render(
      <>
        <FlatButton depth="raised" label="Save" variant="primary" intent="brand" size="sm" pill />
        <FlatButton depth="raised" label="Cancel" variant="secondary" intent="neutral" />
        <FlatButton depth="raised" label="Plain" variant="tertiary" />
      </>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).toHaveClass(
      cls(raisedStyles, 'button'),
      cls(raisedStyles, 'variantPrimary'),
      cls(raisedStyles, 'intentBrand'),
      cls(raisedStyles, 'sizeSm'),
      cls(raisedStyles, 'pill'),
    );
    expect(save).not.toHaveAttribute('data-size');
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect(cancel).toHaveClass(cls(raisedStyles, 'variantSecondary'), cls(raisedStyles, 'intentNeutral'));
    expect(cancel).not.toHaveClass(cls(raisedStyles, 'sizeSm'));
    expect(screen.getByRole('button', { name: 'Plain' })).toHaveClass(cls(styles, 'button'), cls(styles, 'variantTertiary'));
  });

  it(c.depthRaisedIconOnly, async () => {
    const onClick = vi.fn();
    render(
      <>
        <FlatButton depth="raised" iconOnly label="Send" variant="primary" intent="brand" swapSoloIcon={<svg data-testid="send" />} onClick={onClick} />
        <FlatButton depth="raised" label="Off" variant="secondary" intent="neutral" disabled onClick={onClick} />
      </>,
    );
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toHaveClass(cls(raisedStyles, 'onlyIcon'));
    expect(screen.getByTestId('send')).toBeInTheDocument();
    await userEvent.click(send);
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Off' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.surfaceInk, () => {
    render(
      <>
        <FlatButton label="Secondary" variant="secondary" intent="neutral" surface="ink" />
        <FlatButton label="Fold" variant="tertiary" intent="neutral" surface="ink" iconOnly />
        <FlatButton label="Primary" variant="primary" surface="ink" />
        <FlatButton label="Plain" variant="tertiary" intent="neutral" />
      </>,
    );
    const ink = cls(styles, 'surfaceInk');
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(ink);
    expect(screen.getByRole('button', { name: 'Fold' })).toHaveClass(ink);
    expect(screen.getByRole('button', { name: 'Fold' })).not.toHaveClass(cls(styles, 'surfaceRaised'));
    expect(screen.getByRole('button', { name: 'Primary' })).not.toHaveClass(ink);
    expect(screen.getByRole('button', { name: 'Plain' })).not.toHaveClass(ink);
  });

  it(c.roundSize, () => {
    render(
      <>
        {([26, 28, 30] as const).map((n) => (
          <FlatButton key={n} label={`Round ${n}`} variant="secondary" intent="neutral" surface="raised" iconOnly roundSize={n} />
        ))}
        <FlatButton label="Text" variant="secondary" roundSize={30} />
      </>,
    );
    for (const n of [26, 28, 30]) {
      const button = screen.getByRole('button', { name: `Round ${n}` });
      expect(button).toHaveClass(cls(styles, 'round'), cls(styles, 'iconOnly'));
      expect(button).toHaveAttribute('data-round', String(n));
    }
    const text = screen.getByRole('button', { name: 'Text' });
    expect(text).not.toHaveClass(cls(styles, 'round'));
    expect(text).not.toHaveAttribute('data-round');
  });

  it(c.elementRef, () => {
    const button = createRef<HTMLButtonElement>();
    const link = createRef<HTMLButtonElement>();
    render(
      <>
        <FlatButton ref={button} label="Save" />
        <FlatButton ref={link} label="Docs" href="/docs" />
      </>,
    );
    expect(button.current).toBe(screen.getByRole('button'));
    expect(link.current).toBe(screen.getByRole('link'));
  });

  it(c.axe, async () => {
    const { container } = render(
      <>
        <FlatButton label="Save" />
        <FlatButton label="Menu" iconOnly />
        <FlatButton label="Busy" loading />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(`${c.name} (batch 6a)`, () => {
  it(c.size44, () => {
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft', 'quiet', 'white'] as const) {
      const { unmount } = render(<FlatButton label={`S ${variant}`} variant={variant} size="44" pill />);
      const button = screen.getByRole('button', { name: `S ${variant}` });
      expect(button).toHaveAttribute('data-size', '44');
      expect(button).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.done, () => {
    const { rerender, container } = render(<FlatButton label="Copy" doneLabel="Copied" />);
    const button = screen.getByRole('button');
    expect(button).not.toHaveClass(cls(styles, 'done'));
    // Both labels are in the layout; only the idle one is exposed.
    expect(container.textContent).toContain('Copied');
    expect(button).toHaveAccessibleName('Copy');
    rerender(<FlatButton label="Copy" doneLabel="Copied" done />);
    expect(button).toHaveClass(cls(styles, 'done'));
    expect(button).toHaveAccessibleName('Copied');
    expect(button.querySelector('[aria-live="polite"]')).not.toBeNull();
    expect(button.querySelector('svg path[d*="M"]')).not.toBeNull();
  });

  it('holdWidth={false} lets the idle label set the width until done', () => {
    render(<FlatButton label="Save" doneLabel="Saved to library" holdWidth={false} />);
    const label = screen.getByRole('button').querySelector('[aria-live="polite"]');
    expect(label).toHaveClass(cls(styles, 'labelFit'));
  });

  it(c.softDisabled, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Apply" softDisabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveClass(cls(styles, 'disabled'), cls(styles, 'softDisabled'));
    await userEvent.tab();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.quiet, () => {
    render(<FlatButton label="Clear all" variant="quiet" bare leftIcon={false} rightIcon={false} />);
    const button = screen.getByRole('button', { name: 'Clear all' });
    expect(button).toHaveClass(cls(styles, 'variantQuiet'), cls(styles, 'bare'));
  });

  it(c.white, () => {
    render(<FlatButton label="Dismiss" variant="white" pill />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'variantWhite'), cls(styles, 'pill'));
  });

  it(c.dashed, () => {
    render(<FlatButton label="Add" variant="secondary" intent="neutral" dashed pill />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'dashed'), cls(styles, 'variantSecondary'));
    expect(screen.getByRole('button')).not.toHaveClass(cls(styles, 'dashedRow'));
    render(<FlatButton label="Improve" variant="secondary" intent="neutral" ai pill />);
    expect(screen.getByRole('button', { name: 'Improve' })).toHaveClass(cls(styles, 'ai'));
    expect(screen.getByRole('button', { name: 'Add' })).not.toHaveClass(cls(styles, 'ai'));
  });

  it(c.dashedRow, () => {
    render(<FlatButton label="Add event" variant="secondary" intent="neutral" dashed="row" />);
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'dashed'), cls(styles, 'dashedRow'));
  });

  it(c.compact, () => {
    const { unmount } = render(<FlatButton label="Square" variant="soft" size="44" compact />);
    expect(screen.getByRole('button', { name: 'Square' })).toHaveClass(cls(styles, 'compact'));
    expect(screen.getByRole('button', { name: 'Square' })).not.toHaveClass(cls(styles, 'pill'));
    unmount();
    render(<FlatButton label="Round" variant="white" size="sm" pill compact />);
    expect(screen.getByRole('button', { name: 'Round' })).toHaveClass(cls(styles, 'compact'), cls(styles, 'pill'));
  });

  it(c.iconWell, () => {
    const { unmount } = render(<FlatButton label="Start free" variant="primary" intent="ink" pill size="44" leftIcon={false} iconWell />);
    expect(screen.getByRole('button', { name: 'Start free' })).toHaveClass(cls(styles, 'iconWell'));
    unmount();
    render(<FlatButton label="Start free" variant="secondary" leftIcon={false} iconWell />);
    expect(screen.getByRole('button', { name: 'Start free' })).not.toHaveClass(cls(styles, 'iconWell'));
  });

  it(c.chevron, async () => {
    const { rerender, container } = render(<FlatButton label="Options" variant="quiet" bare chevron expanded={false} aria-controls="p" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'p');
    expect(container.querySelector(`.${cls(styles, 'chevron')}`)).not.toBeNull();
    rerender(<FlatButton label="Options" variant="quiet" bare chevron expanded aria-controls="p" />);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    rerender(<FlatButton label="Options" />);
    expect(button).not.toHaveAttribute('aria-expanded');
  });

  it(c.avatar, () => {
    const { container } = render(<FlatButton label="Ada" variant="soft" pill chevron avatar={<img alt="" src="a.png" />} />);
    const button = screen.getByRole('button', { name: 'Ada' });
    expect(button).toHaveClass(cls(styles, 'hasAvatar'));
    expect(container.querySelector(`.${cls(styles, 'avatarSlot')} img`)).not.toBeNull();
    // chevron only: the avatar replaces the left icon, the chevron the right one.
    expect(container.querySelectorAll(`.${cls(styles, 'iconSlot')}`)).toHaveLength(1);
  });

  it(c.progressTones, () => {
    const { container, rerender } = render(<FlatButton label="Stop" progress={50} progressTone="error" progressMark="stop" trailing={<kbd>esc</kbd>} />);
    const ring = container.querySelector(`.${cls(styles, 'ring')}`)!;
    expect(ring).toHaveClass(cls(styles, 'ringError'));
    expect(container.querySelector(`.${cls(styles, 'ringMark')}`)).not.toBeNull();
    expect(container.querySelector(`.${cls(styles, 'trailing')} kbd`)).toHaveTextContent('esc');
    rerender(<FlatButton label="Done" progress={100} progressMark="check" />);
    expect(container.querySelector(`.${cls(styles, 'ring')}`)).toHaveClass(cls(styles, 'ringDone'));
    expect(container.querySelector(`.${cls(styles, 'ringTick')}`)).not.toBeNull();
    rerender(<FlatButton label="Paused" progress={30} progressTone="paused" />);
    expect(container.querySelector(`.${cls(styles, 'ring')}`)).toHaveClass(cls(styles, 'ringPaused'));
  });

  it(c.progress, () => {
    const { container, rerender } = render(<FlatButton label="Undo" variant="soft" leftIcon progress={40} progressDuration={5000} />);
    const arc = container.querySelector<SVGCircleElement>(`.${cls(styles, 'ringArc')}`)!;
    expect(arc.style.strokeDashoffset).toBe('60');
    expect(arc.style.getPropertyValue('--btn-ring-duration')).toBe('5000ms');
    expect(screen.getByRole('button')).toHaveAccessibleName('Undo');
    rerender(<FlatButton label="Undo" variant="soft" progress={250} />);
    expect(container.querySelector<SVGCircleElement>(`.${cls(styles, 'ringArc')}`)!.style.strokeDashoffset).toBe('0');
  });
});

describe(l.name, () => {
  it(l.asButton, () => {
    render(<LinkButton label="Learn more" />);
    expect(screen.getByRole('button', { name: 'Learn more' })).toHaveAttribute('type', 'button');
  });

  it(l.asLink, () => {
    render(<LinkButton label="Docs" href="/docs" />);
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
  });

  it(l.click, async () => {
    const onClick = vi.fn();
    render(<LinkButton label="Learn more" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(l.disabledButton, async () => {
    const onClick = vi.fn();
    render(<LinkButton label="Learn more" disabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('tabindex', '-1');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(l.disabledLink, async () => {
    const onClick = vi.fn();
    render(<LinkButton label="Docs" href="/docs" disabled onClick={onClick} />);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(l.intent, () => {
    render(<LinkButton label="Delete" intent="error" defaultUnderline />);
    expect(screen.getByRole('button')).toHaveClass(cls(linkStyles, 'intentError'), cls(linkStyles, 'underline'));
  });

  it(l.intentInk, () => {
    render(<LinkButton label="Read reviews" intent="ink" defaultUnderline />);
    expect(screen.getByRole('button')).toHaveClass(cls(linkStyles, 'intentInk'), cls(linkStyles, 'underline'));
  });

  it(l.elementRef, () => {
    const button = createRef<HTMLButtonElement | HTMLAnchorElement>();
    const link = createRef<HTMLButtonElement | HTMLAnchorElement>();
    render(
      <>
        <LinkButton ref={button} label="More" />
        <LinkButton ref={link} label="Docs" href="/docs" />
      </>,
    );
    expect(button.current).toBe(screen.getByRole('button'));
    expect(link.current).toBe(screen.getByRole('link'));
  });

  it(l.axe, async () => {
    const { container } = render(
      <>
        <LinkButton label="Action" />
        <LinkButton label="Docs" href="/docs" />
        <LinkButton label="Off" href="/docs" disabled />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(x.name, () => {
  it(x.elementRef, () => {
    const close = createRef<HTMLButtonElement>();
    render(<CloseButton ref={close} />);
    expect(close.current).toBe(screen.getByRole('button', { name: 'Close' }));
  });
});
