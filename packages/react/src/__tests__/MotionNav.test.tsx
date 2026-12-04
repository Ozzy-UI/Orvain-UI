import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Modal } from '../components/blocks/overlay/Modal';
import { Drawer } from '../components/blocks/overlay/Drawer';
import { ToastProvider, useToast, useToastList } from '../components/blocks/overlay/Toast/Toast';
import { HorizontalTabMenu } from '../components/HorizontalTabMenu';
import { motionNav as c } from '../../../../tests/cases/MotionNav';

/** Lets the exits play: jsdom's matchMedia polyfill reports reduced motion. */
function allowMotion() {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as ReturnType<typeof window.matchMedia>,
  );
}

const rect = (left: number, width: number) =>
  ({ left, top: 10, width, height: 20, right: left + width, bottom: 30, x: left, y: 10, toJSON: () => ({}) }) as ReturnType<Element['getBoundingClientRect']>;

describe(c.name, () => {
  afterEach(() => vi.restoreAllMocks());

  it(c.tabSlide, () => {
    render(<HorizontalTabMenu aria-label="Sections" items={['Overview', 'Activity settings']} />);
    const [first, second] = screen.getAllByRole('tab');
    vi.spyOn(first!, 'getBoundingClientRect').mockReturnValue(rect(0, 80));
    vi.spyOn(second!, 'getBoundingClientRect').mockReturnValue(rect(100, 160));
    fireEvent.click(second!);
    const indicator = second!.querySelector<HTMLElement>('[data-tab-indicator]')!;
    expect(indicator).toHaveAttribute('data-sliding');
    expect(indicator.style.getPropertyValue('--tab-indicator-from-x')).toBe('-100px');
    expect(indicator.style.getPropertyValue('--tab-indicator-from-y')).toBe('0px');
    expect(indicator.style.getPropertyValue('--tab-indicator-from-scale')).toBe('0.5');
  });

  function Overlay({ kind }: { kind: 'dialog' | 'drawer' }) {
    const [open, setOpen] = useState(true);
    const Comp = kind === 'dialog' ? Modal : Drawer;
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Show</button>
        <button type="button" onClick={() => setOpen(false)}>Hide</button>
        <Comp open={open} onOpenChange={() => setOpen(false)} title="Settings">
          <p>Body</p>
        </Comp>
      </>
    );
  }

  for (const [kind, title] of [['dialog', c.dialogExit], ['drawer', c.drawerExit]] as const) {
    it(title, () => {
      allowMotion();
      render(<Overlay kind={kind} />);
      const dlg = screen.getByRole('dialog', { name: 'Settings' }) as HTMLDialogElement;
      expect(dlg.open).toBe(true);
      fireEvent.click(screen.getByRole('button', { name: 'Hide', hidden: true }));
      // Still open while the exit plays.
      expect(dlg.open).toBe(true);
      expect(dlg).toHaveAttribute('data-closing');
      fireEvent.animationEnd(dlg.firstElementChild!);
      expect(dlg.open).toBe(false);
      expect(dlg).not.toHaveAttribute('data-closing');
    });
  }

  it(c.reopen, () => {
    allowMotion();
    render(<Overlay kind="dialog" />);
    const dlg = screen.getByRole('dialog', { name: 'Settings' }) as HTMLDialogElement;
    fireEvent.click(screen.getByRole('button', { name: 'Hide', hidden: true }));
    expect(dlg).toHaveAttribute('data-closing');
    fireEvent.click(screen.getByRole('button', { name: 'Show', hidden: true }));
    expect(dlg).not.toHaveAttribute('data-closing');
    fireEvent.animationEnd(dlg.firstElementChild!);
    expect(dlg.open).toBe(true);
  });

  function Toaster() {
    const { toast, dismiss } = useToast();
    const list = useToastList();
    return (
      <>
        <button type="button" onClick={() => toast({ title: 'Saved', duration: null })}>Notify</button>
        <button type="button" onClick={() => list[0] && dismiss(list[0].id)}>Clear</button>
        <span data-testid="count">{list.length}</span>
      </>
    );
  }

  describe('toasts', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it(c.toastExit, () => {
      allowMotion();
      render(<ToastProvider><Toaster /></ToastProvider>);
      fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
      expect(screen.getByRole('status')).toHaveTextContent('Saved');
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(screen.getByTestId('count')).toHaveTextContent('0');
      expect(screen.queryByRole('status')).toBeNull();
      const leaving = document.querySelector<HTMLElement>('[data-leaving]')!;
      expect(leaving).toHaveAttribute('aria-hidden', 'true');
      fireEvent.animationEnd(leaving);
      expect(document.querySelector('[data-toast-id]')).toBeNull();
    });

    it(c.reduced, () => {
      render(<ToastProvider><Toaster /></ToastProvider>);
      fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(document.querySelector('[data-toast-id]')).toBeNull();
      act(() => void vi.advanceTimersByTime(1000));
      expect(document.querySelector('[data-toast-id]')).toBeNull();
    });
  });
});
