import { fireEvent, render, screen, waitFor } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { cwd } from 'node:process';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeFloatingLayout, isInTopLayer, placeFloating, type FloatingRect } from '@orvain/utils';
import DropdownMenuButton from '../components/blocks/overlay/DropdownMenuButton/DropdownMenuButton.vue';
import Popover from '../components/blocks/overlay/Popover/Popover.vue';
import { useFloating } from '../internal/useFloating';
import { engine as en, overlay as ov } from '../../../../tests/cases/Floating';
import { stylesSrc } from '../../../../tests/setup/styles-src';

const VIEW: FloatingRect = { left: 0, top: 0, width: 1000, height: 800 };
const rect = (left: number, top: number, width: number, height: number): FloatingRect => ({ left, top, width, height });

describe(en.name, () => {
  it(en.anchorHidden, () => {
    const anchor = document.createElement('button');
    const panel = document.createElement('div');
    document.body.append(anchor, panel);
    let top = 100;
    anchor.getBoundingClientRect = () => ({ left: 100, top, width: 80, height: 40, right: 180, bottom: top + 40, x: 100, y: top, toJSON: () => ({}) }) as DOMRect;
    placeFloating(anchor, panel, { offset: 8 });
    expect(panel.style.visibility).toBe('');
    top = -200;
    placeFloating(anchor, panel, { offset: 8 });
    expect(panel.hasAttribute('data-anchor-hidden')).toBe(true);
    expect(panel.style.visibility).toBe('hidden');
    top = 100;
    placeFloating(anchor, panel, { offset: 8 });
    expect(panel.hasAttribute('data-anchor-hidden')).toBe(false);
    expect(panel.style.visibility).toBe('');
    anchor.remove();
    panel.remove();
  });

  it(en.place, () => {
    const l = computeFloatingLayout(rect(100, 100, 80, 40), { width: 200, height: 100 }, VIEW, { offset: 8 });
    expect(l).toMatchObject({ x: 100, y: 148, side: 'bottom', align: 'start', flipped: false });
    const end = computeFloatingLayout(rect(300, 100, 80, 40), { width: 200, height: 100 }, VIEW, {
      side: 'top',
      align: 'end',
      offset: 4,
    });
    expect(end).toMatchObject({ x: 180, y: 144, side: 'bottom', flipped: true });
    const right = computeFloatingLayout(rect(100, 300, 80, 40), { width: 200, height: 100 }, VIEW, {
      side: 'right',
      align: 'center',
      offset: 8,
    });
    expect(right).toMatchObject({ x: 188, y: 270, side: 'right' });
  });

  it(en.flip, () => {
    const nearBottom = rect(100, 700, 80, 40);
    expect(computeFloatingLayout(nearBottom, { width: 200, height: 200 }, VIEW, { offset: 8 })).toMatchObject({
      side: 'top',
      y: 492,
      flipped: true,
    });
    expect(computeFloatingLayout(nearBottom, { width: 200, height: 200 }, VIEW, { offset: 8, flip: false }).side).toBe(
      'bottom',
    );
    // Neither side fits: the one with more room wins.
    const tall = computeFloatingLayout(rect(100, 300, 80, 40), { width: 200, height: 700 }, VIEW, { offset: 8 });
    expect(tall.side).toBe('bottom');
  });

  it(en.shift, () => {
    const l = computeFloatingLayout(rect(900, 100, 80, 40), { width: 300, height: 100 }, VIEW, { offset: 8 });
    expect(l).toMatchObject({ x: 692, shifted: true });
    const both = computeFloatingLayout(rect(100, 760, 0, 0), { width: 100, height: 300 }, VIEW, {
      shift: 'both',
      flip: false,
    });
    expect(both.y).toBe(492);
    const none = computeFloatingLayout(rect(900, 100, 80, 40), { width: 300, height: 100 }, VIEW, { shift: false });
    expect(none.x).toBe(900);
  });

  it(en.rtl, () => {
    const anchor = rect(400, 100, 100, 40);
    expect(computeFloatingLayout(anchor, { width: 200, height: 50 }, VIEW, { rtl: true }).x).toBe(300);
    expect(computeFloatingLayout(anchor, { width: 200, height: 50 }, VIEW, { rtl: true, align: 'end' }).x).toBe(400);
  });

  it(en.arrow, () => {
    const centred = computeFloatingLayout(rect(400, 100, 40, 40), { width: 200, height: 50 }, VIEW, {
      arrowInset: 24,
    });
    expect(centred.arrow).toBe(24);
    const shifted = computeFloatingLayout(rect(960, 100, 30, 40), { width: 200, height: 50 }, VIEW, {
      arrowInset: 24,
    });
    expect(shifted).toMatchObject({ x: 792, shifted: true, arrow: 176 });
  });

  it(en.anchorPoint, () => {
    const l = computeFloatingLayout(rect(400, 100, 40, 40), { width: 120, height: 30 }, VIEW, {
      anchorPoint: 12,
      offset: 4,
    });
    expect(l.x).toBe(408);
    const end = computeFloatingLayout(rect(400, 100, 40, 40), { width: 120, height: 30 }, VIEW, {
      anchorPoint: 12,
      align: 'end',
    });
    expect(end.x).toBe(312);
  });
});

