import { render, fireEvent } from '@testing-library/vue';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import Alert from '../components/Alert/Alert.vue';
import cardStyles from '@orvain/styles/components/Alert/AlertCard.module.css';
import barStyles from '@orvain/styles/components/Alert/AlertBar.module.css';
import { alert as c } from '../../../../tests/cases/Alert';

const btn = (label: string) => () => h('button', { type: 'button' }, label);

describe(c.name, () => {
  it(c.tint, async () => {
    const { container, getByText, queryByRole, getByRole, rerender } = render(Alert, {
      props: { title: 'Heads up' },
      slots: { default: () => 'Body copy', actions: btn('Learn more') },
    });
    expect(container.firstElementChild).toHaveClass(cardStyles.root!, cardStyles.wash!);
    expect(getByText('Heads up')).toBeInTheDocument();
    expect(getByText('Body copy')).toBeInTheDocument();
    expect(getByRole('button', { name: 'Learn more' })).toBeInTheDocument();
    expect(queryByRole('button', { name: 'Dismiss' })).toBeNull();
    await rerender({ title: 'Heads up', onDismiss: () => {} });
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it(c.bar, () => {
    const { container, getByRole } = render(Alert, {
      props: { look: 'bar', intent: 'update', appearance: 'soft', title: 'New', onDismiss: () => {} },
    });
    expect(container.firstElementChild).toHaveClass(barStyles.root!, barStyles.intentFeature!, barStyles.appSoft!);
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    // the banner draws the cards' status set: outline icons, no filled discs
    for (const intent of ['success', 'error', 'update'] as const) {
      const icon = render(Alert, { props: { look: 'bar', intent, title: 'T' } }).container.querySelector(`.${barStyles.icon} > svg`)!;
      expect(icon).toHaveAttribute('viewBox', '0 0 24 24');
      expect(icon.querySelector('path[fill-rule="evenodd"]')).toBeNull();
    }
  });

  it(c.card, async () => {
    const onDismiss = vi.fn();
    const { container, getByText, getByRole } = render(Alert, {
      props: { look: 'card', intent: 'error', title: 'Failed', onDismiss },
      slots: { default: () => 'Body', actions: btn('Retry') },
    });
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cardStyles.root!, cardStyles['st-error']!);
    expect(root.querySelector(`.${cardStyles.tile}`)).not.toBeNull();
    expect(root).toHaveAttribute('aria-labelledby', getByText('Failed').id);
    expect(getByText('Body')).toHaveClass(cardStyles.bd!);
    expect(getByRole('button', { name: 'Retry' }).parentElement).toHaveClass(cardStyles.acts!);
    await fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it(c.wash, () => {
    const { container } = render(Alert, { props: { look: 'wash', intent: 'warning', title: 'Busy', busy: true } });
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cardStyles.wash!, cardStyles['st-warning']!);
    expect(root.querySelector(`.${cardStyles.sq} [data-type="line"]`)).not.toBeNull();
  });

  it(c.placement, () => {
    const foot = render(Alert, {
      props: { look: 'card', title: 'T', actionsPlacement: 'footer' },
      slots: { actions: btn('Go'), meta: () => h('span', 'm') },
    });
    expect(foot.container.querySelector(`.${cardStyles.foot} .${cardStyles.acts}`)).not.toBeNull();
    const inline = render(Alert, { props: { look: 'card', title: 'T', actionsPlacement: 'inline' }, slots: { actions: btn('Go') } });
    const root = inline.container.firstElementChild!;
    expect(root).toHaveClass(cardStyles.inline!);
    expect(root.querySelector(`:scope > .${cardStyles.acts}`)).not.toBeNull();
  });

  it(c.toggle, async () => {
    const onToggle = vi.fn();
    const props = { look: 'card' as const, title: 'T', expandable: 'toggle' as const, clampBody: true, showDetailsLabel: 'Show', hideDetailsLabel: 'Hide', onToggle };
    const { getByRole, getByText, rerender } = render(Alert, { props, slots: { default: () => 'Long body' } });
    expect(getByText('Long body')).toHaveClass(cardStyles.clamp!);
    await fireEvent.click(getByRole('button', { name: 'Show' }));
    expect(onToggle).toHaveBeenCalledWith(true);
    await rerender({ ...props, open: true });
    expect(getByRole('button', { name: 'Hide' })).toHaveAttribute('aria-expanded', 'true');
    expect(getByText('Long body')).not.toHaveClass(cardStyles.clamp!);
  });

  it(c.header, () => {
    const { getByRole } = render(Alert, {
      props: { look: 'wash', title: 'Header', expandable: 'header' },
      slots: { default: () => 'Body', details: () => h('p', 'More') },
    });
    const hd = getByRole('button', { name: /Header/ });
    expect(hd).toHaveClass(cardStyles.hd!);
    expect(getByRole('region', { hidden: true })).toHaveAttribute('id', hd.getAttribute('aria-controls'));
  });

  it(c.slots, () => {
    const { container, getByRole } = render(Alert, {
      props: { look: 'card', title: 'T', onDismiss: () => {} },
      slots: {
        before: () => h('i', { 'data-x': 'before' }),
        after: () => h('i', { 'data-x': 'after' }),
        dismissAdornment: () => h('i', { 'data-x': 'ring' }),
      },
    });
    const root = container.firstElementChild!;
    expect(root.firstElementChild).toHaveAttribute('data-x', 'before');
    expect(root.lastElementChild).toHaveAttribute('data-x', 'after');
    expect(getByRole('button', { name: 'Dismiss' }).firstElementChild).toHaveAttribute('data-x', 'ring');
  });
});
