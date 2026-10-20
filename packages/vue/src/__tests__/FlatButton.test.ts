import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import FlatButton from '../components/FlatButton/FlatButton.vue';
import LinkButton from '../components/LinkButton/LinkButton.vue';
import CloseButton from '../internal/CloseButton.vue';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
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

  it(c.iconOnly, () => {
    render(FlatButton, { props: { label: 'Open menu', iconOnly: true } });
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveClass(cls(styles, 'iconOnly'));
    expect(button).not.toHaveTextContent('Open menu');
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
