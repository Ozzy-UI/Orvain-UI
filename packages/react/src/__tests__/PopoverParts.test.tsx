import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Popover } from '../components/blocks/overlay/Popover';
import { PopoverBody, PopoverFoot, PopoverHead, PopoverInfoFooter, PopoverFooterButton } from '../components/blocks/overlay/Popover/popoverParts';
import { popoverParts as c } from '../../../../tests/cases/PopoverParts';

describe(c.name, () => {
  it(c.head, async () => {
    const { rerender } = render(<PopoverHead id="t" title="Impressions" sub="Tuesday 17 February" />);
    expect(screen.getByText('Impressions')).toHaveAttribute('id', 't');
    expect(screen.getByText('Tuesday 17 February')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    const onClose = vi.fn();
    rerender(<PopoverHead title="Impressions" onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it(c.headClose, async () => {
    render(
      <Popover open onOpenChange={() => {}} trigger={<button type="button">Open</button>} aria-label="Card">
        <PopoverHead title="Card" />
        <PopoverBody>Body</PopoverBody>
      </Popover>,
    );
    expect(await screen.findByRole('dialog', { name: 'Card' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('data-action', 'close');
  });

  it(c.foot, async () => {
    const onClick = vi.fn();
    render(
      <PopoverFoot meta="Step 1 of 4">
        <PopoverFooterButton variant="primary" data-action="go" onClick={onClick}>Go</PopoverFooterButton>
      </PopoverFoot>,
    );
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.infoFooter, async () => {
    const onAction = vi.fn();
    render(<PopoverInfoFooter step="1 of 2" dismissLabel="Close" actionLabel="Analytics" onAction={onAction} />);
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Analytics' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
