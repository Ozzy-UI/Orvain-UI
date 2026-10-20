import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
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
import { useDismiss, type DismissReason } from '../internal/useDismiss';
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

describe(cs.name, () => {
  it(cs.uncontrolled, () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a', onChange }));
    expect(result.current[0]).toBe('a');
    expect(result.current[2]).toBe(false);
    act(() => result.current[1]('b'));
    expect(result.current[0]).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it(cs.lazyDefault, () => {
    const init = vi.fn(() => 3);
    const { result, rerender } = renderHook(() => useControllableState({ defaultValue: init }));
    rerender();
    expect(result.current[0]).toBe(3);
    expect(init).toHaveBeenCalledTimes(1);
  });

  it(cs.controlled, () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 'x', onChange }),
      { initialProps: { value: 'a' } },
    );
    expect(result.current[2]).toBe(true);
    act(() => result.current[1]('b'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(result.current[0]).toBe('a');
    rerender({ value: 'b' });
    expect(result.current[0]).toBe('b');
  });

  it(cs.noop, () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
    act(() => result.current[1](1));
    act(() => result.current[1]((n) => n));
    expect(onChange).not.toHaveBeenCalled();
  });

  it(cs.updater, () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 0, onChange }));
    act(() => {
      result.current[1]((n) => n + 1);
      result.current[1]((n) => n + 1);
    });
    expect(result.current[0]).toBe(2);
    expect(onChange.mock.calls).toEqual([[1], [2]]);
  });

  it(cs.rejected, async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ value: false, defaultValue: false, onChange }));
    act(() => result.current[1]((v) => !v));
    await act(async () => {
      await Promise.resolve();
    });
    act(() => result.current[1]((v) => !v));
    expect(onChange.mock.calls).toEqual([[true], [true]]);
    expect(result.current[0]).toBe(false);
  });

  it(cs.warnSwitch, () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { rerender } = renderHook(
      ({ value }: { value: string | undefined }) => useControllableState({ value, defaultValue: '', name: 'Demo value' }),
      { initialProps: { value: 'a' as string | undefined } },
    );
    rerender({ value: 'b' });
    expect(warn).not.toHaveBeenCalled();
    rerender({ value: undefined });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/\[Demo value\] switched from controlled to uncontrolled/);
    rerender({ value: 'c' });
    expect(warn.mock.calls[1]![0]).toMatch(/from uncontrolled to controlled/);
    warn.mockRestore();
  });
  it(cs.warnProd, () => {
    vi.stubEnv('DEV', false);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { rerender } = renderHook(
      ({ value }: { value: string | undefined }) => useControllableState({ value, defaultValue: '' }),
      { initialProps: { value: 'a' as string | undefined } },
    );
    rerender({ value: undefined });
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    vi.unstubAllEnvs();
  });
});

