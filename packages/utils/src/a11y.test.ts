// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as A11y from './a11y';

type Listener = () => void;

const fakeEl = () => {
  const focus = vi.fn();
  return { el: { focus } as unknown as HTMLElement, focus };
};

describe('focusQuietly', () => {
  let fire: (type: string) => void;
  let mod: typeof A11y;

  beforeEach(async () => {
    vi.resetModules();
    const listeners = new Map<string, Listener[]>();
    vi.stubGlobal('document', {
      addEventListener: (type: string, fn: Listener) => listeners.set(type, [...(listeners.get(type) ?? []), fn]),
    });
    fire = (type) => listeners.get(type)?.forEach((fn) => fn());
    mod = await import('./a11y');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does nothing without an element', () => {
    expect(() => mod.focusQuietly(null)).not.toThrow();
  });

  it('asks for no focus ring by default and after a pointer press', () => {
    const a = fakeEl();
    mod.focusQuietly(a.el);
    expect(a.focus).toHaveBeenCalledWith({ focusVisible: false });

    fire('keydown');
    fire('pointerdown');
    expect(mod.lastInputWasKeyboardEvent()).toBe(false);
    const b = fakeEl();
    mod.focusQuietly(b.el);
    expect(b.focus).toHaveBeenCalledWith({ focusVisible: false });
  });

  it('asks for the ring after a key press and passes other options through', () => {
    fire('keydown');
    expect(mod.lastInputWasKeyboardEvent()).toBe(true);
    const a = fakeEl();
    mod.focusQuietly(a.el, { preventScroll: true });
    expect(a.focus).toHaveBeenCalledWith({ preventScroll: true, focusVisible: true });
    fire('touchstart');
    expect(mod.lastInputWasKeyboardEvent()).toBe(false);
  });
});

describe('focus on an open dialog (jsdom)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('blurs an element that already has focus before focusing it quietly', async () => {
    vi.resetModules();
    const mod = await import('./a11y');
    const btn = document.createElement('button');
    document.body.appendChild(btn);
    btn.focus();
    const blur = vi.spyOn(btn, 'blur');
    const focus = vi.spyOn(btn, 'focus');
    mod.focusQuietly(btn);
    expect(blur).toHaveBeenCalledTimes(1);
    expect(blur.mock.invocationCallOrder[0]).toBeLessThan(focus.mock.invocationCallOrder[0]!);
    expect(focus).toHaveBeenCalledWith({ focusVisible: false });
  });

  it('focusDialogInitial drops the focus showModal() put on another control', async () => {
    vi.resetModules();
    const mod = await import('./a11y');
    const dialog = document.createElement('div');
    const first = document.createElement('button');
    const field = document.createElement('input');
    dialog.append(first, field);
    document.body.appendChild(dialog);
    first.focus();
    const blur = vi.spyOn(first, 'blur');
    expect(mod.focusDialogInitial(dialog)).toBe(field);
    expect(blur).toHaveBeenCalled();
    expect(document.activeElement).toBe(field);
  });

  it('marks a text field focused without the keyboard until the next key press', async () => {
    vi.resetModules();
    const mod = await import('./a11y');
    const field = document.createElement('input');
    const btn = document.createElement('button');
    document.body.append(field, btn);
    mod.focusQuietly(field);
    expect(field.hasAttribute('data-quiet-focus')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(field.hasAttribute('data-quiet-focus')).toBe(false);
    mod.focusQuietly(btn);
    expect(btn.hasAttribute('data-quiet-focus')).toBe(false);
  });
});
