import type { KeyboardEvent } from 'react';

/** True on Apple platforms: the send key is then Cmd + Enter, otherwise Ctrl + Enter. */
export const isMac = (): boolean => typeof navigator !== 'undefined' && /Mac|iP(hone|ad)/.test(navigator.platform);

/** The cap shown on a send button: `["⌘", "↵"]` or `["Ctrl", "↵"]`. */
export const sendKeyCaps = (): string[] => [isMac() ? '⌘' : 'Ctrl', '↵'];

/** An Enter that sends: Ctrl or Cmd + Enter, or a plain Enter in a one-line field. */
export const isSendKey = (e: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'> & { nativeEvent?: { isComposing?: boolean } }): boolean =>
  e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.nativeEvent?.isComposing;
