// Name → icon lookup for the internal icon renderer (IconBase). Names resolve
// through the icons the app registered (see @orvain/icons name-store); no icon
// set is imported here. A name that is not registered draws nothing, with a
// development warning, and draws as soon as it is registered.
import { useEffect, useSyncExternalStore } from 'react';
import { getIconsVersion, lookupIcon, subscribeIcons, type IconDefinition } from '@orvain/icons';

const warned = new Set<string>();

function warnUnregistered(name: string): void {
  if (!import.meta.env?.DEV || warned.has(name)) return;
  warned.add(name);
  console.warn(
    `[@orvain/react] icon name "${name}" is not registered, so it draws nothing. The icons components ` +
      'draw themselves need no setup; names your app passes in do. Register them once at start-up: ' +
      "registerIcons(…) from '@orvain/icons', or import '@orvain/icons/all' for every icon. " +
      'Or pass the definition instead (icon={…}).',
  );
}

/**
 * Turns an icon prop value (name or definition) into a definition. Definitions
 * are returned as is; names use the registered icons, and the component
 * re-renders when icons are registered.
 */
export function useIconDefinition(icon: string | IconDefinition | null | undefined): IconDefinition | undefined {
  useSyncExternalStore(subscribeIcons, getIconsVersion, getIconsVersion);
  const definition = typeof icon === 'string' ? lookupIcon(icon) : (icon ?? undefined);
  const missing = typeof icon === 'string' && definition === undefined ? icon : null;
  useEffect(() => {
    if (missing !== null) warnUnregistered(missing);
  }, [missing]);
  return definition;
}
