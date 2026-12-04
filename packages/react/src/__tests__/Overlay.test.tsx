import { act, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TooltipTrigger } from '../components/Tooltip';
import type { OverlayCloseReason } from '@orvain/utils';
import { LinksPopover, Popover, PopoverPanel } from '../components/blocks/overlay/Popover';
import { ToastProvider, useToast, type ToastInput } from '../components/blocks/overlay/Toast';
import { ToastChip } from '../components/blocks/overlay/Toast';
import toastStyles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';
import chipStyles from '@orvain/styles/components/blocks/overlay/Toast/ToastChip.module.css';
import { linksAccess as la, popover as po, popoverLooks as pl, toast as to, tooltip as c } from '../../../../tests/cases/Overlay';
import popoverStyles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';
import bannerStyles from '@orvain/styles/components/Alert/AlertTint.module.css';
import { axe, cls } from './utils';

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

  it(to.tint, async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onClick = vi.fn();
    const { rerender } = render(
      <ToastProvider appearance="tint">
        <Fire input={{ title: 'Export ready', intent: 'success', action: { label: 'Open', onClick } }} />
      </ToastProvider>,
    );
    await fire();
    const region = screen.getByRole('region', { name: 'Notifications' });
    const toast = within(region).getByRole('status');
    const banner = toast.firstElementChild as HTMLElement;
    expect(banner).toHaveAttribute('data-appearance', 'tint');
    expect(banner).toHaveAttribute('data-shape', 'pill');
    expect(banner).toHaveAttribute('data-composition', 'label');
    expect(banner).toHaveClass(cls(bannerStyles, 'intent-success'));
    expect(toast).toHaveAccessibleName('Export ready');
    // One action, always dismissible.
    expect(within(toast).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Open', 'Dismiss']);
    await userEvent.click(within(toast).getByRole('button', { name: 'Open' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());

    await fire();
    within(region).getByRole('button', { name: 'Dismiss' }).focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());

    // The default appearance is unchanged: no banner inside the toast.
    rerender(
      <ToastProvider>
        <Fire input={{ title: 'Saved' }} />
      </ToastProvider>,
    );
    await fire();
    expect(screen.getByRole('status').querySelector('[data-appearance]')).toBeNull();
    vi.useRealTimers();
  });
  it(to.island, async () => {
    const onClick = vi.fn();
    function Two() {
      const { toast } = useToast();
      return (
        <>
          <button type="button" onClick={() => toast({ title: 'Saved Villa Anaya', intent: 'success', duration: 2200 })}>First</button>
          <button type="button" onClick={() => toast({ title: 'Removed Villa Anaya', intent: 'warning', action: { label: 'Undo', onClick } })}>Second</button>
        </>
      );
    }
    render(
      <ToastProvider appearance="island" max={3}>
        <Two />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    const region = screen.getByRole('region', { name: 'Notifications' });
    const pill = within(region).getByRole('status');
    expect(pill).toHaveClass(cls(toastStyles, 'island'));
    expect(pill).toHaveClass(cls(toastStyles, 'intent-success'));
    expect(pill).toHaveAttribute('data-appearance', 'island');
    expect(pill).toHaveAccessibleName('Saved Villa Anaya');
    // A newer toast takes the same pill over: still one, whatever `max` says.
    await userEvent.click(screen.getByRole('button', { name: 'Second' }));
    expect(within(region).getAllByRole('status')).toHaveLength(1);
    expect(within(region).getByRole('status')).toBe(pill);
    expect(pill).toHaveAccessibleName('Removed Villa Anaya');
    expect(pill).toHaveClass(cls(toastStyles, 'intent-warning'));
    expect(within(pill).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Undo', 'Dismiss']);
    // The action and the dismiss take the pill's own ink, so they read on it in light and in dark.
    expect(within(pill).getByRole('button', { name: 'Undo' })).toHaveClass(cls(toastStyles, 'islandAction'));
    expect(within(pill).getByRole('button', { name: 'Dismiss' })).toHaveClass(cls(toastStyles, 'islandClose'));
    await userEvent.click(within(pill).getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    within(region).getByRole('button', { name: 'Dismiss' }).focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
  });

  it(to.chip, async () => {
    const undo = vi.fn();
    const view = vi.fn();
    const { rerender, container } = render(<ToastChip title="Conversation archived" action={{ label: 'Undo', onClick: undo }} />);
    const chip = screen.getByRole('status');
    expect(chip).toHaveTextContent('Conversation archived');
    expect(chip).toHaveClass(cls(chipStyles, 'chip'), cls(chipStyles, 'ink'), cls(chipStyles, 'hasAction'));
    expect(chip).not.toHaveClass(cls(chipStyles, 'md'));
    // No provider, no region, no dismiss: the action is its only button, and pressing it leaves the chip alone.
    expect(screen.queryByRole('region')).toBeNull();
    expect(within(chip).getAllByRole('button').map((b) => b.textContent)).toEqual(['Undo']);
    await userEvent.click(within(chip).getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toBe(chip);
    rerender(
      <ToastChip tone="surface" size="md" tick title="New order" description="Maya Chen" leaving action={[{ label: 'Undo', onClick: undo }, { label: 'View', look: 'tint', onClick: view }]} />,
    );
    expect(chip).toHaveClass(cls(chipStyles, 'surface'), cls(chipStyles, 'md'), cls(chipStyles, 'hasMark'), cls(chipStyles, 'twoLine'), cls(chipStyles, 'leaving'));
    expect(chip).toHaveTextContent('New orderMaya Chen');
    expect(chip.querySelector(`.${cls(chipStyles, 'tick')}`)).not.toBeNull();
    expect(within(chip).getAllByRole('button').map((b) => b.textContent)).toEqual(['Undo', 'View']);
    // A picture takes the tick's place; glass is the third tone.
    rerender(<ToastChip tone="glass" tick leading={<i data-testid="pic" />} title="Saved" />);
    expect(chip).toHaveClass(cls(chipStyles, 'hasLeading'));
    expect(chip).toHaveAttribute('data-tone', 'glass');
    expect(chip.querySelector(`.${cls(chipStyles, 'tick')}`)).toBeNull();
    expect(within(chip).queryByRole('button')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it(to.chipDuration, () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const { rerender } = render(<ToastChip title="Saved" duration={3000} onDismiss={onDismiss} />);
    const chip = screen.getByRole('status');
    act(() => { vi.advanceTimersByTime(2000); });
    fireEvent.mouseEnter(chip);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.mouseLeave(chip);
    act(() => { vi.advanceTimersByTime(999); });
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    // New words start the clock again; without a duration it stays.
    rerender(<ToastChip title="Saved again" duration={3000} onDismiss={onDismiss} />);
    act(() => { vi.advanceTimersByTime(3000); });
    expect(onDismiss).toHaveBeenCalledTimes(2);
    rerender(<ToastChip title="Stays" onDismiss={onDismiss} />);
    act(() => { vi.advanceTimersByTime(60000); });
    expect(onDismiss).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it(to.contained, async () => {
    const { container, unmount } = render(
      <ToastProvider contained position="bottom-center">
        <Fire input={{ title: 'Saved' }} />
      </ToastProvider>,
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveClass(cls(toastStyles, 'contained'));
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(region.parentElement).toBe(box);
    expect(box).toContainElement(screen.getByRole('button', { name: 'Notify' }));
    await fire();
    expect(within(region).getByRole('status')).toHaveTextContent('Saved');
    unmount();

    // Without it: no wrapper, the viewport follows the children.
    const plain = render(notify({ title: 'Saved' }));
    expect(plain.container.querySelector(`.${cls(toastStyles, 'contained')}`)).toBeNull();
    expect(screen.getByRole('region', { name: 'Notifications' }).parentElement).toBe(plain.container);
  });
});

describe(pl.name, () => {
  const panelOf = () => screen.getByRole('dialog', { name: 'Tip' });

  it(pl.raised, () => {
    const { rerender } = render(
      <Popover open look="raised" placement="top" inline aria-label="Tip" trigger={<button type="button">Open</button>}>
        Hi
      </Popover>,
    );
    const panel = panelOf();
    expect(panel).toHaveClass(cls(popoverStyles, 'raised'));
    expect(panel).not.toHaveClass(cls(popoverStyles, 'withArrow'));
    expect(panel).toHaveAttribute('data-side', 'top');
    expect(panel.querySelector(`.${cls(popoverStyles, 'caret')}`)).not.toBeNull();
    expect(panel).not.toHaveAttribute('data-caret');
    rerender(
      <Popover open look="raised" arrow={false} inline aria-label="Tip" trigger={<button type="button">Open</button>}>
        Hi
      </Popover>,
    );
    expect(panelOf()).toHaveAttribute('data-caret', 'off');
  });

  it(pl.options, () => {
    render(
      <Popover open width={240} tailOffset={60} glide inline aria-label="Tip" trigger={<button type="button">Open</button>}>
        Hi
      </Popover>,
    );
    const panel = panelOf();
    expect(panel.style.width).toBe('240px');
    expect(panel.style.getPropertyValue('--ods-popover-tail-x')).toBe('60px');
    expect(panel).toHaveAttribute('data-glide');
    expect(panel).toHaveClass(cls(popoverStyles, 'withArrow'));
  });

  it(pl.inline, () => {
    render(
      <Popover open inline offset={4} aria-label="Tip" trigger={<button type="button">Open</button>}>
        Hi
      </Popover>,
    );
    const panel = panelOf();
    expect(panel).toHaveClass(cls(popoverStyles, 'inline'));
    expect(panel).toHaveClass(cls(popoverStyles, 'placement-bottom'));
    expect(panel.style.getPropertyValue('--ods-popover-offset')).toBe('12px');
    expect(panel.hasAttribute('popover')).toBe(false);
  });

  it(pl.panel, () => {
    const { container, rerender } = render(<PopoverPanel data-side="bottom">Card</PopoverPanel>);
    const panel = container.firstElementChild as HTMLElement;
    expect(panel).toHaveClass(cls(popoverStyles, 'raised'));
    expect(panel.querySelector(`.${cls(popoverStyles, 'caret')}`)).toHaveAttribute('aria-hidden', 'true');
    expect(panel).toHaveTextContent('Card');
    rerender(<PopoverPanel data-side="bottom" caret={false} glide>Card</PopoverPanel>);
    expect(panel).toHaveAttribute('data-caret', 'off');
    expect(panel).toHaveAttribute('data-glide');
  });
  it(pl.panelPlain, () => {
    const { container } = render(
      <p>
        <PopoverPanel look="default" as="span" role="dialog" aria-label="Source">
          Card
        </PopoverPanel>
      </p>,
    );
    const panel = container.querySelector('p')!.firstElementChild as HTMLElement;
    expect(panel.tagName).toBe('SPAN');
    expect(panel).toHaveClass(cls(popoverStyles, 'popover'));
    expect(panel).not.toHaveClass(cls(popoverStyles, 'raised'));
    expect(panel.querySelector(`.${cls(popoverStyles, 'caret')}`)).toBeNull();
    expect(panel).toHaveAttribute('role', 'dialog');
    expect(panel).toHaveTextContent('Card');
  });
});
