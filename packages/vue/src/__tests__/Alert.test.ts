import { render, fireEvent } from '@testing-library/vue';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import Alert from '../components/Alert/Alert.vue';
import Banner from '../components/Banner/Banner.vue';
import PremiumBanner from '../components/blocks/overlay/PremiumBanner/PremiumBanner.vue';
import cardStyles from '@orvain/styles/components/Alert/AlertCard.module.css';
import insightStyles from '@orvain/styles/components/Alert/AlertInsight.module.css';
import barStyles from '@orvain/styles/components/Alert/AlertBar.module.css';
import tintStyles from '@orvain/styles/components/Alert/AlertTint.module.css';
import { alert as c } from '../../../../tests/cases/Alert';

const btn = (label: string) => () => h('button', { type: 'button' }, label);

describe(c.name, () => {
  it(c.tint, async () => {
    const { container, getByText, queryByRole, getByRole, rerender } = render(Alert, {
      props: { title: 'Heads up', primaryAction: { label: 'Learn more', onClick: () => {} } },
      slots: { default: () => 'Body copy' },
    });
    expect(container.firstElementChild).toHaveClass(tintStyles.root!, barStyles.shapeCard!);
    expect(getByText('Heads up')).toBeInTheDocument();
    expect(getByText('Body copy')).toBeInTheDocument();
    expect(getByRole('button', { name: 'Learn more' })).toBeInTheDocument();
    expect(queryByRole('button', { name: 'Dismiss' })).toBeNull();
    await rerender({ title: 'Heads up', onDismiss: () => {} });
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it(c.bar, () => {
    const { container, getByRole } = render(Alert, {
      props: { look: 'bar', intent: 'update', appearance: 'light', title: 'New', onDismiss: () => {} },
    });
    expect(container.firstElementChild).toHaveClass(barStyles.root!, barStyles.intentFeature!, barStyles.appLight!);
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    // success and error draw the icon set's filled discs (24 grid), the mark painted behind the hole
    for (const intent of ['success', 'error'] as const) {
      const disc = render(Alert, { props: { look: 'bar', intent, title: 'T' } }).container.querySelector(`.${barStyles.icon} > svg`)!;
      expect(disc).toHaveClass(barStyles.discKnock!);
      expect(disc).toHaveAttribute('viewBox', '0 0 24 24');
      expect(disc.querySelector('path[fill-rule="evenodd"]')).not.toBeNull();
    }
  });

  it(c.wrappers, () => {
    const a = render(Banner, { props: { intent: 'information', appearance: 'stroke', title: 'T', descriptionText: 'D', actionLabel: 'Go' } });
    const b = render(Alert, { props: { look: 'bar', intent: 'info', appearance: 'stroke', title: 'T', descriptionText: 'D', actionLabel: 'Go' } });
    expect(a.container.innerHTML).toBe(b.container.innerHTML);
    const p = render(PremiumBanner, { props: { intent: 'update', composition: 'label', title: 'T' } });
    const q = render(Alert, { props: { intent: 'update', composition: 'label', title: 'T' } });
    expect(p.container.innerHTML).toBe(q.container.innerHTML);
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
    expect(root.querySelector(`.${cardStyles.sq} [data-type="icon"]`)).not.toBeNull();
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
      props: { look: 'card', title: 'T' },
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

  it(c.insight, async () => {
    const onDismiss = vi.fn();
    const { container, getByText, getByRole } = render(Alert, {
      props: { look: 'insight', intent: 'info', title: 'Up 18%', onDismiss },
      slots: { default: () => 'Best day', actions: btn('Open') },
    });
    expect(container.firstElementChild).toHaveClass(insightStyles.root!, insightStyles['st-info']!);
    expect(getByText('Up 18%')).toHaveClass(insightStyles.ttl!);
    expect(getByText('Best day')).toHaveClass(insightStyles.bd!);
    await fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
