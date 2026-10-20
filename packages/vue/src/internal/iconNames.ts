// Name → icon lookup for the internal icon renderer (IconBase). Names resolve
// through the icons the app registered (see @orvain/icons name-store); no icon
// set is imported here. A name that is not registered draws nothing, with a
// development warning, and draws as soon as it is registered.
import { shallowRef } from 'vue';
import { getIconsVersion, lookupIcon, subscribeIcons, type IconDefinition } from '@orvain/icons';

const version = shallowRef(getIconsVersion());
subscribeIcons(() => {
  version.value = getIconsVersion();
});

const warned = new Set<string>();

/** Warns once per name (development only) that `name` is not registered. */
export function warnUnregisteredIcon(name: string): void {
  if (!import.meta.env?.DEV || warned.has(name)) return;
  warned.add(name);
  console.warn(
    `[@orvain/vue] icon name "${name}" is not registered, so it draws nothing. The icons components ` +
      'draw themselves need no setup; names your app passes in do. Register them once at start-up: ' +
      "registerIcons(…) from '@orvain/icons', or import '@orvain/icons/all' for every icon. " +
      'Or pass the definition instead (:icon="…").',
  );
}

/**
 * Turns an icon prop value (name or definition) into a definition (reactive:
 * re-evaluates when icons are registered). Definitions are returned as is.
 */
export function iconDefinitionOf(icon: string | IconDefinition | null | undefined): IconDefinition | undefined {
  if (icon == null) return undefined;
  if (typeof icon !== 'string') return icon;
  void version.value;
  return lookupIcon(icon);
}

/** The name when `icon` is a name that is not registered (reactive), else `null`. */
export function unregisteredIconName(icon: string | IconDefinition | null | undefined): string | null {
  return typeof icon === 'string' && iconDefinitionOf(icon) === undefined ? icon : null;
}
