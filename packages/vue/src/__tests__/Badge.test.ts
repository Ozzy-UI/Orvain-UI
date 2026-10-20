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

  it(c.axe, async () => {
    const { container } = render(
      defineComponent(() => () =>
        h('div', [
          h(Badge, { label: 'New' }),
          h(Badge, { label: 'Archived', intent: 'disabled' }),
          h(Badge, { type: 'iconOnly', 'aria-label': 'Verified' }, { leadingIcon: svg }),
          h(Badge, { type: 'withDot', label: 'Online' }),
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
      props: { dismissible: true, state: 'disabled' },
      slots: { default: 'Design' },
    });
    expect(screen.getByRole('button', { name: 'Remove Design' })).toBeDisabled();
    await rerender({ dismissible: true, state: 'readOnly' });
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
      props: { selected: false, state: 'disabled' },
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
    expect(screen.getByRole('img', { name: 'Jane Cooper' })).toHaveTextContent('JC');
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
