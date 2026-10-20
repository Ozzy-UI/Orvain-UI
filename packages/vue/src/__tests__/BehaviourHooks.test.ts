import { fireEvent, render, screen } from '@testing-library/vue';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, Teleport, type PropType } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addDismissLayer,
  addMonthsClamped,
  buildMonthGrid,
  clampDay,
  dayStamp,
  daysInMonth,
  formatDateRange,
  formatMonthLabel,
  formatShortDate,
  isBeforeDay,
  isDayOutOfRange,
  keyToMove,
  monthGridCells,
  shiftMonth,
} from '@orvain/utils';
import { useControllableState } from '../internal/useControllableState';
import { useDismiss, type DismissReason, type DismissTarget } from '../internal/useDismiss';
import { useListNavigation, type UseListNavigationOptions } from '../internal/useListNavigation';
import { usePresence } from '../internal/usePresence';
import {
  calendarUtils as cu,
  controllable as cs,
  dismiss as ds,
  listNavigation as ln,
} from '../../../../tests/cases/BehaviourHooks';

type KeyInit = { altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; isComposing?: boolean };
const key = (el: Element, k: string, init: KeyInit = {}) => fireEvent.keyDown(el, { key: k, ...init });

/** Runs a composable inside a mounted component and returns what it returned. */
function withSetup<T>(composable: () => T) {
  let result!: T;
  const wrapper = mount(
    defineComponent({
      setup() {
        result = composable();
        return () => null;
      },
    }),
  );
  return { result, wrapper };
}

describe(cs.name, () => {
  it(cs.uncontrolled, () => {
    const onChange = vi.fn();
    const { result } = withSetup(() => useControllableState({ value: () => undefined, defaultValue: 'a', onChange }));
    const [value, setValue, isControlled] = result;
    expect(value.value).toBe('a');
    expect(isControlled.value).toBe(false);
    setValue('b');
    expect(value.value).toBe('b');
    value.value = 'c';
    expect(value.value).toBe('c');
    expect(onChange.mock.calls).toEqual([['b'], ['c']]);
  });

  it(cs.lazyDefault, () => {
    const init = vi.fn(() => 3);
    const { result } = withSetup(() => useControllableState({ value: () => undefined, defaultValue: init }));
    expect(result[0].value).toBe(3);
    expect(init).toHaveBeenCalledTimes(1);
  });

  it(cs.controlled, () => {
    const onChange = vi.fn();
    const prop = ref('a');
    const { result } = withSetup(() => useControllableState({ value: () => prop.value, defaultValue: 'x', onChange }));
    const [value, setValue, isControlled] = result;
    expect(isControlled.value).toBe(true);
    setValue('b');
    expect(onChange).toHaveBeenCalledWith('b');
    expect(value.value).toBe('a');
    prop.value = 'b';
    expect(value.value).toBe('b');
  });

  it(cs.noop, () => {
    const onChange = vi.fn();
    const { result } = withSetup(() => useControllableState({ value: () => undefined, defaultValue: 1, onChange }));
    result[1](1);
    result[1]((n) => n);
    expect(onChange).not.toHaveBeenCalled();
  });

  it(cs.updater, () => {
    const onChange = vi.fn();
    const { result } = withSetup(() => useControllableState({ value: () => undefined, defaultValue: 0, onChange }));
    result[1]((n) => n + 1);
    result[1]((n) => n + 1);
    expect(result[0].value).toBe(2);
    expect(onChange.mock.calls).toEqual([[1], [2]]);
  });

  it(cs.rejected, async () => {
    const onChange = vi.fn();
    const { result } = withSetup(() =>
      useControllableState({ value: () => false, defaultValue: false, onChange }),
    );
    result[1]((v) => !v);
    await Promise.resolve();
    result[1]((v) => !v);
    expect(onChange.mock.calls).toEqual([[true], [true]]);
    expect(result[0].value).toBe(false);
  });

  it(cs.warnSwitch, async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const prop = ref<string | undefined>('a');
    withSetup(() => useControllableState({ value: () => prop.value, defaultValue: '', name: 'Demo value' }));
    prop.value = 'b';
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    prop.value = undefined;
    await nextTick();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/\[Demo value\] switched from controlled to uncontrolled/);
    prop.value = 'c';
    await nextTick();
    expect(warn.mock.calls[1]![0]).toMatch(/from uncontrolled to controlled/);
    warn.mockRestore();
  });
  it(cs.warnProd, async () => {
    vi.stubEnv('DEV', false);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const prop = ref<string | undefined>('a');
    withSetup(() => useControllableState({ value: () => prop.value, defaultValue: '' }));
    prop.value = undefined;
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    vi.unstubAllEnvs();
  });
});