describe(ds.name, () => {
  type Props = {
    onDismiss: (reason: DismissReason) => void;
    open?: boolean;
    portal?: boolean;
    focusOut?: boolean;
    outsidePress?: boolean;
    escapeKey?: boolean;
    extra?: RefObject<Element | null>;
    label?: string;
    children?: React.ReactNode;
  };
  function Surface({ onDismiss, open = true, portal, extra, label = 'surface', children, ...flags }: Props) {
    const trigger = useRef<HTMLButtonElement>(null);
    const surface = useRef<HTMLDivElement>(null);
    const portalled = useRef<HTMLDivElement>(null);
    const ignore = extra ? [trigger, surface, portalled, extra] : [trigger, surface, portalled];
    useDismiss({ open, onDismiss, ignore, ...flags });
    return (
      <div>
        <button ref={trigger} type="button">
          {label} trigger
        </button>
        <div ref={surface} data-testid={label}>
          <button type="button">{label} item</button>
          {children}
        </div>
        {portal &&
          createPortal(
            <div ref={portalled} data-testid={`${label} portal`}>
              portalled
            </div>,
            document.body,
          )}
      </div>
    );
  }
  const created: Element[] = [];
  const outside = () => {
    const el = document.createElement('button');
    document.body.appendChild(el);
    created.push(el);
    return el;
  };
  afterEach(() => {
    created.splice(0).forEach((el) => el.remove());
  });

  it(ds.outside, () => {
    const onDismiss = vi.fn();
    render(<Surface onDismiss={onDismiss} />);
    fireEvent.pointerDown(outside());
    expect(onDismiss).toHaveBeenCalledWith('outside', expect.any(Event));
  });

  it(ds.inside, () => {
    const onDismiss = vi.fn();
    render(<Surface onDismiss={onDismiss} portal />);
    fireEvent.pointerDown(screen.getByText('surface item'));
    fireEvent.pointerDown(screen.getByText('surface trigger'));
    fireEvent.pointerDown(screen.getByTestId('surface portal'));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.shadow, () => {
    const onDismiss = vi.fn();
    const host = document.createElement('div');
    document.body.appendChild(host);
    created.push(host);
    const inner = document.createElement('button');
    host.attachShadow({ mode: 'open' }).appendChild(inner);
    render(<Surface onDismiss={onDismiss} extra={{ current: host }} />);
    fireEvent.pointerDown(inner);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.escapeTop, () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const { rerender } = render(<Surface onDismiss={outer} label="outer" />);
    rerender(
      <Surface onDismiss={outer} label="outer">
        <Surface onDismiss={inner} label="inner" />
      </Surface>,
    );
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    screen.getByText('inner item').dispatchEvent(event);
    expect(inner).toHaveBeenCalledWith('escape', event);
    expect(event.defaultPrevented).toBe(true);
    expect(outer).not.toHaveBeenCalled();
    key(document.body, 'Enter');
    expect(inner).toHaveBeenCalledTimes(1);
  });

  it(ds.escapeHandled, () => {
    const onDismiss = vi.fn();
    render(<Surface onDismiss={onDismiss} />);
    const item = screen.getByText('surface item');
    item.addEventListener('keydown', (e) => e.preventDefault());
    key(item, 'Escape');
    key(item, 'Escape', { isComposing: true });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.nested, () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const { rerender } = render(<Surface onDismiss={outer} label="outer" />);
    rerender(
      <Surface onDismiss={outer} label="outer">
        <Surface onDismiss={inner} label="inner" portal />
      </Surface>,
    );
    fireEvent.pointerDown(screen.getByTestId('inner portal'));
    expect(outer).not.toHaveBeenCalled();
    expect(inner).not.toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByText('outer item'));
    expect(inner).toHaveBeenCalledWith('outside', expect.any(Event));
    expect(outer).not.toHaveBeenCalled();
  });

  it(ds.focusOut, () => {
    const off = vi.fn();
    const on = vi.fn();
    const { unmount } = render(<Surface onDismiss={off} />);
    fireEvent.focusIn(outside());
    expect(off).not.toHaveBeenCalled();
    unmount();
    render(<Surface onDismiss={on} focusOut />);
    fireEvent.focusIn(screen.getByText('surface item'));
    expect(on).not.toHaveBeenCalled();
    fireEvent.focusIn(outside());
    expect(on).toHaveBeenCalledWith('focusout', expect.any(Event));
  });

  it(ds.optOut, () => {
    const onDismiss = vi.fn();
    render(<Surface onDismiss={onDismiss} outsidePress={false} escapeKey={false} />);
    fireEvent.pointerDown(outside());
    key(document.body, 'Escape');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it(ds.closed, () => {
    const onDismiss = vi.fn();
    const { rerender, unmount } = render(<Surface onDismiss={onDismiss} open={false} />);
    fireEvent.pointerDown(outside());
    rerender(<Surface onDismiss={onDismiss} open />);
    unmount();
    fireEvent.pointerDown(outside());
    key(document.body, 'Escape');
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
  });

  it(ds.presence, () => {
    function Menu() {
      const [open, setOpen] = useState(true);
      const trigger = useRef<HTMLButtonElement>(null);
      const surface = useRef<HTMLDivElement>(null);
      const { present } = usePresence(open, surface);
      useDismiss({ open, onDismiss: () => setOpen(false), ignore: [trigger, surface] });
      return (
        <>
          <button ref={trigger} type="button" onClick={() => setOpen((o) => !o)}>
            Menu
          </button>
          {present && <div ref={surface} role="menu" aria-label="Actions" />}
        </>
      );
    }
    render(<Menu />);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.pointerDown(outside());
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

const FRUIT = ['Apple', 'Banana', 'Blueberry', 'Cherry', 'Date'];

function List(props: Partial<UseListNavigationOptions> & { labels?: string[]; disabledAt?: number[] }) {
  const { labels = FRUIT, disabledAt = [], ...options } = props;
  const nav = useListNavigation({
    count: labels.length,
    isDisabled: (i) => disabledAt.includes(i),
    getLabel: (i) => labels[i]!,
    getItemId: (i) => `opt-${i}`,
    ...options,
  });
  const descendant = options.focusStrategy === 'activedescendant';
  return (
    <div
      role="listbox"
      aria-label="Fruit"
      tabIndex={descendant ? 0 : undefined}
      aria-activedescendant={nav.activeDescendant}
      data-active={nav.activeIndex}
      onKeyDown={(e) => nav.onKeyDown(e)}
    >
      {labels.map((label, i) => (
        <div key={label} role="option" aria-selected={i === nav.activeIndex} aria-disabled={disabledAt.includes(i) || undefined} {...nav.getItemProps(i)}>
          {label}
        </div>
      ))}
      <button type="button" onClick={() => nav.move('last')}>
        last
      </button>
    </div>
  );
}
const active = () => Number(screen.getByRole('listbox').getAttribute('data-active'));
const box = () => screen.getByRole('listbox');

describe(ln.name, () => {
  it(ln.vertical, () => {
    render(<List />);
    key(box(), 'ArrowDown');
    expect(active()).toBe(0);
    key(box(), 'ArrowUp');
    expect(active()).toBe(4);
    key(box(), 'ArrowDown');
    expect(active()).toBe(0);
    key(box(), 'ArrowUp');
    key(box(), 'ArrowUp');
    expect(active()).toBe(3);
  });

  it(ln.noLoop, () => {
    render(<List loop={false} defaultActiveIndex={4} />);
    key(box(), 'ArrowDown');
    expect(active()).toBe(4);
    key(box(), 'Home');
    key(box(), 'ArrowUp');
    expect(active()).toBe(0);
  });

  it(ln.disabled, () => {
    render(<List disabledAt={[0, 2, 4]} />);
    key(box(), 'ArrowUp');
    expect(active()).toBe(3);
    key(box(), 'ArrowUp');
    expect(active()).toBe(1);
    key(box(), 'ArrowUp');
    expect(active()).toBe(3);
    key(box(), 'Home');
    expect(active()).toBe(1);
    key(box(), 'End');
    expect(active()).toBe(3);
  });

  it(ln.horizontal, () => {
    const { unmount } = render(<List orientation="horizontal" defaultActiveIndex={1} />);
    key(box(), 'ArrowDown');
    expect(active()).toBe(1);
    key(box(), 'ArrowRight');
    expect(active()).toBe(2);
    key(box(), 'ArrowLeft');
    expect(active()).toBe(1);
    unmount();
    render(<List orientation="horizontal" rtl defaultActiveIndex={1} />);
    key(box(), 'ArrowUp');
    expect(active()).toBe(1);
    key(box(), 'ArrowLeft');
    expect(active()).toBe(2);
    key(box(), 'ArrowRight');
    expect(active()).toBe(1);
  });

  it(ln.both, () => {
    render(<List orientation="both" defaultActiveIndex={1} />);
    key(box(), 'ArrowRight');
    key(box(), 'ArrowDown');
    expect(active()).toBe(3);
    key(box(), 'ArrowLeft');
    key(box(), 'ArrowUp');
    expect(active()).toBe(1);
  });

  it(ln.typeahead, () => {
    vi.useFakeTimers();
    render(<List labels={['Apple', 'Banana', 'Blueberry', 'Cherry', 'Blood orange', 'Bl ue']} disabledAt={[4]} />);
    key(box(), 'b');
    expect(active()).toBe(1);
    key(box(), 'b');
    expect(active()).toBe(2);
    key(box(), 'b');
    expect(active()).toBe(5);
    vi.advanceTimersByTime(600);
    // "bl" matches from the active item on; Space joins a running search.
    key(box(), 'b');
    expect(active()).toBe(1);
    key(box(), 'l');
    expect(active()).toBe(2);
    key(box(), ' ');
    expect(active()).toBe(5);
    vi.advanceTimersByTime(600);
    key(box(), 'c');
    expect(active()).toBe(3);
    vi.advanceTimersByTime(600);
    // A Space that starts nothing is left to the component (select / activate).
    const space = fireEvent.keyDown(box(), { key: ' ' });
    expect(space).toBe(true);
    const miss = fireEvent.keyDown(box(), { key: 'z' });
    expect(miss).toBe(false);
    expect(active()).toBe(3);
    vi.useRealTimers();
  });

  it(ln.noTypeahead, () => {
    const { result } = renderHook(() => useListNavigation({ count: 3 }));
    const event = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    let handled = true;
    act(() => {
      handled = result.current.onKeyDown(event);
    });
    expect(handled).toBe(false);
    expect(event.defaultPrevented).toBe(false);
    render(<List />);
    key(box(), 'ArrowDown', { altKey: true });
    key(box(), 'a', { ctrlKey: true });
    key(box(), 'ArrowDown', { metaKey: true });
    expect(active()).toBe(-1);
  });

  it(ln.roving, () => {
    render(<List disabledAt={[0]} />);
    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
    act(() => options[1]!.focus());
    key(options[1]!, 'ArrowDown');
    expect(document.activeElement).toBe(options[2]);
    expect(options[2]!.tabIndex).toBe(0);
    expect(options[1]!.tabIndex).toBe(-1);
    act(() => options[4]!.focus());
    expect(active()).toBe(4);
    expect(options[4]).toHaveAttribute('aria-selected', 'true');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
  });

  it(ln.activedescendant, () => {
    render(<List focusStrategy="activedescendant" />);
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveAttribute('id', 'opt-0');
    expect(options[0]).not.toHaveAttribute('tabindex');
    box().focus();
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    key(box(), 'ArrowDown');
    key(box(), 'ArrowDown');
    expect(box()).toHaveAttribute('aria-activedescendant', 'opt-1');
    expect(document.activeElement).toBe(box());
    const { result } = renderHook(() => useListNavigation({ count: 2, focusStrategy: 'activedescendant' }));
    expect(result.current.getItemProps(0)).toEqual({});
  });

  it(ln.controlled, () => {
    const onActiveIndexChange = vi.fn();
    const { rerender } = render(<List activeIndex={1} onActiveIndexChange={onActiveIndexChange} />);
    key(box(), 'ArrowDown');
    expect(onActiveIndexChange).toHaveBeenCalledWith(2);
    expect(active()).toBe(1);
    rerender(<List activeIndex={2} onActiveIndexChange={onActiveIndexChange} />);
    expect(active()).toBe(2);
  });

  it(ln.stale, () => {
    const { rerender } = render(<List defaultActiveIndex={4} />);
    expect(active()).toBe(4);
    rerender(<List defaultActiveIndex={4} labels={['Apple', 'Banana']} />);
    expect(active()).toBe(-1);
    rerender(<List defaultActiveIndex={4} labels={['Apple', 'Banana']} fallbackToFirst disabledAt={[0]} />);
    expect(active()).toBe(1);
  });

  it(ln.empty, () => {
    const { result } = renderHook(() => useListNavigation({ count: 0 }));
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
    expect(result.current.onKeyDown(event)).toBe(false);
    expect(event.defaultPrevented).toBe(false);
    expect(result.current.move('next')).toBe(-1);
    const nav = renderHook(() => useListNavigation({ count: 3, homeEnd: false, defaultActiveIndex: 1 }));
    expect(nav.result.current.onKeyDown(new KeyboardEvent('keydown', { key: 'End' }))).toBe(false);
    act(() => {
      nav.result.current.setActiveIndex(2);
    });
    expect(nav.result.current.activeIndex).toBe(2);
    render(<List />);
    fireEvent.click(screen.getByText('last'));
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
