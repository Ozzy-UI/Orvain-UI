/**
 * The deal board's small motions: money that counts to its new value, in the
 * stage totals and the Forecast strip. Everything else (pointer drag, FLIP,
 * the draft opening) is the task board's DOM side, shared.
 *
 *   [data-db-money="<key>"]   an element showing a money text; `data-v` holds the value
 *                             and `data-fmt` is not needed: `format` draws it.
 */

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface DealBoardMotion {
  /** Call after every render: counts changed totals to their new values. */
  update(): void;
  destroy(): void;
}

export function createDealBoardMotion(root: HTMLElement, format: (value: number) => string): DealBoardMotion {
  const last: Record<string, number> = {};
  const runs = new Map<string, number>();
  let dead = false;
  const update = () => {
    root.querySelectorAll<HTMLElement>('[data-db-money]').forEach((el) => {
      const key = el.dataset.dbMoney!;
      const to = Number(el.dataset.v ?? 0);
      const from = last[key];
      last[key] = to;
      if (from === undefined || from === to || reduced()) return;
      const t0 = performance.now();
      const dur = 520;
      const id = (runs.get(key) ?? 0) + 1;
      runs.set(key, id);
      const step = (now: number) => {
        if (dead || runs.get(key) !== id) return;
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        const target = Number(el.dataset.v ?? to);
        el.textContent = format(from + (target - from) * e);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = format(target);
      };
      requestAnimationFrame(step);
    });
  };
  update();
  return {
    update,
    destroy() {
      dead = true;
    },
  };
}
