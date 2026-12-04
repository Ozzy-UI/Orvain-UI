/**
 * The small observable behind the text-area blocks' controllers: immutable
 * snapshots and a subscribe function that React (`useSyncExternalStore`) and
 * Vue (a `shallowRef`) both follow. Plain TypeScript, no framework imports.
 */
export class TaStore<S extends object> {
  protected state: S;
  private listeners = new Set<() => void>();

  constructor(initial: S) {
    this.state = initial;
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };

  getSnapshot = () => this.state;

  protected set(patch: Partial<S>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }
}

export const taReducedMotion = (): boolean => {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** Moves an index by `delta`, wrapping at both ends. */
export const taWrap = (i: number, delta: number, n: number) => (n ? (((i + delta) % n) + n) % n : -1);

export const taWords = (s: string) => (s.trim().match(/\S+/g) || []).length;

/** Splits `text` around the first case-insensitive occurrence of `query` (the start of a word first). */
export function taHighlight(text: string, query: string): { text: string; match: boolean }[] {
  const q = query.trim();
  if (!q) return [{ text, match: false }];
  const lo = text.toLowerCase();
  const ql = q.toLowerCase();
  let i = lo.startsWith(ql) ? 0 : -1;
  if (i < 0) {
    const m = new RegExp('[\\s-]' + ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).exec(lo);
    if (m) i = m.index + 1;
  }
  if (i < 0) return [{ text, match: false }];
  return [
    { text: text.slice(0, i), match: false },
    { text: text.slice(i, i + q.length), match: true },
    { text: text.slice(i + q.length), match: false },
  ].filter((p) => p.text);
}
