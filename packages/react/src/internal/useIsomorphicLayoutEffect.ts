import { useEffect, useLayoutEffect } from 'react';

/**
 * `useLayoutEffect` in the browser, `useEffect` on the server.
 *
 * Layout effects measure or sync the DOM before paint; on the server there is no
 * DOM and React warns that `useLayoutEffect` does nothing. Neither hook runs
 * during server rendering, so the swap changes nothing but the warning.
 */
export const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
