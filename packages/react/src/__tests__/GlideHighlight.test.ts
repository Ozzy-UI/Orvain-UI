import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attachGlideHighlight } from '@orvain/utils';
import { glideCore as g } from '../../../../tests/cases/GlideSortHeader';

/** jsdom has no layout: give every element a fixed box so the glide has something to measure. */
function layoutStub() {
  const proto = HTMLElement.prototype;
  const saved = ['offsetParent', 'offsetLeft', 'offsetTop', 'offsetWidth', 'offsetHeight'].map(
    (k) => [k, Object.getOwnPropertyDescriptor(proto, k)] as const,
  );
  Object.defineProperty(proto, 'offsetParent', { configurable: true, get() { return (this as HTMLElement).closest('[data-host]'); } });
  Object.defineProperty(proto, 'offsetLeft', { configurable: true, get() { return 4; } });
  Object.defineProperty(proto, 'offsetTop', { configurable: true, get() { return 10 * Number((this as HTMLElement).dataset.i ?? 0); } });
  Object.defineProperty(proto, 'offsetWidth', { configurable: true, get() { return 100; } });
  Object.defineProperty(proto, 'offsetHeight', { configurable: true, get() { return 30; } });
  return () => {
    for (const [k, d] of saved) {
      if (d) Object.defineProperty(proto, k, d);
      else delete (proto as unknown as Record<string, unknown>)[k];
    }
  };
}

function setup(rest?: string) {
  const host = document.createElement('div');
  host.setAttribute('data-host', '');
  host.innerHTML = `
    <span data-layer></span>
    <button role="menuitem" data-i="0">One</button>
    <button role="menuitem" data-i="1" aria-selected="true">Two</button>
    <button role="menuitem" data-i="2" disabled>Three</button>`;
  document.body.append(host);
  const layer = host.querySelector<HTMLElement>('[data-layer]')!;
  const rows = [...host.querySelectorAll<HTMLElement>('button')];
  const stop = attachGlideHighlight(host, layer, { items: '[role="menuitem"]', rest, skip: undefined });
  return { host, layer, rows, stop };
}

let restore: () => void;
beforeEach(() => {
  restore = layoutStub();
});
afterEach(() => {
  restore();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const over = (el: Element) => el.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));

describe(g.name, () => {
  it(g.hover, () => {
    const { layer, rows, stop } = setup();
    expect(layer).not.toHaveAttribute('data-on');
    over(rows[1]!);
    expect(layer).toHaveAttribute('data-on');
    expect(layer.style.transform).toBe('translate(4px, 10px)');
    expect(layer.style.width).toBe('100px');
    expect(layer.style.height).toBe('30px');
    stop();
  });

  it(g.focus, () => {
    const { layer, rows, stop } = setup();
    rows[0]!.focus();
    expect(layer).toHaveAttribute('data-on');
    expect(layer.style.transform).toBe('translate(4px, 0px)');
    rows[0]!.blur();
    expect(layer).not.toHaveAttribute('data-on');
    stop();
  });

  it(g.rest, () => {
    const { host, layer, rows, stop } = setup('[aria-selected="true"]');
    expect(layer).toHaveAttribute('data-on');
    expect(layer.style.transform).toBe('translate(4px, 10px)');
    over(rows[0]!);
    expect(layer.style.transform).toBe('translate(4px, 0px)');
    host.dispatchEvent(new MouseEvent('pointerleave'));
    expect(layer.style.transform).toBe('translate(4px, 10px)');
    stop();
  });

  it(g.skip, () => {
    const host = document.createElement('div');
    host.setAttribute('data-host', '');
    host.innerHTML = '<span></span><button role="tab" aria-selected="true">A</button><button role="tab" aria-selected="false">B</button>';
    document.body.append(host);
    const layer = host.querySelector('span')!;
    const [a, b] = [...host.querySelectorAll('button')];
    const stop = attachGlideHighlight(host, layer, { items: '[role="tab"]', skip: '[aria-selected="true"]' });
    over(a!);
    expect(layer).not.toHaveAttribute('data-on');
    over(b!);
    expect(layer).toHaveAttribute('data-on');
    stop();
  });

  it(g.disabled, () => {
    const { layer, rows, stop } = setup();
    over(rows[2]!);
    expect(layer).not.toHaveAttribute('data-on');
    stop();
  });

  it(g.jump, () => {
    // The test setup runs as a user who prefers reduced motion; this part wants the full motion.
    const original = window.matchMedia;
    const media = (reduce: boolean) =>
      ((q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as never;
    // The stillness attribute is set for a jump and removed again straight after it.
    const countJumps = (layer: HTMLElement) => {
      const seen: boolean[] = [];
      const set = layer.setAttribute.bind(layer);
      vi.spyOn(layer, 'setAttribute').mockImplementation((k, v) => {
        if (k === 'data-still') seen.push(true);
        set(k, v);
      });
      return seen;
    };
    window.matchMedia = media(false);
    const { layer, rows, stop } = setup();
    const seen = countJumps(layer);
    over(rows[0]!);
    expect(seen).toHaveLength(1); // first show jumps
    over(rows[1]!);
    expect(seen).toHaveLength(1); // then it travels
    expect(layer).not.toHaveAttribute('data-still');
    stop();
    document.body.innerHTML = '';
    window.matchMedia = media(true);
    const again = setup();
    const seen2 = countJumps(again.layer);
    over(again.rows[0]!);
    over(again.rows[1]!);
    expect(seen2).toHaveLength(2); // every move jumps under reduced motion
    again.stop();
    window.matchMedia = original;
  });

  it(g.cleanup, () => {
    const { layer, rows, stop } = setup();
    over(rows[0]!);
    expect(layer).toHaveAttribute('data-on');
    stop();
    expect(layer).not.toHaveAttribute('data-on');
    over(rows[1]!);
    expect(layer).not.toHaveAttribute('data-on');
  });
});
