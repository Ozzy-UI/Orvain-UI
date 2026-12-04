import { useState } from 'react';

/**
 * The fold of an agent block's ink header: `folded` when it is controlled,
 * its own state otherwise. Every change goes to `onFoldedChange`. Internal.
 */
export function useAgentFold(folded: boolean | undefined, onFoldedChange?: (folded: boolean) => void) {
  const [own, setOwn] = useState(false);
  const value = folded ?? own;
  const setFolded = (v: boolean) => {
    if (folded === undefined) setOwn(v);
    onFoldedChange?.(v);
  };
  return [value, setFolded] as const;
}
