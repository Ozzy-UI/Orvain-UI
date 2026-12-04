import { inject, onBeforeUnmount, onMounted, provide, ref, shallowRef, type InjectionKey, type Ref, type ShallowRef } from 'vue';
import { enDataSignIn } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/auth/SignInBlocks/SignInBlocks.module.css';
import { useMessages } from '../../../../internal/useMessages';

export { styles };

export interface ShellContext {
  /** The positioned block root the popover cards open in. */
  root: ShallowRef<HTMLElement | null>;
  say: (m: string) => void;
  alarm: (m: string) => void;
}
export const shellKey: InjectionKey<ShellContext> = Symbol('sign-in-shell');

export function useShell(): ShellContext {
  return inject(shellKey, { root: shallowRef(null), say: () => undefined, alarm: () => undefined });
}
export const provideShell = (ctx: ShellContext) => provide(shellKey, ctx);

/** True while the window is a phone: the popover cards turn into a bottom sheet. */
export function usePhone(): Ref<boolean> {
  const phone = ref(false);
  let q: MediaQueryList | null = null;
  const on = () => {
    phone.value = Boolean(q?.matches);
  };
  onMounted(() => {
    if (typeof matchMedia !== 'function') return;
    q = matchMedia('(max-width: 560px)');
    on();
    q.addEventListener('change', on);
  });
  onBeforeUnmount(() => q?.removeEventListener('change', on));
  return phone;
}

/** `alive.value` is false once the component has unmounted: async steps check it before they touch state. */
export function useAlive() {
  const alive = { value: true };
  onBeforeUnmount(() => {
    alive.value = false;
  });
  return alive;
}

export const useT = () => useMessages(enDataSignIn);
