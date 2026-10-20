// Icon names → definitions, shared by `@orvain/react` and `@orvain/vue`.
//
// Components draw icons through one internal renderer that takes a definition
// or a name. Definitions draw directly. A name is looked up among the icons the
// app registered: `registerIcons(iconSearch, …)` for the few it renders by name,
// or `import '@orvain/icons/all'` for every icon. Nothing registers icons by
// default and nothing here imports them, so a bundle carries only the icons it
// imports. Renderers subscribe, so icons registered later (for example by a lazy
// `import('@orvain/icons/all')`) redraw the names that were waiting for them.
//
// Deliberately no built-in on-demand loader: a dynamic `import()` of the full
// set from this module puts the whole set into the initial bundle under esbuild
// (inlined without code splitting, pulled into a shared chunk with it).
import type { IconDefinition } from './types';
import { isIconDefinition } from './is-icon-definition';

/** What `registerIcons` takes: definitions, lists of them, or objects of them (`iconRegistry`, `{ iconSearch }`). */
export type IconRegistration =
  | IconDefinition
  | readonly IconDefinition[]
  | Readonly<Record<string, IconDefinition>>;

const icons = new Map<string, IconDefinition>();
const listeners = new Set<() => void>();
let version = 0;

/**
 * Makes icons renderable by name (`<Icon name="…">`, `icon="…"` props), under
 * each definition's `name`. Call it once at start-up, before the first render,
 * so names render synchronously and on the server. Registering a custom
 * definition (`{ name: 'acme-logo', viewBox, body }`) adds a new name; reusing a
 * built-in name replaces that icon.
 */
export function registerIcons(...registrations: IconRegistration[]): void {
  let changed = false;
  for (const registration of registrations) {
    const list: readonly IconDefinition[] = isIconDefinition(registration)
      ? [registration]
      : Array.isArray(registration)
        ? registration
        : Object.values(registration);
    for (const icon of list) {
      if (icons.get(icon.name) === icon) continue;
      icons.set(icon.name, icon);
      changed = true;
    }
  }
  if (!changed) return;
  version += 1;
  listeners.forEach((listener) => listener());
}

/** The registered icon for `name`, or `undefined`. */
export function lookupIcon(name: string): IconDefinition | undefined {
  return icons.get(name);
}

/**
 * Low-level, for renderers: a number that changes whenever icons are
 * registered (a `useSyncExternalStore` snapshot).
 */
export function getIconsVersion(): number {
  return version;
}

/** Low-level, for renderers: calls `listener` after icons are registered. Returns the unsubscribe function. */
export function subscribeIcons(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
