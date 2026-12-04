import { fireEvent, render, screen } from '@testing-library/vue';
import { defineComponent, h, nextTick, ref, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Modal from '../components/blocks/overlay/Modal/Modal.vue';
import Drawer from '../components/blocks/overlay/Drawer/Drawer.vue';
import ToastProvider, { useToast } from '../components/blocks/overlay/Toast/Toast.vue';
import HorizontalTabMenu from '../components/HorizontalTabMenu/HorizontalTabMenu.vue';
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

/** Real <Transition> (Vue Test Utils stubs it by default): the exits run in its hooks. */
const real = { global: { stubs: { transition: false, 'transition-group': false } } };

describe(c.name, () => {
  afterEach(() => vi.restoreAllMocks());

  it(c.tabSlide, async () => {
    render(HorizontalTabMenu, { props: { items: ['Overview', 'Activity settings'] }, attrs: { 'aria-label': 'Sections' } });
    const [first, second] = screen.getAllByRole('tab');
    vi.spyOn(first!, 'getBoundingClientRect').mockReturnValue(rect(0, 80));
    vi.spyOn(second!, 'getBoundingClientRect').mockReturnValue(rect(100, 160));
    await fireEvent.click(second!);
    await nextTick();
    const indicator = second!.querySelector<HTMLElement>('[data-tab-indicator]')!;
    expect(indicator).toHaveAttribute('data-sliding');
    expect(indicator.style.getPropertyValue('--tab-indicator-from-x')).toBe('-100px');
    expect(indicator.style.getPropertyValue('--tab-indicator-from-y')).toBe('0px');
    expect(indicator.style.getPropertyValue('--tab-indicator-from-scale')).toBe('0.5');
  });

  const overlay = (Comp: Component) =>
    defineComponent(() => {
      const open = ref(true);
      return () => [
        h('button', { type: 'button', onClick: () => (open.value = true) }, 'Show'),
        h('button', { type: 'button', onClick: () => (open.value = false) }, 'Hide'),
        h(Comp, { open: open.value, onClose: () => (open.value = false), title: 'Settings' }, { default: () => h('p', 'Body') }),
      ];
    });

  for (const [Comp, title] of [[Modal, c.dialogExit], [Drawer, c.drawerExit]] as const) {
    it(title, async () => {
      allowMotion();
      render(overlay(Comp), real);
      await nextTick();
      const dlg = screen.getByRole('dialog', { name: 'Settings', hidden: true }) as HTMLDialogElement;
      expect(dlg.open).toBe(true);
      await fireEvent.click(screen.getByRole('button', { name: 'Hide', hidden: true }));
      await nextTick();
      // Still open while the exit plays.
      expect(dlg.open).toBe(true);
      expect(dlg).toHaveAttribute('data-closing');
      await fireEvent.animationEnd(dlg.querySelector('[data-part="surface"]')!);
      await nextTick();
      expect(dlg.open).toBe(false);
      expect(dlg).not.toHaveAttribute('data-closing');
    });
  }

  it(c.reopen, async () => {
    allowMotion();
    render(overlay(Modal), real);
    await nextTick();
    const dlg = screen.getByRole('dialog', { name: 'Settings', hidden: true }) as HTMLDialogElement;
    await fireEvent.click(screen.getByRole('button', { name: 'Hide', hidden: true }));
    await nextTick();
    expect(dlg).toHaveAttribute('data-closing');
    await fireEvent.click(screen.getByRole('button', { name: 'Show', hidden: true }));
    await nextTick();
    expect(dlg).not.toHaveAttribute('data-closing');
    await fireEvent.animationEnd(dlg.querySelector('[data-part="surface"]')!);
    expect(dlg.open).toBe(true);
  });

  const Toaster = defineComponent(() => {
    const { toast, dismiss, toasts } = useToast();
    return () => [
      h('button', { type: 'button', onClick: () => toast({ title: 'Saved', duration: null }) }, 'Notify'),
      h('button', { type: 'button', onClick: () => toasts.value[0] && dismiss(toasts.value[0].id) }, 'Clear'),
      h('span', { 'data-testid': 'count' }, String(toasts.value.length)),
    ];
  });
  const withToasts = defineComponent(() => () => h(ToastProvider, null, { default: () => h(Toaster) }));

  it(c.toastExit, async () => {
    allowMotion();
    render(withToasts, real);
    await fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    await fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await nextTick();
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    expect(screen.queryByRole('status')).toBeNull();
    const leaving = document.querySelector<HTMLElement>('[data-leaving]')!;
    expect(leaving).toHaveAttribute('aria-hidden', 'true');
    await fireEvent.animationEnd(leaving);
    await nextTick();
    expect(document.querySelector('[data-toast-id]')).toBeNull();
  });

  it(c.reduced, async () => {
    render(withToasts, real);
    await fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await nextTick();
    expect(document.querySelector('[data-toast-id]')).toBeNull();
  });
});
