import styles from '@orvain/styles/components/blocks/auth/SignInBlocks/SignInBlocks.module.css';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { enDataSignIn } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

export { styles };

export interface ShellContext {
  /** The positioned block root the popover cards open in. */
  root: HTMLElement | null;
  say: (m: string) => void;
  alarm: (m: string) => void;
}

export const Ctx = createContext<ShellContext>({ root: null, say: () => undefined, alarm: () => undefined });

export const useShell = () => useContext(Ctx);

/** True while the window is a phone: the popover cards turn into a bottom sheet. */
export function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return undefined;
    const q = matchMedia('(max-width: 560px)');
    const on = () => setPhone(q.matches);
    on();
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return phone;
}

/** True once the component has unmounted: async steps check it before they touch state. */
export function useAlive() {
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return alive;
}

export const useT = () => useMessages(enDataSignIn);
