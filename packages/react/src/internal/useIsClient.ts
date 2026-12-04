import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

/**
 * False on the server and during hydration's first pass, true from then on.
 * Gate anything the server can't render, such as a portal into
 * `document.body`, so the hydrated markup matches the server's and the extra
 * content appears right after. Client-only renders get `true` on the first pass.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribe, onClient, onServer);
}
