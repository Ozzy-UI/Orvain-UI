import { ref } from 'vue';

export interface MenuTriggerProps {
  setEl: (r: unknown) => void;
  attrs: { 'aria-haspopup': 'menu' | 'listbox' | 'dialog'; 'aria-expanded': boolean; onClick: () => void };
}

/** State of a trigger + card pair: the open flag, the anchor and the trigger element (a component ref or a node). */
export function useMenu(haspopup: MenuTriggerProps['attrs']['aria-haspopup']) {
  const open = ref(false);
  const anchor = ref<HTMLElement | null>(null);
  const btn = ref<HTMLElement | null>(null);
  const setEl = (r: unknown) => {
    const x = r as { el?: HTMLElement | null } | HTMLElement | null;
    btn.value = x && 'el' in (x as object) && !(x instanceof HTMLElement) ? ((x as { el?: HTMLElement | null }).el ?? null) : (x as HTMLElement | null);
  };
  const close = (restore: boolean) => {
    open.value = false;
    if (restore) btn.value?.focus({ preventScroll: true });
  };
  return {
    open,
    anchor,
    btn,
    close,
    setEl,
    slot: (): MenuTriggerProps => ({ setEl, attrs: { 'aria-haspopup': haspopup, 'aria-expanded': open.value, onClick: () => (open.value = !open.value) } }),
  };
}