/** Gives the matched elements a layout: jsdom has none. */
function fakeLayout(sizeOf: (el: Element) => { rect?: FloatingRect; width?: number; height?: number } | null) {
  const zero = { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) };
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const r = sizeOf(this)?.rect;
    if (!r) return zero as DOMRect;
    return { ...zero, x: r.left, y: r.top, ...r, right: r.left + r.width, bottom: r.top + r.height } as DOMRect;
  });
  const define = (prop: 'offsetWidth' | 'offsetHeight', key: 'width' | 'height') =>
    vi.spyOn(HTMLElement.prototype, prop, 'get').mockImplementation(function (this: HTMLElement) {
      return sizeOf(this)?.[key] ?? 0;
    });
  define('offsetWidth', 'width');
  define('offsetHeight', 'height');
}

const items = [
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
];
const trigger = () => h('button', { type: 'button' }, 'Actions');

/** Renders `child` inside an overflow:hidden box (and a paragraph outside it). */
const clipped = (child: () => VNode) =>
  defineComponent({
    render: () => [h('p', 'Outside'), h('div', { style: { overflow: 'hidden', height: '40px' } }, [child()])],
  });
const menu = () => h(DropdownMenuButton, { items }, { trigger });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe(ov.name, () => {
  afterEach(() => vi.restoreAllMocks());

  it(ov.topLayer, async () => {
    render(clipped(menu));
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await settle();
    const panel = screen.getByRole('menu').parentElement!;
    expect(panel).toHaveClass('floating');
    expect(panel.getAttribute('popover')).toBe('manual');
    expect(isInTopLayer(panel)).toBe(true);
    expect(panel.style.left).toMatch(/px$/);
    expect(panel.style.top).toMatch(/px$/);
  });

  it(ov.closed, async () => {
    const Harness = defineComponent({
      setup() {
        const open = ref(true);
        const anchor = ref<HTMLButtonElement | null>(null);
        const panel = ref<HTMLDivElement | null>(null);
        useFloating({
          open: () => open.value,
          anchor: () => anchor.value,
          floating: () => panel.value,
          options: () => ({ offset: 4 }),
        });
        return () => [
          h('button', { ref: anchor, type: 'button', onClick: () => (open.value = false) }, 'Anchor'),
          h('div', { ref: panel, 'data-testid': 'panel' }),
        ];
      },
    });
    render(Harness);
    await settle();
    const panel = screen.getByTestId('panel');
    expect(isInTopLayer(panel)).toBe(true);
    expect(panel.style.getPropertyValue('--ods-anchor-width')).toBe('0px');
    await fireEvent.click(screen.getByRole('button', { name: 'Anchor' }));
    await settle();
    expect(isInTopLayer(panel)).toBe(false);
    expect(panel.hasAttribute('popover')).toBe(false);
  });

  it(ov.flip, async () => {
    render(DropdownMenuButton, { props: { items }, slots: { trigger } });
    const button = screen.getByRole('button', { name: 'Actions' });
    const wrapper = button.closest('span')!.parentElement!.closest('div')!;
    fakeLayout((el) => {
      if (el === wrapper) return { rect: rect(100, 700, 80, 40) };
      if (el instanceof HTMLElement && el.id.startsWith('ods-popover')) return { width: 220, height: 200 };
      return null;
    });
    await userEvent.click(button);
    await settle();
    const panel = screen.getByRole('menu').parentElement!;
    expect(panel.dataset.side).toBe('top');
    expect(panel.style.top).toBe('492px');
    expect(panel).toHaveClass('placement-top');
  });
  it(ov.zIndex, () => {
    const src = join(cwd(), 'src');
    const read = (file: string) => readFileSync(join(stylesSrc, file), 'utf8');
    expect(read('internal/Floating.module.css')).toMatch(/z-index: var\(--orvain-z-index-dropdown\)/);
    expect(read('components/Tooltip/Tooltip.module.css')).toMatch(/z-index: var\(--orvain-z-index-tooltip\)/);
    expect(read('components/blocks/overlay/Popover/Popover.module.css')).toMatch(/z-index: var\(--orvain-z-index-popover\)/);
    expect(read('components/blocks/overlay/Toast/Toast.module.css')).toMatch(/z-index: var\(--orvain-z-index-toast\)/);
    const literals: string[] = [];
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (p.endsWith('.css'))
          for (const m of readFileSync(p, 'utf8').matchAll(/(?<![\w-])z-index\s*:\s*([^;}]+)/g))
            // -1 is a layer behind its own host's content, not a page layer.
            if (m[1]!.trim() !== '-1' && !m[1]!.includes('var(--orvain-z-index-')) literals.push(`${p}: ${m[1]}`);
      }
    };
    walk(src);
    walk(stylesSrc);
    expect(literals).toEqual([]);
  });

  it(ov.dismiss, async () => {
    render(clipped(menu));
    const button = screen.getByRole('button', { name: 'Actions' });
    await userEvent.click(button);
    await settle();
    await fireEvent.pointerDown(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await fireEvent.pointerDown(screen.getByText('Outside'));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await userEvent.click(button);
    await settle();
    await fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Edit' }), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it(ov.focus, async () => {
    render(clipped(menu));
    const button = screen.getByRole('button', { name: 'Actions' });
    button.focus();
    await userEvent.keyboard('{Enter}');
    await settle();
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Edit' }));
    const panel = screen.getByRole('menu').parentElement!;
    // Same DOM position as before: right after the trigger inside the component.
    expect(button.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(panel.previousElementSibling?.contains(button)).toBe(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(document.activeElement).toBe(button);
  });

  it(ov.popover, async () => {
    let atEdge = false;
    fakeLayout((el) => {
      if (el.classList.contains('wrapper')) return { rect: rect(atEdge ? 1000 : 300, 100, 20, 20) };
      if (el instanceof HTMLElement && el.id === 'pop') return { width: 300, height: 120 };
      return null;
    });
    render(Popover, {
      props: { open: true },
      attrs: { id: 'pop', 'aria-label': 'Info' },
      slots: { trigger: () => h('button', { type: 'button' }, 'Info'), default: () => 'Details' },
    });
    await settle();
    const panel = screen.getByRole('dialog', { name: 'Info' });
    expect(isInTopLayer(panel)).toBe(true);
    expect(panel.style.getPropertyValue('--ods-popover-tail-x')).toBe('');
    // With the trigger at the right edge the panel shifts left, the tail follows.
    atEdge = true;
    window.dispatchEvent(new Event('resize'));
    await settle();
    expect(panel.style.left).toBe('716px');
    expect(panel.style.getPropertyValue('--ods-popover-tail-x')).toBe('276px');
  });

});
