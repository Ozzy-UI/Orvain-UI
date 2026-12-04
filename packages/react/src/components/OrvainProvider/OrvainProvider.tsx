import { createContext, type ReactNode } from 'react';
import type { OrvainMessages } from '@orvain/utils';

export interface OrvainProviderProps {
  /**
   * The words the components use for their own interface: close buttons, page
   * controls, screen-reader names, empty and loading states. Pass a full set
   * (`orvainMessagesFr`, `orvainMessagesAr`) or only the keys you change; any
   * key left out stays English. A prop set on a component still wins.
   */
  messages?: Partial<OrvainMessages>;
  children?: ReactNode;
}

export const MessagesContext = createContext<Partial<OrvainMessages> | undefined>(undefined);

/**
 * Sets the interface language for every Orvain component inside it. Text
 * direction is not changed: set `dir="rtl"` on the page (or a wrapper) for Arabic.
 */
export function OrvainProvider({ messages, children }: OrvainProviderProps) {
  return <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>;
}
