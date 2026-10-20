import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from '../components/Badge';
import { Tag } from '../components/Tag';
import { Avatar } from '../components/Avatar';
import styles from '@orvain/styles/components/Badge/Badge.module.css';
import { avatar as a, badge as c, tag as t } from '../../../../tests/cases/Badge';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.label, () => {
    render(<Badge label="New" />);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it(c.variant, () => {
    const { container } = render(<Badge label="3" intent="error" appearance="tint" pill size="lg" />);
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cls(styles, 'intentError'), cls(styles, 'appTint'), cls(styles, 'pill'), cls(styles, 'sizeLg'));
    expect(root).toHaveAttribute('data-intent', 'error');
    expect(root).toHaveAttribute('data-appearance', 'tint');
    expect(root).toHaveAttribute('data-size', 'lg');
  });

  it(c.softXs, () => {
    const { container } = render(<Badge label="+4" intent="warning" appearance="soft" pill size="xs" />);
    const root = container.firstElementChild!;
    expect(root).toHaveClass(cls(styles, 'intentWarning'), cls(styles, 'appSoft'), cls(styles, 'sizeXs'));
    expect(root).not.toHaveClass(cls(styles, 'sizeSm'), cls(styles, 'outlineBorder'));
    expect(root).toHaveAttribute('data-appearance', 'soft');
    expect(root).toHaveAttribute('data-size', 'xs');
  });

  it(c.iconOnlyNamed, () => {
    render(<Badge type="iconOnly" aria-label="Verified" leadingIcon={<svg />} />);
    expect(screen.getByRole('img', { name: 'Verified' })).toBeInTheDocument();
  });

  it(c.iconOnlyUnnamed, () => {
    const { container } = render(<Badge type="iconOnly" leadingIcon={<svg />} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.disabled, () => {
    render(
      <>
        <Badge label="Archived" intent="disabled" />
        <Badge label="New" intent="neutral" />
      </>,
    );
    expect(screen.getByText('Archived').parentElement).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('New').parentElement).not.toHaveAttribute('aria-disabled');
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <Badge label="New" />
        <Badge label="Archived" intent="disabled" />
        <Badge type="iconOnly" aria-label="Verified" leadingIcon={<svg />} />
        <Badge type="withDot" label="Online" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(t.name, () => {
  it(t.static, () => {
    render(<Tag>Design</Tag>);
    expect(screen.getByText('Design')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it(t.dismiss, async () => {
    const onDismiss = vi.fn();
    render(
      <Tag dismissible onDismiss={onDismiss}>
        Design
      </Tag>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Remove Design' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it(t.dismissDisabled, () => {
    const { rerender } = render(
      <Tag dismissible state="disabled">
        Design
      </Tag>,
    );
    expect(screen.getByRole('button', { name: 'Remove Design' })).toBeDisabled();
    rerender(
      <Tag dismissible state="readOnly">
        Design
      </Tag>,
    );
    expect(screen.getByRole('button', { name: 'Remove Design' })).toBeDisabled();
  });

  it(t.toggle, async () => {
    const onSelectedChange = vi.fn();
    function Controlled() {
      const [selected, setSelected] = useState(false);
      return (
        <Tag
          selected={selected}
          onSelectedChange={(next) => {
            onSelectedChange(next);
            setSelected(next);
          }}
        >
          Design
        </Tag>
      );
    }
    render(<Controlled />);
    const button = screen.getByRole('button', { name: 'Design' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    button.focus();
    await userEvent.keyboard(' ');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(onSelectedChange.mock.calls).toEqual([[true], [false]]);
  });

  it(t.toggleDisabled, () => {
    const onSelectedChange = vi.fn();
    render(
      <Tag selected={false} state="disabled" onSelectedChange={onSelectedChange}>
        Design
      </Tag>,
    );
    const button = screen.getByRole('button', { name: 'Design' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onSelectedChange).not.toHaveBeenCalled();
  });

  it(t.axe, async () => {
    const { container } = render(
      <div>
        <Tag>Static</Tag>
        <Tag dismissible>Removable</Tag>
        <Tag selected>Filter</Tag>
        <Tag selected dismissible>
          Both
        </Tag>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(a.name, () => {
  it(a.named, () => {
    render(<Avatar src="/jane.png" name="Jane Cooper" />);
    const img = screen.getByRole('img', { name: 'Jane Cooper' });
    expect(img.querySelector('img')).toHaveAttribute('alt', 'Jane Cooper');
  });

  it(a.initials, () => {
    render(<Avatar variant="text" name="Jane Cooper" />);
    expect(screen.getByRole('img', { name: 'Jane Cooper' })).toHaveTextContent('JC');
  });

  it(a.status, () => {
    render(<Avatar variant="text" name="Jane Cooper" showOnlineStatus showVerifiedBadge />);
    expect(screen.getByRole('img', { name: 'Jane Cooper, online, verified' })).toBeInTheDocument();
  });

  it(a.size, () => {
    render(<Avatar variant="text" name="Jane" size={48} />);
    expect(screen.getByRole('img', { name: 'Jane' })).toHaveAttribute('data-size', '48');
  });

  it(a.axe, async () => {
    const { container } = render(
      <div>
        <Avatar src="/jane.png" name="Jane Cooper" />
        <Avatar variant="text" name="Jane Cooper" showOnlineStatus />
        <Avatar variant="icon" aria-label="Guest" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
