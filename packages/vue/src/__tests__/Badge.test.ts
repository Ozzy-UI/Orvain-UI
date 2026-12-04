import { fireEvent, render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import Badge from '../components/Badge/Badge.vue';
import Tag from '../components/Tag/Tag.vue';
import Avatar from '../components/Avatar/Avatar.vue';
import styles from '@orvain/styles/components/Badge/Badge.module.css';
import { avatar as a, badge as c, tag as t } from '../../../../tests/cases/Badge';
import { axe, cls } from './utils';

const svg = () => h('svg');

describe(c.name, () => {
  it(c.label, () => {
    render(Badge, { props: { label: 'New' } });
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it(c.variant, () => {
    const { container } = render(Badge, {
      props: { label: '3', intent: 'error', appearance: 'tint', pill: true, size: 'lg' },
    });
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cls(styles, 'intentError'), cls(styles, 'appTint'), cls(styles, 'pill'), cls(styles, 'sizeLg'));
    expect(root).toHaveAttribute('data-intent', 'error');
    expect(root).toHaveAttribute('data-appearance', 'tint');
    expect(root).toHaveAttribute('data-size', 'lg');
  });

  it(c.softXs, () => {
    const { container } = render(Badge, {
      props: { label: '+4', intent: 'warning', appearance: 'soft', pill: true, size: 'xs' },
    });
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cls(styles, 'intentWarning'), cls(styles, 'appSoft'), cls(styles, 'sizeXs'));
    expect(root).not.toHaveClass(cls(styles, 'sizeSm'), cls(styles, 'outlineBorder'));
    expect(root).toHaveAttribute('data-appearance', 'soft');
    expect(root).toHaveAttribute('data-size', 'xs');
  });

  it(c.size2xs, async () => {
    const { container, rerender } = render(Badge, {
      props: { label: '3', intent: 'error', appearance: 'soft', pill: true, size: '2xs' },
    });
    const root = () => container.firstElementChild!;
    expect(root()).toHaveClass(cls(styles, 'size2xs'), cls(styles, 'pill'));
    expect(root()).not.toHaveClass(cls(styles, 'sizeXs'), cls(styles, 'sizeSm'), cls(styles, 'sizeLg'));
    expect(root()).toHaveAttribute('data-size', '2xs');
    await rerender({ label: 'Draft', size: '2xs', pill: false });
    expect(root()).toHaveClass(cls(styles, 'size2xs'));
    expect(root()).not.toHaveClass(cls(styles, 'pill'));
  });

  it(c.statusDot, async () => {
    const { container, rerender } = render(Badge, {
      props: { label: 'Live', intent: 'success', appearance: 'soft', pill: true, statusDot: true },
    });
    const root = () => container.firstElementChild!;
    const dot = () => root().querySelector(`.${cls(styles, 'statusDot')}`);
    expect(dot()).toHaveAttribute('aria-hidden', 'true');
    expect(root()).toHaveClass(cls(styles, 'hasStatusDot'));
    expect(root()).toHaveAttribute('data-status-dot', 'true');
    // The dot comes before the label, and the label is still the badge's text.
    expect(root().firstElementChild).toBe(dot());
    expect(root()).toHaveTextContent('Live');
    await rerender({ statusDot: false });
    expect(dot()).toBeNull();
    expect(root()).not.toHaveClass(cls(styles, 'hasStatusDot'));
    expect(root()).not.toHaveAttribute('data-status-dot');
  });

  it(c.statusDotColor, async () => {
    const { container, rerender } = render(Badge, { props: { label: 'Live', statusDot: true, dotColor: 'success' } });
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--bdg-dot')).toContain('success');
    // Types that draw their own slot, and the label-less squares, keep a single dot.
    await rerender({ type: 'withDot' });
    expect(container.querySelector(`.${cls(styles, 'statusDot')}`)).toBeNull();
    await rerender({ label: '3', type: 'numberOnly' });
    expect(container.querySelector(`.${cls(styles, 'statusDot')}`)).toBeNull();
    expect(container.firstElementChild).not.toHaveClass(cls(styles, 'hasStatusDot'));
  });

  it(c.onPhoto, () => {
    const { container } = render(Badge, { props: { label: '$650 night', appearance: 'onPhoto', size: 'md' } });
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cls(styles, 'appOnPhoto'));
    expect(root).toHaveAttribute('data-appearance', 'onPhoto');
    expect(root).not.toHaveClass(cls(styles, 'outlineBorder'));
    expect(screen.getByText('$650 night')).toBeInTheDocument();
  });

  it(c.iconOnlyNamed, () => {
    render(Badge, { props: { type: 'iconOnly' }, attrs: { 'aria-label': 'Verified' }, slots: { leadingIcon: svg } });
    expect(screen.getByRole('img', { name: 'Verified' })).toBeInTheDocument();
  });

  it(c.iconOnlyUnnamed, () => {
    const { container } = render(Badge, { props: { type: 'iconOnly' }, slots: { leadingIcon: svg } });
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.disabled, () => {
    render(
      defineComponent(() => () =>
        h('div', [h(Badge, { label: 'Archived', intent: 'disabled' }), h(Badge, { label: 'New', intent: 'neutral' })]),
      ),
    );
    expect(screen.getByText('Archived').parentElement).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('New').parentElement).not.toHaveAttribute('aria-disabled');
  });

  it(c.onDark, () => {
    render(
      defineComponent(() => () =>
        h('div', [
          h(Badge, { appearance: 'onDark', intent: 'warning', statusDot: true }, () => 'Waiting'),
          h(Badge, { appearance: 'onDark', intent: 'neutral' }, () => '04:12'),
        ]),
      ),
    );
    const waiting = screen.getByText('Waiting').parentElement!;
    expect(waiting).toHaveClass(cls(styles, 'appOnDark'), cls(styles, 'intentWarning'), cls(styles, 'hasStatusDot'));
    expect(waiting).toHaveAttribute('data-appearance', 'onDark');
    expect(screen.getByText('04:12').parentElement).not.toHaveClass(cls(styles, 'hasStatusDot'));
  });

  it(c.count, () => {
    const { container } = render(
      defineComponent(() => () =>
        h('div', [h(Badge, { count: 5 }), h(Badge, { count: 128, rollCount: true }), h(Badge, { count: 9, label: 'New' })]),
      ),
    );
    const [still, rolling, labelled] = [...container.firstElementChild!.children] as HTMLElement[];
    expect(still).toHaveTextContent('5');
    expect(still!.querySelector(`.${cls(styles, 'roll')}`)).toBeNull();
    expect(rolling!.querySelector(`.${cls(styles, 'roll')}`)).toHaveAttribute('data-value', '128');
    expect(rolling!.querySelector(`.${cls(styles, 'roll')} > :not([aria-hidden])`)).toHaveTextContent('128');
    expect(labelled).toHaveTextContent('New');
  });

  it(c.hideZero, async () => {
    const { container, rerender } = render(Badge, { props: { count: 0, rollCount: true, hideZero: true } });
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cls(styles, 'hidesZero'), cls(styles, 'zero'));
    expect(root).toHaveAttribute('aria-hidden', 'true');
    await rerender({ count: 3 });
    expect(root).not.toHaveClass(cls(styles, 'zero'));
    expect(root).not.toHaveAttribute('aria-hidden');
    await rerender({ count: 0, hideZero: false });
    expect(root).not.toHaveClass(cls(styles, 'zero'));
  });

  it(c.axe, async () => {
    const { container } = render(
      defineComponent(() => () =>
        h('div', [
          h(Badge, { label: 'New' }),
          h(Badge, { label: 'Archived', intent: 'disabled' }),
          h(Badge, { type: 'iconOnly', 'aria-label': 'Verified' }, { leadingIcon: svg }),
          h(Badge, { type: 'withDot', label: 'Online' }),
          h(Badge, { label: 'Live', appearance: 'soft', pill: true, statusDot: true, size: '2xs' }),
          h(Badge, { label: '$650 night', appearance: 'onPhoto' }),
        ]),
      ),
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(t.name, () => {
  it(t.static, () => {
    render(Tag, { slots: { default: 'Design' } });
    expect(screen.getByText('Design')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(t.dismiss, async () => {
    const { emitted } = render(Tag, { props: { dismissible: true }, slots: { default: 'Design' } });
    await userEvent.click(screen.getByRole('button', { name: 'Remove Design' }));
    expect(emitted('dismiss')).toHaveLength(1);
  });

  it(t.dismissDisabled, async () => {
    const { rerender } = render(Tag, {
      props: { dismissible: true, disabled: true },
      slots: { default: 'Design' },
    });
    expect(screen.getByRole('button', { name: 'Remove Design' })).toBeDisabled();
    await rerender({ variant: 'v1', dismissible: true, state: 'disabled' });
    expect(screen.getByRole('button', { name: 'Remove Design' })).toBeDisabled();
  });

  it(t.toggle, async () => {
    const values: boolean[] = [];
    const Controlled = defineComponent(() => {
      const selected = ref(false);
      return () =>
        h(
          Tag,
          {
            selected: selected.value,
            'onUpdate:selected': (next: boolean) => {
              values.push(next);
              selected.value = next;
            },
          },
          { default: () => 'Design' },
        );
    });
    render(Controlled);
    const button = screen.getByRole('button', { name: 'Design' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    button.focus();
    await userEvent.keyboard(' ');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(values).toEqual([true, false]);
  });

  it(t.toggleDisabled, async () => {
    const { emitted } = render(Tag, {
      props: { selected: false, disabled: true },
      slots: { default: 'Design' },
    });
    const button = screen.getByRole('button', { name: 'Design' });
    expect(button).toBeDisabled();
    await fireEvent.click(button);
    expect(emitted('update:selected')).toBeUndefined();
  });

  it(t.axe, async () => {
    const { container } = render(
      defineComponent(() => () =>
        h('div', [
          h(Tag, null, { default: () => 'Static' }),
          h(Tag, { dismissible: true }, { default: () => 'Removable' }),
          h(Tag, { selected: true }, { default: () => 'Filter' }),
          h(Tag, { selected: true, dismissible: true }, { default: () => 'Both' }),
        ]),
      ),
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(a.name, () => {
  it(a.named, () => {
    render(Avatar, { props: { src: '/jane.png', name: 'Jane Cooper' } });
    const img = screen.getByRole('img', { name: 'Jane Cooper' });
    expect(img.querySelector('img')).toHaveAttribute('alt', 'Jane Cooper');
  });

  it(a.initials, () => {
    render(Avatar, { props: { variant: 'text', name: 'Jane Cooper' } });
    expect(screen.getByRole('img', { name: 'Jane Cooper' }).querySelector('[data-initials="JC"]')).not.toBeNull();
  });

  it(a.status, () => {
    render(Avatar, { props: { variant: 'text', name: 'Jane Cooper', showOnlineStatus: true, showVerifiedBadge: true } });
    expect(screen.getByRole('img', { name: 'Jane Cooper, online, verified' })).toBeInTheDocument();
  });

  it(a.size, () => {
    render(Avatar, { props: { variant: 'text', name: 'Jane', size: 48 } });
    expect(screen.getByRole('img', { name: 'Jane' })).toHaveAttribute('data-size', '48');
  });

  it(a.axe, async () => {
    const { container } = render(
      defineComponent(() => () =>
        h('div', [
          h(Avatar, { src: '/jane.png', name: 'Jane Cooper' }),
          h(Avatar, { variant: 'text', name: 'Jane Cooper', showOnlineStatus: true }),
          h(Avatar, { variant: 'icon', 'aria-label': 'Guest' }),
        ]),
      ),
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
