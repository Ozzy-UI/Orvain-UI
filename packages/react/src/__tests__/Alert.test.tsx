import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Alert } from '../components/Alert';
import cardStyles from '@orvain/styles/components/Alert/AlertCard.module.css';
import barStyles from '@orvain/styles/components/Alert/AlertBar.module.css';
import { alert as c } from '../../../../tests/cases/Alert';

describe(c.name, () => {
  it(c.tint, () => {
    const { container, getByText, queryByRole, rerender, getByRole } = render(
      <Alert title="Heads up" actions={<button type="button">Learn more</button>}>
        Body copy
      </Alert>,
    );
    expect(container.firstElementChild).toHaveClass(cardStyles.root!, cardStyles.wash!);
    expect(getByText('Heads up')).toBeInTheDocument();
    expect(getByText('Body copy')).toBeInTheDocument();
    expect(getByRole('button', { name: 'Learn more' })).toBeInTheDocument();
    expect(queryByRole('button', { name: 'Dismiss' })).toBeNull();
    rerender(<Alert title="Heads up" onDismiss={() => {}} />);
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it(c.bar, () => {
    const { container, getByRole } = render(
      <Alert look="bar" intent="update" appearance="soft" title="New" onDismiss={() => {}} />,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass(barStyles.root!, barStyles.intentFeature!, barStyles.appSoft!);
    expect(getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    // the banner draws the cards' status set: outline icons, no filled discs
    for (const intent of ['success', 'error', 'update'] as const) {
      const icon = render(<Alert look="bar" intent={intent} title="T" />).container.querySelector(`.${barStyles.icon} > svg`)!;
      expect(icon).toHaveAttribute('viewBox', '0 0 24 24');
      expect(icon.querySelector('path[fill-rule="evenodd"]')).toBeNull();
    }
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
    expect(root.querySelector(`.${cardStyles.sq} [data-type="line"]`)).not.toBeNull();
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
      <Alert look="card" title="T" before={<i data-x="before" />} after={<i data-x="after" />} dismissAdornment={<i data-x="ring" />} onDismiss={() => {}} />,
    );
    const root = container.firstElementChild!;
    expect(root.firstElementChild).toHaveAttribute('data-x', 'before');
    expect(root.lastElementChild).toHaveAttribute('data-x', 'after');
    expect(getByRole('button', { name: 'Dismiss' }).firstElementChild).toHaveAttribute('data-x', 'ring');
  });
});