const Surface = defineComponent({
  name: 'Surface',
  props: {
    onDismiss: { type: Function as PropType<(reason: DismissReason) => void>, required: true },
    open: { type: Boolean, default: true },
    portal: Boolean,
    focusOut: Boolean,
    outsidePress: { type: Boolean, default: true },
    escapeKey: { type: Boolean, default: true },
    extra: { type: Object as PropType<DismissTarget>, default: null },
    label: { type: String, default: 'surface' },
  },
  setup(props, { slots }) {
    const trigger = ref<HTMLButtonElement | null>(null);
    const surface = ref<HTMLDivElement | null>(null);
    const portalled = ref<HTMLDivElement | null>(null);
    useDismiss({
      open: () => props.open,
      onDismiss: (reason) => props.onDismiss(reason),
      ignore: () => [trigger, surface, portalled, () => props.extra],
      outsidePress: () => props.outsidePress,
      escapeKey: () => props.escapeKey,
      focusOut: () => props.focusOut,
    });
    return () =>
      h('div', [
        h('button', { ref: trigger, type: 'button' }, `${props.label} trigger`),
        h('div', { ref: surface, 'data-testid': props.label }, [
          h('button', { type: 'button' }, `${props.label} item`),
          slots.default?.(),
        ]),
        props.portal
          ? h(Teleport, { to: 'body' }, [h('div', { ref: portalled, 'data-testid': `${props.label} portal` }, 'portalled')])
          : null,
      ]);
  },
});

const created: Element[] = [];
const outside = () => {
  const el = document.createElement('button');
  document.body.appendChild(el);
  created.push(el);
  return el;
};

