/**
 * The small observable behind the dropdown blocks' controllers: immutable
 * snapshots, a subscribe function React (`useSyncExternalStore`) and Vue
 * (a `shallowRef`) can both follow. Plain TypeScript, no framework imports.
 */
export class DDStore<S extends object> {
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

/** The bits of a keyboard event the controllers read. */
export interface DDKey {
  key: string;
  altKey?: boolean;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  code?: string;
}

/** What the view does with the key: nothing, `preventDefault`, or that and `stopPropagation`. */
export type DDKeyResult = 'none' | 'prevent' | 'stop';

/** A printable key that is not part of a chord. */
export const isTypeChar = (e: DDKey) =>
  e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey;

/** Type-ahead: letters typed within 600ms make one prefix; returns the matching index or -1. */
export function createRowTypeahead(ms = 600) {
  let buf = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (ch: string, labels: readonly string[], from: number) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      buf = '';
    }, ms);
    buf += ch.toLowerCase();
    const n = labels.length;
    if (!n) return -1;
    const start = buf.length === 1 ? from + 1 : from;
    for (let k = 0; k < n; k++) {
      const i = (((start + k) % n) + n) % n;
      if (labels[i]!.toLowerCase().startsWith(buf)) return i;
    }
    return -1;
  };
}

/** One piece of a string split around a query match. */
export interface DDHighlightPart {
  text: string;
  match: boolean;
}

/** Splits `text` around the first case-insensitive occurrence of `query`. */
export function highlightParts(text: string, query: string): DDHighlightPart[] {
  const q = query.trim();
  if (!q) return [{ text, match: false }];
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return [{ text, match: false }];
  return [
    { text: text.slice(0, i), match: false },
    { text: text.slice(i, i + q.length), match: true },
    { text: text.slice(i + q.length), match: false },
  ].filter((p) => p.text);
}

/** Moves an index by `delta`, wrapping at both ends. */
export const wrapIndex = (i: number, delta: number, n: number) =>
  n ? (((i + delta) % n) + n) % n : -1;
/** Moves an index by `delta`, stopping at both ends. */
export const clampIndex = (i: number, delta: number, n: number) =>
  n ? Math.max(0, Math.min(n - 1, i + delta)) : -1;

export const reducedMotionNow = (): boolean => {
  try {
    return (
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
};
