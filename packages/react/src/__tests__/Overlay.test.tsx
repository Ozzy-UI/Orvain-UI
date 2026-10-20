import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TooltipTrigger } from '../components/Tooltip';
import type { OverlayCloseReason } from '@orvain/utils';
import { LinksPopover, Popover } from '../components/blocks/overlay/Popover';
import { ToastProvider, useToast, type ToastInput } from '../components/blocks/overlay/Toast';
import { linksAccess as la, popover as po, toast as to, tooltip as c } from '../../../../tests/cases/Overlay';
import { axe } from './utils';

afterEach(() => {
  vi.useRealTimers();
});

describe(c.name, () => {
  const tip = (props: Partial<Parameters<typeof TooltipTrigger>[0]> = {}) => (
    <TooltipTrigger content="Copy link" {...props}>
      <button type="button">Share</button>
    </TooltipTrigger>
  );

  it(c.describes, () => {
    render(tip());
    const trigger = screen.getByRole('button', { name: 'Share' });
    const bubble = screen.getByRole('tooltip', { hidden: true });
    expect(bubble).not.toBeVisible();
    expect(trigger).toHaveAttribute('aria-describedby', bubble.id);
    expect(bubble).toHaveTextContent('Copy link');
  });

  it(c.hover, async () => {
    // Fake-timer tests use fireEvent: user-event's async wrapper waits on real timers.
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(tip({ onOpenChange }));
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Share' }));
    act(() => void vi.advanceTimersByTime(299));
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Copy link');
    fireEvent.mouseLeave(screen.getByRole('button', { name: 'Share' }));
    act(() => void vi.advanceTimersByTime(100));
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it(c.focus, async () => {
    render(
      <>
        {tip()}
        <button type="button">Next</button>
      </>,
    );
    await userEvent.tab();
    expect(screen.getByRole('tooltip')).toBeVisible();
    await userEvent.tab();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it(c.escape, async () => {
    render(tip());
    await userEvent.tab();
    expect(screen.getByRole('tooltip')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it(c.disabled, async () => {
    render(tip({ disabled: true }));
    await userEvent.tab();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it(c.toggletip, async () => {
    const onDismiss = vi.fn();
    render(tip({ dismissible: true, title: 'Sharing', description: 'Anyone with the link can view.', onDismiss }));
    const trigger = screen.getByRole('button', { name: 'Share' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const card = screen.getByRole('dialog', { name: 'Sharing' });
    expect(trigger).toHaveAttribute('aria-controls', card.id);
    await userEvent.click(within(card).getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it(c.axe, async () => {
    const { container } = render(tip());
    await userEvent.tab();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(po.name, () => {
  function Harness({ onClose }: { onClose?: (reason: OverlayCloseReason) => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Popover
          open={open}
          onOpenChange={(_, { reason }) => {
            onClose?.(reason);
            setOpen(false);
          }}
          trigger={
            <button type="button" onClick={() => setOpen((o) => !o)}>
              Filters
            </button>
          }
          aria-label="Filter options"
        >
          <label>
            Search <input />
          </label>
        </Popover>
        <button type="button">Outside</button>
      </>
    );
  }

  it(po.trigger, async () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Filters' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveAttribute('aria-controls');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', screen.getByRole('dialog', { name: 'Filter options' }).id);
  });

  it(po.focus, async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
  });

  it(po.escape, async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const trigger = screen.getByRole('button', { name: 'Filters' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledWith('escape');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it(po.outside, async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(onClose).toHaveBeenCalledWith('outside');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it(po.inside, async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await userEvent.click(screen.getByRole('textbox', { name: 'Search' }));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it(po.axe, async () => {
    const { container } = render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(la.name, () => {
  it(la.pick, async () => {
    render(
      <LinksPopover
        open
        onOpenChange={() => {}}
        aria-label="Share"
        items={[]}
        accessOptions={[{ id: 'anyone', label: 'Anyone with this link' }, { id: 'invited', label: 'Only invited people' }]}
        trigger={<button type="button">Share</button>}
      />,
    );
    const link = screen.getByRole('button', { name: 'Anyone with this link' });
    await userEvent.click(link);
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Only invited people' }));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(link).toHaveTextContent('Only invited people');
    expect(link).toHaveFocus();
  });
});

describe(to.name, () => {
  function Fire({ input }: { input: ToastInput }) {
    const { toast } = useToast();
    return (
      <button type="button" onClick={() => toast(input)}>
        Notify
      </button>
    );
  }
  const notify = (input: ToastInput, max?: number) => (
    <ToastProvider {...(max ? { max } : {})}>
      <Fire input={input} />
    </ToastProvider>
  );
  const fire = () => userEvent.click(screen.getByRole('button', { name: 'Notify' }));

  it(to.announce, async () => {
    const { rerender } = render(notify({ title: 'Saved', description: 'All changes stored.' }));
    await fire();
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).getByRole('status')).toHaveTextContent('Saved');
    expect(within(region).getByRole('status')).toHaveTextContent('All changes stored.');
    rerender(notify({ title: 'Upload failed', intent: 'error' }));
    await fire();
    expect(within(region).getByRole('alert')).toHaveTextContent('Upload failed');
  });

  it(to.dismiss, async () => {
    render(notify({ title: 'Saved' }));
    await fire();
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('status')).toBeNull();
    await fire();
    screen.getByRole('button', { name: 'Dismiss' }).focus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it(to.autoDismiss, async () => {
    vi.useFakeTimers();
    render(notify({ title: 'Saved', duration: 1000 }));
    fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    act(() => void vi.advanceTimersByTime(999));
    expect(screen.getByRole('status')).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.queryByRole('status')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    fireEvent.mouseEnter(screen.getByRole('status'));
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByRole('status')).toBeInTheDocument();
    fireEvent.mouseLeave(screen.getByRole('status'));
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it(to.action, async () => {
    vi.useFakeTimers();
    const onClick = vi.fn();
    render(notify({ title: 'Archived', action: { label: 'Undo', onClick } }));
    fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    act(() => void vi.advanceTimersByTime(60_000));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it(to.max, async () => {
    render(notify({ title: 'Hello' }, 2));
    await fire();
    await fire();
    await fire();
    expect(screen.getAllByRole('status')).toHaveLength(2);
  });
});
