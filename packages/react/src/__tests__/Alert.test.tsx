import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Alert } from '../components/Alert';
import { Banner } from '../components/Banner';
import { PremiumBanner } from '../components/blocks/overlay/PremiumBanner';
import cardStyles from '@orvain/styles/components/Alert/AlertCard.module.css';
import insightStyles from '@orvain/styles/components/Alert/AlertInsight.module.css';
import barStyles from '@orvain/styles/components/Alert/AlertBar.module.css';
import tintStyles from '@orvain/styles/components/Alert/AlertTint.module.css';
import { alert as c } from '../../../../tests/cases/Alert';

describe(c.name, () => {
  it(c.tint, () => {
    const { container, getByText, queryByRole, rerender, getByRole } = render(
      <Alert title="Heads up" primaryAction={{ label: 'Learn more', onClick: () => {} }}>
        Body copy
      </Alert>,
    );
    expect(container.firstElementChild).toHaveClass(tintStyles.root!, barStyles.shapeCard!);
    expect(getByText('Heads up')).toBeInTheDocument();
    expect(getByText('Body copy')).toBeInTheDocument();
    expect(getByRole('button', { name: 'Learn more' })).toBeInTheDocument();
    expect(queryByRole('button', { name: 'Dismiss' })).toBeNull();
    rerender(<Alert title="Heads up" onDismiss={() => {}} />);
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it(c.bar, () => {
    const { container, getByRole } = render(
      <Alert look="bar" intent="update" appearance="light" title="New" onDismiss={() => {}} />,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass(barStyles.root!, barStyles.intentFeature!, barStyles.appLight!);
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    // success and error draw the icon set's filled discs (24 grid), the mark painted behind the hole
    for (const intent of ['success', 'error'] as const) {
      const disc = render(<Alert look="bar" intent={intent} title="T" />).container.querySelector(`.${barStyles.icon} > svg`)!;
      expect(disc).toHaveClass(barStyles.discKnock!);
      expect(disc).toHaveAttribute('viewBox', '0 0 24 24');
      expect(disc.querySelector('path[fill-rule="evenodd"]')).not.toBeNull();
    }
  });

  it(c.wrappers, () => {
    const a = render(<Banner intent="information" appearance="stroke" title="T" descriptionText="D" actionLabel="Go" />);
    const b = render(<Alert look="bar" intent="info" appearance="stroke" title="T" descriptionText="D" actionLabel="Go" />);
    expect(a.container.innerHTML).toBe(b.container.innerHTML);
    const p = render(<PremiumBanner intent="update" composition="label" title="T" />);
    const q = render(<Alert intent="update" composition="label" title="T" />);
    expect(p.container.innerHTML).toBe(q.container.innerHTML);
  });

  it(c.card, () => {
    const onDismiss = vi.fn();
    const { container, getByText, getByRole } = render(
      <Alert look="card" intent="error" title="Failed" actions={<button type="button">Retry</button>} onDismiss={onDismiss}>
        Body
      </Alert>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cardStyles.root!, cardStyles['st-error']!);
    expect(root.querySelector(`.${cardStyles.tile}`)).not.toBeNull();
    expect(root).toHaveAttribute('aria-labelledby', getByText('Failed').id);
    expect(getByText('Body')).toHaveClass(cardStyles.bd!);
    expect(getByRole('button', { name: 'Retry' }).parentElement).toHaveClass(cardStyles.acts!);
    fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it(c.wash, () => {
    const { container } = render(<Alert look="wash" intent="warning" title="Busy" busy />);
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cardStyles.wash!, cardStyles['st-warning']!);
    expect(root.querySelector(`.${cardStyles.sq} [data-type="icon"]`)).not.toBeNull();
  });

  it(c.placement, () => {
    const acts = <button type="button">Go</button>;
    const foot = render(<Alert look="card" title="T" actions={acts} actionsPlacement="footer" meta={<span>m</span>} />);
    expect(foot.container.querySelector(`.${cardStyles.foot} .${cardStyles.acts}`)).not.toBeNull();
    const inline = render(<Alert look="card" title="T" actions={acts} actionsPlacement="inline" />);
    const root = inline.container.firstElementChild!;
    expect(root).toHaveClass(cardStyles.inline!);
    expect(root.querySelector(`:scope > .${cardStyles.acts}`)).not.toBeNull();
  });

  it(c.toggle, () => {
    const onToggle = vi.fn();
    const { getByRole, getByText, rerender } = render(
      <Alert look="card" title="T" expandable="toggle" clampBody showDetailsLabel="Show" hideDetailsLabel="Hide" onToggle={onToggle}>
        Long body
      </Alert>,
    );
    expect(getByText('Long body')).toHaveClass(cardStyles.clamp!);
    fireEvent.click(getByRole('button', { name: 'Show' }));
    expect(onToggle).toHaveBeenCalledWith(true);
    rerender(
      <Alert look="card" title="T" expandable="toggle" clampBody open showDetailsLabel="Show" hideDetailsLabel="Hide" onToggle={onToggle}>
        Long body
      </Alert>,
    );
    expect(getByRole('button', { name: 'Hide' })).toHaveAttribute('aria-expanded', 'true');
    expect(getByText('Long body')).not.toHaveClass(cardStyles.clamp!);
  });

  it(c.header, () => {
    const { getByRole } = render(
      <Alert look="wash" title="Header" expandable="header" details={<p>More</p>}>
        Body
      </Alert>,
    );
    const hd = getByRole('button', { name: /Header/ });
    expect(hd).toHaveClass(cardStyles.hd!);
    expect(getByRole('region', { hidden: true })).toHaveAttribute('id', hd.getAttribute('aria-controls'));
  });

  it(c.slots, () => {
    const { container, getByRole } = render(
      <Alert look="card" title="T" before={<i data-x="before" />} after={<i data-x="after" />} dismissAdornment={<i data-x="ring" />} />,
    );
    const root = container.firstElementChild!;
    expect(root.firstElementChild).toHaveAttribute('data-x', 'before');
    expect(root.lastElementChild).toHaveAttribute('data-x', 'after');
    expect(getByRole('button', { name: 'Dismiss' }).firstElementChild).toHaveAttribute('data-x', 'ring');
  });

  it(c.insight, () => {
    const onDismiss = vi.fn();
    const { container, getByText, getByRole } = render(
      <Alert look="insight" intent="info" title="Up 18%" actions={<button type="button">Open</button>} onDismiss={onDismiss}>
        Best day
      </Alert>,
    );
    expect(container.firstElementChild).toHaveClass(insightStyles.root!, insightStyles['st-info']!);
    expect(getByText('Up 18%')).toHaveClass(insightStyles.ttl!);
    expect(getByText('Best day')).toHaveClass(insightStyles.bd!);
    fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
