import { inject, nextTick, onBeforeUnmount, onMounted, provide, ref, type InjectionKey, type Ref } from 'vue';
import { boxIn, placeTip } from '@orvain/utils';

export interface ColorRootApi {
  /** Announces a message in the polite live region. */
  say: (message: string) => void;
  /** Shows a delayed dark tip above `anchor` (kept inside the block, never over a field's text); with `hold`, hides it after that many ms. */
  showTip: (anchor: HTMLElement, delay: number, text: string, hold?: number) => void;
  hideTip: () => void;
  /** The element popovers are placed in (never an overflow-hidden parent). */
  host: () => HTMLElement | null;
}
export const colorRootKey: InjectionKey<ColorRootApi> = Symbol('orvain-color-root');
/** The drawn state; `<ColorRoot>` injects it, so it is not a prop. */
export const colorRootStateKey: InjectionKey<ColorRootState> = Symbol('orvain-color-root-state');

/** What `<ColorRoot>` draws: the host element, the live region and the tip layer. */
export interface ColorRootState {
  api: ColorRootApi;
  hostRef: Ref<HTMLDivElement | null>;
  tipRef: Ref<HTMLDivElement | null>;
  live: Ref<string>;
  tip: Ref<{ text: string; anchor: HTMLElement } | null>;
  pos: Ref<{ left: number; top: number; on: boolean } | null>;
}

/**
 * Called once in the setup of every colour block: provides the root api to the
 * parts below it and returns the state `<ColorRoot>` draws. The
 * block itself uses `root.api` (a component cannot inject what it provides).
 */
export function provideColorRoot(): ColorRootState {
  const hostRef = ref<HTMLDivElement | null>(null);
  const tipRef = ref<HTMLDivElement | null>(null);
  const live = ref('');
  const tip = ref<{ text: string; anchor: HTMLElement } | null>(null);
  const pos = ref<{ left: number; top: number; on: boolean } | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hideTip = () => {
    clearTimeout(timer);
    tip.value = null;
    pos.value = null;
  };
  const api: ColorRootApi = {
    say: (m) => {
      live.value = '';
      setTimeout(() => (live.value = m), 30);
    },
    showTip: (anchor, delay, text, hold) => {
      hideTip();
      timer = setTimeout(async () => {
        if (!anchor.isConnected) return;
        tip.value = { text, anchor };
        if (hold !== undefined) timer = setTimeout(hideTip, hold);
        await nextTick();
        const host = hostRef.value;
        const el = tipRef.value;
        if (!host || !el) return;
        const p = placeTip({ host: { w: host.clientWidth, h: host.clientHeight }, anchor: boxIn(host, anchor), tip: { w: el.offsetWidth, h: el.offsetHeight } });
        pos.value = { ...p, on: false };
        requestAnimationFrame(() => requestAnimationFrame(() => pos.value && (pos.value = { ...pos.value, on: true })));
      }, delay);
    },
    hideTip,
    host: () => hostRef.value,
  };
  const state: ColorRootState = { api, hostRef, tipRef, live, tip, pos };
  provide(colorRootKey, api);
  provide(colorRootStateKey, state);
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hideTip();
  onMounted(() => document.addEventListener('keydown', onKey, true));
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey, true);
    clearTimeout(timer);
  });
  return state;
}

export function useColorRoot(): ColorRootApi {
  const c = inject(colorRootKey, null);
  if (!c) throw new Error('ColorKit parts must sit inside <ColorRoot>');
  return c;
}

/** Tip handlers for one element (`v-bind="tip(text)"`): hover shows after 450 ms, keyboard focus after 250 ms. */
export function useTip(api: ColorRootApi = useColorRoot()) {
  const { showTip, hideTip } = api;
  return (text: string | undefined): Record<string, unknown> =>
    text
      ? {
          onPointerenter: (e: PointerEvent) => showTip(e.currentTarget as HTMLElement, 450, text),
          onPointerleave: hideTip,
          onFocus: (e: FocusEvent) => {
            if ((e.currentTarget as HTMLElement).matches(':focus-visible')) showTip(e.currentTarget as HTMLElement, 250, text);
          },
          onBlur: hideTip,
        }
      : {};
}

/** The same tip for a part whose focusable control sits inside its root (a ColorSwatch radio):
 *  focus is heard as it bubbles, and the tip points at the root. */
export function useTipWithin(api: ColorRootApi = useColorRoot()) {
  const { showTip, hideTip } = api;
  return (text: string | undefined): Record<string, unknown> =>
    text
      ? {
          onPointerenter: (e: PointerEvent) => showTip(e.currentTarget as HTMLElement, 450, text),
          onPointerleave: hideTip,
          onFocusin: (e: FocusEvent) => {
            if ((e.target as HTMLElement).matches(':focus-visible')) showTip(e.currentTarget as HTMLElement, 250, text);
          },
          onFocusout: hideTip,
        }
      : {};
}