describe(ds.name, () => {
  afterEach(() => {
    created.splice(0).forEach((el) => el.remove());
  });

  it(ds.outside, async () => {
    const onDismiss = vi.fn();
    render(Surface, { props: { onDismiss } });
    await fireEvent.pointerDown(outside());
    expect(onDismiss).toHaveBeenCalledWith('outside');
  });

  it(ds.inside, async () => {
    const onDismiss = vi.fn();
    render(Surface, { props: { onDismiss, portal: true } });
    await fireEvent.pointerDown(screen.getByText('surface item'));
    await fireEvent.pointerDown(screen.getByText('surface trigger'));
    await fireEvent.pointerDown(screen.getByTestId('surface portal'));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.shadow, async () => {
    const onDismiss = vi.fn();
    const host = document.createElement('div');
    document.body.appendChild(host);
    created.push(host);
    const inner = document.createElement('button');
    host.attachShadow({ mode: 'open' }).appendChild(inner);
    // A component instance resolves to its root element.
    render(Surface, { props: { onDismiss, extra: { $el: host } } });
    await fireEvent.pointerDown(inner);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.escapeTop, async () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const open = ref(false);
    render({
      setup: () => () =>
        h(Surface, { onDismiss: outer, label: 'outer' }, () =>
          open.value ? h(Surface, { onDismiss: inner, label: 'inner' }) : null,
        ),
    });
    open.value = true;
    await nextTick();
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    screen.getByText('inner item').dispatchEvent(event);
    expect(inner).toHaveBeenCalledWith('escape');
    expect(event.defaultPrevented).toBe(true);
    expect(outer).not.toHaveBeenCalled();
    await key(document.body, 'Enter');
    expect(inner).toHaveBeenCalledTimes(1);
  });

  it(ds.escapeHandled, async () => {
    const onDismiss = vi.fn();
    render(Surface, { props: { onDismiss } });
    const item = screen.getByText('surface item');
    item.addEventListener('keydown', (e) => e.preventDefault());
    await key(item, 'Escape');
    await key(item, 'Escape', { isComposing: true });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.nested, async () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const open = ref(false);
    render({
      setup: () => () =>
        h(Surface, { onDismiss: outer, label: 'outer' }, () =>
          open.value ? h(Surface, { onDismiss: inner, label: 'inner', portal: true }) : null,
        ),
    });
    open.value = true;
    await nextTick();
    await fireEvent.pointerDown(screen.getByTestId('inner portal'));
    expect(outer).not.toHaveBeenCalled();
    expect(inner).not.toHaveBeenCalled();
    await fireEvent.pointerDown(screen.getByText('outer item'));
    expect(inner).toHaveBeenCalledWith('outside');
    expect(outer).not.toHaveBeenCalled();
  });

  it(ds.focusOut, async () => {
    const off = vi.fn();
    const on = vi.fn();
    const first = render(Surface, { props: { onDismiss: off } });
    await fireEvent.focusIn(outside());
    expect(off).not.toHaveBeenCalled();
    first.unmount();
    render(Surface, { props: { onDismiss: on, focusOut: true } });
    await fireEvent.focusIn(screen.getByText('surface item'));
    expect(on).not.toHaveBeenCalled();
    await fireEvent.focusIn(outside());
    expect(on).toHaveBeenCalledWith('focusout');
  });

  it(ds.optOut, async () => {
    const onDismiss = vi.fn();
    render(Surface, { props: { onDismiss, outsidePress: false, escapeKey: false } });
    await fireEvent.pointerDown(outside());
    await key(document.body, 'Escape');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.closed, async () => {
    const onDismiss = vi.fn();
    const view = render(Surface, { props: { onDismiss, open: false } });
    await fireEvent.pointerDown(outside());
    await view.rerender({ onDismiss, open: true });
    view.unmount();
    await fireEvent.pointerDown(outside());
    await key(document.body, 'Escape');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.safe, () => {
    const remove = addDismissLayer({ getElements: () => [], onDismiss: () => {} });
    remove();
    expect(() => remove()).not.toThrow();
    vi.stubGlobal('document', undefined);
    const noop = addDismissLayer({ getElements: () => [], onDismiss: () => {} });
    vi.unstubAllGlobals();
    expect(() => noop()).not.toThrow();
    // A template ref whose component renders no element is simply ignored.
    const onDismiss = vi.fn();
    const { wrapper } = withSetup(() => useDismiss({ open: true, onDismiss, ignore: [{ $el: null }, null] }));
    fireEvent.pointerDown(outside());
    expect(onDismiss).toHaveBeenCalledWith('outside', expect.any(Event));
    wrapper.unmount();
  });

  it(ds.presence, async () => {
    const Menu = defineComponent({
      setup() {
        const open = ref(true);
        const trigger = ref<HTMLButtonElement | null>(null);
        const { present, el } = usePresence(() => open.value);
        useDismiss({ open, onDismiss: () => (open.value = false), ignore: [trigger, el] });
        return () => [
          h('button', { ref: trigger, type: 'button', onClick: () => (open.value = !open.value) }, 'Menu'),
          present.value ? h('div', { ref: el, role: 'menu', 'aria-label': 'Actions' }) : null,
        ];
      },
    });
    render(Menu);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await fireEvent.pointerDown(outside());
    await nextTick();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

const FRUIT = ['Apple', 'Banana', 'Blueberry', 'Cherry', 'Date'];

type ListProps = Partial<Omit<UseListNavigationOptions, 'activeIndex'>> & {
  labels?: string[];
  disabledAt?: number[];
  activeIndex?: number;
};

const List = defineComponent({
  props: {
    labels: { type: Array as PropType<string[]>, default: () => FRUIT },
    disabledAt: { type: Array as PropType<number[]>, default: () => [] },
    options: { type: Object as PropType<ListProps>, default: () => ({}) },
    activeIndex: { type: Number, default: undefined },
  },
  emits: ['update:activeIndex'],
  setup(props, { emit }) {
    const nav = useListNavigation({
      count: () => props.labels.length,
      isDisabled: (i) => props.disabledAt.includes(i),
      getLabel: (i) => props.labels[i]!,
      getItemId: (i) => `opt-${i}`,
      ...props.options,
      activeIndex: () => props.activeIndex,
      onActiveIndexChange: (i) => emit('update:activeIndex', i),
    });
    const descendant = props.options.focusStrategy === 'activedescendant';
    return () =>
      h(
        'div',
        {
          role: 'listbox',
          'aria-label': 'Fruit',
          tabindex: descendant ? 0 : undefined,
          'aria-activedescendant': nav.activeDescendant.value,
          'data-active': nav.activeIndex.value,
          onKeydown: (e: KeyboardEvent) => nav.onKeyDown(e),
        },
        [
          ...props.labels.map((label, i) =>
            h(
              'div',
              {
                key: label,
                role: 'option',
                'aria-selected': i === nav.activeIndex.value,
                'aria-disabled': props.disabledAt.includes(i) || undefined,
                ...nav.getItemProps(i),
              },
              label,
            ),
          ),
          h('button', { type: 'button', onClick: () => nav.move('last') }, 'last'),
        ],
      );
  },
});

const renderList = (props: ListProps = {}) => {
  const { labels, disabledAt, activeIndex, ...options } = props;
  return render(List, {
    props: {
      ...(labels ? { labels } : {}),
      ...(disabledAt ? { disabledAt } : {}),
      ...(activeIndex !== undefined ? { activeIndex } : {}),
      options,
    },
  });
};
const active = () => Number(screen.getByRole('listbox').getAttribute('data-active'));
const box = () => screen.getByRole('listbox');

describe(ln.name, () => {
  it(ln.vertical, async () => {
    renderList();
    await key(box(), 'ArrowDown');
    expect(active()).toBe(0);
    await key(box(), 'ArrowUp');
    expect(active()).toBe(4);
    await key(box(), 'ArrowDown');
    expect(active()).toBe(0);
    await key(box(), 'ArrowUp');
    await key(box(), 'ArrowUp');
    expect(active()).toBe(3);
  });

  it(ln.noLoop, async () => {
    renderList({ loop: false, defaultActiveIndex: 4 });
    await key(box(), 'ArrowDown');
    expect(active()).toBe(4);
    await key(box(), 'Home');
    await key(box(), 'ArrowUp');
    expect(active()).toBe(0);
  });

  it(ln.disabled, async () => {
    renderList({ disabledAt: [0, 2, 4] });
    await key(box(), 'ArrowUp');
    expect(active()).toBe(3);
    await key(box(), 'ArrowUp');
    expect(active()).toBe(1);
    await key(box(), 'ArrowUp');
    expect(active()).toBe(3);
    await key(box(), 'Home');
    expect(active()).toBe(1);
    await key(box(), 'End');
    expect(active()).toBe(3);
  });

  it(ln.horizontal, async () => {
    const first = renderList({ orientation: 'horizontal', defaultActiveIndex: 1 });
    await key(box(), 'ArrowDown');
    expect(active()).toBe(1);
    await key(box(), 'ArrowRight');
    expect(active()).toBe(2);
    await key(box(), 'ArrowLeft');
    expect(active()).toBe(1);
    first.unmount();
    renderList({ orientation: 'horizontal', rtl: true, defaultActiveIndex: 1 });
    await key(box(), 'ArrowUp');
    expect(active()).toBe(1);
    await key(box(), 'ArrowLeft');
    expect(active()).toBe(2);
    await key(box(), 'ArrowRight');
    expect(active()).toBe(1);
  });

  it(ln.both, async () => {
    renderList({ orientation: 'both', defaultActiveIndex: 1 });
    await key(box(), 'ArrowRight');
    await key(box(), 'ArrowDown');
    expect(active()).toBe(3);
    await key(box(), 'ArrowLeft');
    await key(box(), 'ArrowUp');
    expect(active()).toBe(1);
  });

  it(ln.typeahead, async () => {
    vi.useFakeTimers();
    renderList({ labels: ['Apple', 'Banana', 'Blueberry', 'Cherry', 'Blood orange', 'Bl ue'], disabledAt: [4] });
    await key(box(), 'b');
    expect(active()).toBe(1);
    await key(box(), 'b');
    expect(active()).toBe(2);
    await key(box(), 'b');
    expect(active()).toBe(5);
    vi.advanceTimersByTime(600);
    // "bl" matches from the active item on; Space joins a running search.
    await key(box(), 'b');
    expect(active()).toBe(1);
    await key(box(), 'l');
    expect(active()).toBe(2);
    await key(box(), ' ');
    expect(active()).toBe(5);
    vi.advanceTimersByTime(600);
    await key(box(), 'c');
    expect(active()).toBe(3);
    vi.advanceTimersByTime(600);
    // A Space that starts nothing is left to the component (select / activate).
    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    box().dispatchEvent(space);
    expect(space.defaultPrevented).toBe(false);
    const miss = new KeyboardEvent('keydown', { key: 'z', bubbles: true, cancelable: true });
    box().dispatchEvent(miss);
    expect(miss.defaultPrevented).toBe(true);
    await nextTick();
    expect(active()).toBe(3);
    vi.useRealTimers();
  });

  it(ln.noTypeahead, async () => {
    const { result } = withSetup(() => useListNavigation({ count: 3 }));
    const event = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    expect(result.onKeyDown(event)).toBe(false);
    expect(event.defaultPrevented).toBe(false);
    renderList();
    await key(box(), 'ArrowDown', { altKey: true });
    await key(box(), 'a', { ctrlKey: true });
    await key(box(), 'ArrowDown', { metaKey: true });
    expect(active()).toBe(-1);
  });

  it(ln.roving, async () => {
    renderList({ disabledAt: [0] });
    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
    options[1]!.focus();
    await key(options[1]!, 'ArrowDown');
    expect(document.activeElement).toBe(options[2]);
    expect(options[2]!.tabIndex).toBe(0);
    expect(options[1]!.tabIndex).toBe(-1);
    options[4]!.focus();
    await nextTick();
    expect(active()).toBe(4);
    expect(options[4]).toHaveAttribute('aria-selected', 'true');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
  });

  it(ln.activedescendant, async () => {
    renderList({ focusStrategy: 'activedescendant' });
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveAttribute('id', 'opt-0');
    expect(options[0]).not.toHaveAttribute('tabindex');
    box().focus();
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    await key(box(), 'ArrowDown');
    await key(box(), 'ArrowDown');
    expect(box()).toHaveAttribute('aria-activedescendant', 'opt-1');
    expect(document.activeElement).toBe(box());
    const { result } = withSetup(() => useListNavigation({ count: 2, focusStrategy: 'activedescendant' }));
    expect(result.getItemProps(0)).toEqual({});
    // Roving refs accept a component instance (its root element) as well as an element.
    const roving = withSetup(() => useListNavigation({ count: 2 })).result;
    const el = document.createElement('button');
    document.body.appendChild(el);
    roving.getItemProps(1).ref?.({ $el: el });
    roving.move('last');
    expect(document.activeElement).toBe(el);
    roving.getItemProps(1).ref?.(null);
    el.remove();
  });

  it(ln.controlled, async () => {
    const view = renderList({ activeIndex: 1 });
    await key(box(), 'ArrowDown');
    expect(view.emitted('update:activeIndex')).toEqual([[2]]);
    expect(active()).toBe(1);
    await view.rerender({ activeIndex: 2 });
    expect(active()).toBe(2);
  });

  it(ln.stale, async () => {
    const view = renderList({ defaultActiveIndex: 4 });
    expect(active()).toBe(4);
    await view.rerender({ labels: ['Apple', 'Banana'] });
    expect(active()).toBe(-1);
    view.unmount();
    renderList({ defaultActiveIndex: 4, labels: ['Apple', 'Banana'], fallbackToFirst: true, disabledAt: [0] });
    expect(active()).toBe(1);
  });

  it(ln.empty, async () => {
    const { result } = withSetup(() => useListNavigation({ count: 0 }));
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
    expect(result.onKeyDown(event)).toBe(false);
    expect(event.defaultPrevented).toBe(false);
    expect(result.move('next')).toBe(-1);
    const nav = withSetup(() => useListNavigation({ count: 3, homeEnd: false, defaultActiveIndex: 1 })).result;
    expect(nav.onKeyDown(new KeyboardEvent('keydown', { key: 'End' }))).toBe(false);
    nav.setActiveIndex(2);
    expect(nav.activeIndex.value).toBe(2);
    renderList();
    await fireEvent.click(screen.getByText('last'));
    expect(active()).toBe(4);
  });
  it(ln.keyMap, () => {
    const keys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End', 'Tab'];
    expect(keys.map((k) => keyToMove(k, 'vertical'))).toEqual(['next', 'prev', null, null, 'first', 'last', null]);
    expect(keys.map((k) => keyToMove(k, 'horizontal'))).toEqual([null, null, 'next', 'prev', 'first', 'last', null]);
    expect(keys.map((k) => keyToMove(k, 'both', true, false))).toEqual(['next', 'prev', 'prev', 'next', null, null, null]);
  });
});

describe(cu.name, () => {
  it(cu.months, () => {
    expect(shiftMonth(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 1));
    expect(shiftMonth(new Date(2026, 0, 15), -1)).toEqual(new Date(2025, 11, 1));
    expect(daysInMonth(new Date(2024, 1, 10))).toBe(29);
    expect(daysInMonth(new Date(2025, 1, 10))).toBe(28);
    expect(addMonthsClamped(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
  });

  it(cu.days, () => {
    const morning = new Date(2026, 4, 10, 8);
    const evening = new Date(2026, 4, 10, 22);
    expect(dayStamp(morning)).toBe(dayStamp(evening));
    expect(isBeforeDay(morning, evening)).toBe(false);
    expect(isBeforeDay(morning, new Date(2026, 4, 11, 1))).toBe(true);
    const min = new Date(2026, 4, 5, 18);
    const max = new Date(2026, 4, 20, 6);
    expect(isDayOutOfRange(new Date(2026, 4, 5, 9), min, max)).toBe(false);
    expect(isDayOutOfRange(new Date(2026, 4, 4, 23), min, max)).toBe(true);
    expect(isDayOutOfRange(new Date(2026, 4, 21), min, max)).toBe(true);
    expect(isDayOutOfRange(new Date(2020, 0, 1))).toBe(false);
    expect(clampDay(new Date(2026, 4, 1), min, max)).toEqual(new Date(2026, 4, 5));
    expect(clampDay(new Date(2026, 4, 25), min, max)).toEqual(new Date(2026, 4, 20));
    expect(clampDay(morning, min, max)).toBe(morning);
    expect(clampDay(morning, null, null)).toBe(morning);
  });

  it(cu.grid, () => {
    // May 2026 starts on a Friday and has 31 days.
    const weeks = monthGridCells(new Date(2026, 4, 1));
    expect(weeks).toHaveLength(6);
    expect(weeks[0]!.slice(0, 5).every((c) => !c.inMonth && !c.trailing)).toBe(true);
    expect(weeks[0]![5]).toMatchObject({ day: 1, inMonth: true, trailing: false });
    expect(weeks[5]![6]).toMatchObject({ day: 6, inMonth: false, trailing: true });
    // February 2026 fills exactly 4 weeks from Sunday; fixedWeeks pads it to 6.
    expect(buildMonthGrid(new Date(2026, 1, 1))).toHaveLength(4);
    const fixed = buildMonthGrid(new Date(2026, 1, 1), 0, true);
    expect(fixed).toHaveLength(6);
    expect(fixed[5]![6]).toEqual(new Date(2026, 2, 14));
    expect(monthGridCells(new Date(2026, 1, 1), 1)[0]![0]!.date).toEqual(new Date(2026, 0, 26));
  });

  it(cu.labels, () => {
    expect(formatMonthLabel(new Date(2026, 1, 1))).toBe('February 2026');
    expect(formatMonthLabel(new Date(2026, 1, 1), 'fr-FR')).toBe('Février 2026');
    expect(formatShortDate(new Date(2025, 7, 3))).toBe('Aug 03, 2025');
    const a = new Date(2025, 7, 3);
    const b = new Date(2025, 7, 9);
    expect(formatDateRange(a, b)).toBe('Aug 03, 2025 – Aug 09, 2025');
    expect(formatDateRange(a, null)).toBe('Aug 03, 2025');
    expect(formatDateRange(null, b)).toBe('Aug 09, 2025');
    expect(formatDateRange(null, null)).toBe('—');
    expect(formatDateRange(undefined, undefined, 'en-US', '')).toBe('');
  });
});
