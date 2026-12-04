import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import FlatButton from '../components/FlatButton/FlatButton.vue';
import LinkButton from '../components/LinkButton/LinkButton.vue';
import CloseButton from '../internal/CloseButton.vue';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import raisedStyles from '@orvain/styles/components/FlatButton/FlatButtonRaised.module.css';
import linkStyles from '@orvain/styles/components/LinkButton/LinkButton.module.css';
import { closeButton as x, flatButton as c, linkButton as l } from '../../../../tests/cases/FlatButton';
import { axe, cls } from './utils';

/** Mounts `component` with a template ref and returns that ref's instance. */
function renderWithRef<T>(component: T, props: Record<string, unknown>) {
  const instance = ref<{ $el: unknown; el?: unknown } | null>(null);
  render(defineComponent(() => () => h(component as never, { ...props, ref: instance })));
  return instance;
}

describe(c.name, () => {
  it(c.role, () => {
    render(FlatButton, { props: { label: 'Save' } });
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it(c.variant, () => {
    render(FlatButton, { props: { label: 'Go', variant: 'secondary', intent: 'error', pill: true, size: 'sm' } });
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button).toHaveClass(cls(styles, 'variantSecondary'), cls(styles, 'intentError'), cls(styles, 'pill'));
    expect(button).not.toHaveClass(cls(styles, 'variantPrimary'));
    expect(button).toHaveAttribute('data-size', 'sm');
  });

  it(c.size36, () => {
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft'] as const) {
      const { unmount } = render(FlatButton, { props: { label: `S ${variant}`, variant, size: 'xsm', pill: true } });
      const button = screen.getByRole('button', { name: `S ${variant}` });
      expect(button).toHaveAttribute('data-size', 'xsm');
      expect(button).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.size28, () => {
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft'] as const) {
      const { unmount } = render(FlatButton, { props: { label: `S ${variant}`, variant, size: '3xs', pill: true } });
      const button = screen.getByRole('button', { name: `S ${variant}` });
      expect(button).toHaveAttribute('data-size', '3xs');
      expect(button).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.inverse, async () => {
    const onClick = vi.fn();
    for (const variant of ['primary', 'secondary', 'tertiary'] as const) {
      const { unmount } = render(FlatButton, { props: { label: `I ${variant}`, variant, intent: 'inverse' } });
      const button = screen.getByRole('button', { name: `I ${variant}` });
      expect(button).toHaveClass(cls(styles, 'intentInverse'), cls(styles, `variant${variant[0]!.toUpperCase()}${variant.slice(1)}`));
      expect(button).not.toHaveClass(cls(styles, 'intentInverseOnDark'));
      unmount();
    }
    render(FlatButton, { props: { label: 'Undo', intent: 'inverse' }, attrs: { onClick } });
    screen.getByRole('button', { name: 'Undo' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.soft, () => {
    render(FlatButton, { props: { label: 'Log in', variant: 'soft', size: 'sm' } });
    const soft = screen.getByRole('button', { name: 'Log in' });
    expect(soft).toHaveClass(cls(styles, 'variantSoft'));
    expect(soft).not.toHaveClass(cls(styles, 'variantPrimary'));
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft'] as const) {
      const { unmount } = render(FlatButton, { props: { label: `P ${variant}`, variant, pill: true } });
      expect(screen.getByRole('button', { name: `P ${variant}` })).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.surface, () => {
    render(FlatButton, { props: { label: 'Secondary', variant: 'secondary', intent: 'neutral', surface: 'raised' } });
    render(FlatButton, { props: { label: 'Tertiary', variant: 'tertiary', intent: 'neutral', surface: 'raised' } });
    render(FlatButton, { props: { label: 'Primary', variant: 'primary', surface: 'raised' } });
    render(FlatButton, { props: { label: 'Plain', variant: 'secondary', intent: 'neutral' } });
    const raised = cls(styles, 'surfaceRaised');
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(raised);
    expect(screen.getByRole('button', { name: 'Tertiary' })).toHaveClass(raised);
    expect(screen.getByRole('button', { name: 'Primary' })).not.toHaveClass(raised);
    expect(screen.getByRole('button', { name: 'Plain' })).not.toHaveClass(raised);
  });

  it(c.depthRaised, () => {
    render(FlatButton, { props: { depth: 'raised', label: 'Save', variant: 'primary', intent: 'brand', size: 'sm', pill: true } });
    render(FlatButton, { props: { depth: 'raised', label: 'Cancel', variant: 'secondary', intent: 'neutral' } });
    render(FlatButton, { props: { depth: 'raised', label: 'Plain', variant: 'tertiary' } });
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
    render(FlatButton, {
      props: { depth: 'raised', iconOnly: true, label: 'Send', variant: 'primary', intent: 'brand' },
      attrs: { onClick },
      slots: { swapSoloIcon: '<svg data-testid="send" />' },
    });
    render(FlatButton, { props: { depth: 'raised', label: 'Off', variant: 'secondary', intent: 'neutral', disabled: true }, attrs: { onClick } });
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toHaveClass(cls(raisedStyles, 'onlyIcon'));
    expect(screen.getByTestId('send')).toBeInTheDocument();
    await userEvent.click(send);
    expect(onClick).toHaveBeenCalledTimes(1);
    await fireEvent.click(screen.getByRole('button', { name: 'Off' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.surfaceInk, () => {
    render(FlatButton, { props: { label: 'Secondary', variant: 'secondary', intent: 'neutral', surface: 'ink' } });
    render(FlatButton, { props: { label: 'Fold', variant: 'tertiary', intent: 'neutral', surface: 'ink', iconOnly: true } });
    render(FlatButton, { props: { label: 'Primary', variant: 'primary', surface: 'ink' } });
    render(FlatButton, { props: { label: 'Plain', variant: 'tertiary', intent: 'neutral' } });
    const ink = cls(styles, 'surfaceInk');
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass(ink);
    expect(screen.getByRole('button', { name: 'Fold' })).toHaveClass(ink);
    expect(screen.getByRole('button', { name: 'Fold' })).not.toHaveClass(cls(styles, 'surfaceRaised'));
    expect(screen.getByRole('button', { name: 'Primary' })).not.toHaveClass(ink);
    expect(screen.getByRole('button', { name: 'Plain' })).not.toHaveClass(ink);
  });

  it(c.roundSize, () => {
    for (const n of [26, 28, 30] as const) {
      render(FlatButton, { props: { label: `Round ${n}`, variant: 'secondary', intent: 'neutral', surface: 'raised', iconOnly: true, roundSize: n } });
    }
    render(FlatButton, { props: { label: 'Text', variant: 'secondary', roundSize: 30 } });
    for (const n of [26, 28, 30]) {
      const button = screen.getByRole('button', { name: `Round ${n}` });
      expect(button).toHaveClass(cls(styles, 'round'), cls(styles, 'iconOnly'));
      expect(button).toHaveAttribute('data-round', String(n));
    }
    const text = screen.getByRole('button', { name: 'Text' });
    expect(text).not.toHaveClass(cls(styles, 'round'));
    expect(text).not.toHaveAttribute('data-round');
  });

  it(c.iconOnly, () => {
    render(FlatButton, { props: { label: 'Open menu', iconOnly: true } });
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveClass(cls(styles, 'iconOnly'));
    expect(button).not.toHaveTextContent('Open menu');
  });

  it(c.paint, () => {
    render(FlatButton, { props: { label: 'Light', variant: 'primary', paint: 'yellow-light' } });
    render(FlatButton, { props: { label: 'Dark', variant: 'primary', paint: 'var(--brand-ink)', paintText: '#ffffff' } });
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
    render(FlatButton, { props: { label: 'Save' }, attrs: { onClick } });
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.keyboard, async () => {
    const onClick = vi.fn();
    render(FlatButton, { props: { label: 'Save' }, attrs: { onClick } });
    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it(c.disabled, async () => {
    const onClick = vi.fn();
    render(FlatButton, { props: { label: 'Save', disabled: true }, attrs: { onClick } });
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    // The stylesheet sets pointer-events: none; skip that check to prove native disabled blocks the click too.
    await userEvent.setup({ pointerEventsCheck: 0 }).click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.loading, async () => {
    const onClick = vi.fn();
    render(FlatButton, { props: { label: 'Save', loading: true }, attrs: { onClick } });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    await userEvent.tab();
    expect(button).toHaveFocus();
    await fireEvent.click(button);
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.elementRef, () => {
    // A template comment beside the root would make it a fragment in development
    // builds, and $el would be the fragment's anchor text node.
    expect(renderWithRef(FlatButton, { label: 'Save' }).value?.$el).toBe(screen.getByRole('button'));
    expect(renderWithRef(FlatButton, { label: 'Docs', href: '/docs' }).value?.$el).toBe(screen.getByRole('link'));
  });

  it(c.axe, async () => {
    const { container } = render(
      defineComponent(() => () => [
        h(FlatButton, { label: 'Save' }),
        h(FlatButton, { label: 'Menu', iconOnly: true }),
        h(FlatButton, { label: 'Busy', loading: true }),
      ]),
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(`${c.name} (batch 6a)`, () => {
  it(c.size44, () => {
    for (const variant of ['primary', 'secondary', 'tertiary', 'soft', 'quiet', 'white'] as const) {
      const { unmount } = render(FlatButton, { props: { label: `S ${variant}`, variant, size: '44', pill: true } });
      const button = screen.getByRole('button', { name: `S ${variant}` });
      expect(button).toHaveAttribute('data-size', '44');
      expect(button).toHaveClass(cls(styles, 'pill'));
      unmount();
    }
  });

  it(c.done, async () => {
    const { rerender, container } = render(FlatButton, { props: { label: 'Copy', doneLabel: 'Copied' } });
    const button = screen.getByRole('button');
    expect(button).not.toHaveClass(cls(styles, 'done'));
    expect(container.textContent).toContain('Copied');
    expect(button).toHaveAccessibleName('Copy');
    await rerender({ label: 'Copy', doneLabel: 'Copied', done: true });
    expect(button).toHaveClass(cls(styles, 'done'));
    expect(button).toHaveAccessibleName('Copied');
    expect(button.querySelector('[aria-live="polite"]')).not.toBeNull();
    expect(button.querySelector('svg path[d*="M"]')).not.toBeNull();
  });

  it('holdWidth={false} lets the idle label set the width until done', () => {
    render(FlatButton, { props: { label: 'Save', doneLabel: 'Saved to library', holdWidth: false } });
    const label = screen.getByRole('button').querySelector('[aria-live="polite"]');
    expect(label).toHaveClass(cls(styles, 'labelFit'));
  });

  it(c.softDisabled, async () => {
    const onClick = vi.fn();
    render(FlatButton, { props: { label: 'Apply', softDisabled: true }, attrs: { onClick } });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveClass(cls(styles, 'disabled'), cls(styles, 'softDisabled'));
    await userEvent.tab();
    expect(button).toHaveFocus();
    await fireEvent.click(button);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.quiet, () => {
    render(FlatButton, { props: { label: 'Clear all', variant: 'quiet', bare: true, leftIcon: false, rightIcon: false } });
    const button = screen.getByRole('button', { name: 'Clear all' });
    expect(button).toHaveClass(cls(styles, 'variantQuiet'), cls(styles, 'bare'));
  });

  it(c.white, () => {
    render(FlatButton, { props: { label: 'Dismiss', variant: 'white', pill: true } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'variantWhite'), cls(styles, 'pill'));
  });

  it(c.dashed, () => {
    render(FlatButton, { props: { label: 'Add', variant: 'secondary', intent: 'neutral', dashed: true, pill: true } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'dashed'), cls(styles, 'variantSecondary'));
    expect(screen.getByRole('button')).not.toHaveClass(cls(styles, 'dashedRow'));
    render(FlatButton, { props: { label: 'Improve', variant: 'secondary', intent: 'neutral', ai: true, pill: true } });
    expect(screen.getByRole('button', { name: 'Improve' })).toHaveClass(cls(styles, 'ai'));
    expect(screen.getByRole('button', { name: 'Add' })).not.toHaveClass(cls(styles, 'ai'));
  });

  it(c.dashedRow, () => {
    render(FlatButton, { props: { label: 'Add event', variant: 'secondary', intent: 'neutral', dashed: 'row' } });
    expect(screen.getByRole('button')).toHaveClass(cls(styles, 'dashed'), cls(styles, 'dashedRow'));
  });

  it(c.compact, () => {
    const { unmount } = render(FlatButton, { props: { label: 'Square', variant: 'soft', size: '44', compact: true } });
    expect(screen.getByRole('button', { name: 'Square' })).toHaveClass(cls(styles, 'compact'));
    expect(screen.getByRole('button', { name: 'Square' })).not.toHaveClass(cls(styles, 'pill'));
    unmount();
    render(FlatButton, { props: { label: 'Round', variant: 'white', size: 'sm', pill: true, compact: true } });
    expect(screen.getByRole('button', { name: 'Round' })).toHaveClass(cls(styles, 'compact'), cls(styles, 'pill'));
  });

  it(c.iconWell, () => {
    const { unmount } = render(FlatButton, { props: { label: 'Start free', variant: 'primary', intent: 'ink', pill: true, size: '44', leftIcon: false, iconWell: true } });
    expect(screen.getByRole('button', { name: 'Start free' })).toHaveClass(cls(styles, 'iconWell'));
    unmount();
    render(FlatButton, { props: { label: 'Start free', variant: 'secondary', leftIcon: false, iconWell: true } });
    expect(screen.getByRole('button', { name: 'Start free' })).not.toHaveClass(cls(styles, 'iconWell'));
  });

  it(c.chevron, async () => {
    const base = { label: 'Options', variant: 'quiet' as const, bare: true, chevron: true };
    const { rerender, container } = render(FlatButton, { props: { ...base, expanded: false }, attrs: { 'aria-controls': 'p' } });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'p');
    expect(container.querySelector(`.${cls(styles, 'chevron')}`)).not.toBeNull();
    await rerender({ ...base, expanded: true });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await rerender({ label: 'Options', variant: 'primary' as const, bare: false, chevron: false, expanded: undefined });
    expect(button).not.toHaveAttribute('aria-expanded');
  });

  it(c.avatar, () => {
    const { container } = render(FlatButton, {
      props: { label: 'Ada', variant: 'soft', pill: true, chevron: true },
      slots: { avatar: () => h('img', { alt: '', src: 'a.png' }) },
    });
    const button = screen.getByRole('button', { name: 'Ada' });
    expect(button).toHaveClass(cls(styles, 'hasAvatar'));
    expect(container.querySelector(`.${cls(styles, 'avatarSlot')} img`)).not.toBeNull();
    expect(container.querySelectorAll(`.${cls(styles, 'iconSlot')}`)).toHaveLength(1);
  });

  it(c.progressTones, async () => {
    const { container, rerender } = render(FlatButton, {
      props: { label: 'Stop', progress: 50, progressTone: 'error', progressMark: 'stop' },
      slots: { trailing: '<kbd>esc</kbd>' },
    });
    expect(container.querySelector(`.${cls(styles, 'ring')}`)).toHaveClass(cls(styles, 'ringError'));
    expect(container.querySelector(`.${cls(styles, 'ringMark')}`)).not.toBeNull();
    expect(container.querySelector(`.${cls(styles, 'trailing')} kbd`)).toHaveTextContent('esc');
    await rerender({ label: 'Done', progress: 100, progressTone: 'default', progressMark: 'check' });
    expect(container.querySelector(`.${cls(styles, 'ring')}`)).toHaveClass(cls(styles, 'ringDone'));
    expect(container.querySelector(`.${cls(styles, 'ringTick')}`)).not.toBeNull();
    await rerender({ label: 'Paused', progress: 30, progressTone: 'paused', progressMark: undefined });
    expect(container.querySelector(`.${cls(styles, 'ring')}`)).toHaveClass(cls(styles, 'ringPaused'));
  });

  it(c.progress, async () => {
    const { container, rerender } = render(FlatButton, { props: { label: 'Undo', variant: 'soft', leftIcon: true, progress: 40, progressDuration: 5000 } });
    const arc = container.querySelector<SVGCircleElement>(`.${cls(styles, 'ringArc')}`)!;
    expect(arc.style.strokeDashoffset).toBe('60');
    expect(arc.style.getPropertyValue('--btn-ring-duration')).toBe('5000ms');
    expect(screen.getByRole('button')).toHaveAccessibleName('Undo');
    await rerender({ label: 'Undo', variant: 'soft', progress: 250 });
    expect(container.querySelector<SVGCircleElement>(`.${cls(styles, 'ringArc')}`)!.style.strokeDashoffset).toBe('0');
  });
});

describe(l.name, () => {
  it(l.asButton, () => {
    render(LinkButton, { props: { label: 'Learn more' } });
    expect(screen.getByRole('button', { name: 'Learn more' })).toHaveAttribute('type', 'button');
  });

  it(l.asLink, () => {
    render(LinkButton, { props: { label: 'Docs', href: '/docs' } });
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
  });

  it(l.click, async () => {
    const { emitted } = render(LinkButton, { props: { label: 'Learn more' } });
    await userEvent.click(screen.getByRole('button'));
    expect(emitted('click')).toHaveLength(1);
  });

  it(l.disabledButton, async () => {
    const { emitted } = render(LinkButton, { props: { label: 'Learn more', disabled: true } });
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('tabindex', '-1');
    await fireEvent.click(button);
    expect(emitted('click')).toBeUndefined();
  });

  it(l.disabledLink, async () => {
    const { emitted } = render(LinkButton, { props: { label: 'Docs', href: '/docs', disabled: true } });
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    await fireEvent.click(link);
    expect(emitted('click')).toBeUndefined();
  });

  it(l.intent, () => {
    render(LinkButton, { props: { label: 'Delete', intent: 'error', defaultUnderline: true } });
    expect(screen.getByRole('button')).toHaveClass(cls(linkStyles, 'intentError'), cls(linkStyles, 'underline'));
  });

  it(l.intentInk, () => {
    render(LinkButton, { props: { label: 'Read reviews', intent: 'ink', defaultUnderline: true } });
    expect(screen.getByRole('button')).toHaveClass(cls(linkStyles, 'intentInk'), cls(linkStyles, 'underline'));
  });

  it(l.elementRef, () => {
    expect(renderWithRef(LinkButton, { label: 'More' }).value?.$el).toBe(screen.getByRole('button'));
    expect(renderWithRef(LinkButton, { label: 'Docs', href: '/docs' }).value?.$el).toBe(screen.getByRole('link'));
  });

  it(l.axe, async () => {
    const { container } = render(
      defineComponent(() => () => [
        h(LinkButton, { label: 'Action' }),
        h(LinkButton, { label: 'Docs', href: '/docs' }),
        h(LinkButton, { label: 'Off', href: '/docs', disabled: true }),
      ]),
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(x.name, () => {
  it(x.elementRef, () => {
    const close = renderWithRef(CloseButton, {});
    const button = screen.getByRole('button', { name: 'Close' });
    expect(close.value?.el).toBe(button);
    expect(close.value?.$el).toBe(button);
  });
});
