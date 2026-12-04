import { inject, type InjectionKey } from 'vue';
import type { FitState, NavbarContent, NavbarImages, OrvainTranslate } from '@orvain/utils';

export interface NavbarEnv {
  t: OrvainTranslate;
  /** Announces to the polite live region. */
  say: (message: string) => void;
  content: NavbarContent;
  /** The picture for an image key, if the consumer supplied one. */
  src: (key: string | undefined) => string | undefined;
  root: HTMLDivElement | null;
  /** The latest collapse state of the bar. */
  fit: FitState;
  setFit: (s: FitState) => void;
  images: NavbarImages;
}

export const navbarEnvKey: InjectionKey<NavbarEnv> = Symbol('orvain-navbar-env');

export function useNavbarEnv(): NavbarEnv {
  const env = inject(navbarEnvKey, null);
  if (!env) throw new Error('Navbar parts must be rendered inside a NavbarRoot');
  return env;
}
