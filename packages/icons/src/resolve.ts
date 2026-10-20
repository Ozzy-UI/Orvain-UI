// `@orvain/icons/resolve`: icon prop values → definitions, through the icons the
// app registered (see ./name-store.ts). Imports no icons itself.
import type { IconDefinition } from './types';
import type { IconSource } from './icon-source';
import { lookupIcon } from './name-store';

export type { IconSource };

/**
 * Resolves an icon prop value. Definitions pass through; names resolve when
 * registered (`registerIcons`, `@orvain/icons/all`). Unknown names and empty
 * values return `undefined`.
 */
export function resolveIcon(icon: IconSource | null | undefined): IconDefinition | undefined {
  if (icon == null) return undefined;
  return typeof icon === 'string' ? lookupIcon(icon) : icon;
}

/**
 * Marks a public component whose props accept icon names; returns it as is.
 * The package entries export those components through this call (see
 * docs/icons.md). Names need no setup per component: they resolve
 * through the shared registration, so the wrapper adds no icons to a bundle.
 */
export function withIconNames<T>(component: T): T {
  return component;
}
