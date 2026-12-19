import { onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref, type ShallowRef } from 'vue';

/** A template ref or computed holding an element. */
export type ElRef = { readonly value: HTMLElement | null };
import { attachDisclosure, attachFit, attachGlide, motionMs, type Disclosure, type FitState, type Glide, type NavbarNotification } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/**
 * How long each navbar animation runs, in ms. The JS timers that keep a surface mounted (or wait
 * for a pass to finish) read these, so one number per animation mirrors its CSS duration.
 */
const rootEl = (): Element | null => (typeof document === 'undefined' ? null : document.documentElement);

export const NAV_MS = {
  /** An account / notifications popover leaving (the menu recipe's exit). */
  get popover() { return motionMs(rootEl(), 'fast'); },
  /** The phone nav sheet leaving (the sheet recipe's exit). */
  get sheet() { return motionMs(rootEl(), 'slow'); },
  /** A search results list leaving. */
  get combo() { return motionMs(rootEl(), 'fast'); },
  /** The mega panel fading out before its panes are dropped. */
  get panelOut() { return motionMs(rootEl(), 'fast'); },
  /** A mega pane sliding out as the next one slides in. */
  get panePass() { return motionMs(rootEl(), 'slow'); },
  /** A preview miniature cross-fading over the last one. */
  get preview() { return motionMs(rootEl(), 'slow'); },
  /** Sign up: the field takes focus once it has grown. */
  get signupFocus() { return motionMs(rootEl(), 'instant'); },
  /** Sign up: the account is "created" (a pretend wait, not a motion). */
  signupBusy: 900,
  /** Sign up: the field folds back before the new account shows. */
  get signupDone() { return motionMs(rootEl(), 'slow'); },
  /** Compact search: the field takes focus once it has grown. */
  get searchFocus() { return motionMs(rootEl(), 'base'); },
  /** App bar: the sliding search field takes focus once it has grown. */
  get sgrFocus() { return motionMs(rootEl(), 'fast'); },
  /** App bar: the command field takes focus once it has moved. */
  get cmdFocus() { return motionMs(rootEl(), 'base'); },
  /** App bar: how long the "g then letter" jump chord stays armed. */
  chord: 1200,
  /** App bar: how long a new-order toast stays before it leaves. */
  toast: 2300,
  /** Customers panel: how long a quote stays. */
  quote: 5000,
  /** Customers panel: a quote fading before the next one shows. */
  get quoteFade() { return motionMs(rootEl(), 'fast'); },
  /** Icon miniature: an icon swapping out. */
  get iconSwap() { return motionMs(rootEl(), 'base'); },
  /** Icon miniature: the pause between swaps. */
  iconTick: 1100,
};

/** A highlight `g` that slides over the `[data-gi]` items of `host` (pointer and keyboard focus). */
export function useGlide(host: ElRef, g: ElRef, home?: string): ShallowRef<Glide | null> {
  const glide = shallowRef<Glide | null>(null);
  onMounted(() => {
    if (!host.value || !g.value) return;
    glide.value = attachGlide(host.value, g.value, '[data-gi]', { onClass: styles.on!, home });
  });
  onBeforeUnmount(() => {
    glide.value?.destroy();
    glide.value = null;
  });
  return glide;
}

export interface OpenMenu {
  key: string;
  trigger: HTMLElement;
  dir: number;
}

/** The disclosure navigation of a bar: which menu is open, driven by hover intent, click and the APG keys. */
export function useDisclosureNav(o: {
  root: ElRef;
  nav: ElRef;
  bar: ElRef;
  panel: ElRef;
  onLink?: (link: HTMLElement) => void;
}) {
  const open = shallowRef<OpenMenu | null>(null);
  const ctl = shallowRef<Disclosure | null>(null);
  onMounted(() => {
    const nav = o.nav.value;
    const root = o.root.value;
    if (!nav || !root) return;
    ctl.value = attachDisclosure({
      nav,
      root,
      panel: () => o.panel.value,
      region: () => [o.bar.value, o.panel.value],
      onChange: (key, trigger, dir) => {
        open.value = key && trigger ? { key, trigger, dir } : null;
      },
      onLink: (l) => o.onLink?.(l),
    });
  });
  onBeforeUnmount(() => {
    ctl.value?.destroy();
    ctl.value = null;
  });
  return { open, ctl };
}

/** Which collapse level fits the bar (the CSS reads `data-fit`), and whether menus should open as sheets. */
export function useFit(root: ElRef, bar: ElRef, levels: string[], onChange?: (s: FitState) => void) {
  let run: () => void = () => {};
  let destroy: () => void = () => {};
  onMounted(() => {
    if (!root.value || !bar.value) return;
    const fit = attachFit(root.value, bar.value, levels, (s) => onChange?.(s));
    run = fit.run;
    destroy = fit.destroy;
  });
  onBeforeUnmount(() => destroy());
  return { refit: () => run() };
}

export function usePrefersReducedMotion(): Ref<boolean> {
  const rm = ref(false);
  let mq: MediaQueryList | null = null;
  const on = () => {
    rm.value = !!mq?.matches;
  };
  onMounted(() => {
    mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    on();
    mq.addEventListener('change', on);
  });
  onBeforeUnmount(() => mq?.removeEventListener('change', on));
  return rm;
}

/** Keeps a surface mounted for `ms` after `open` turns false, so its exit can play. */
export function useLeave(open: () => boolean, ms: number = NAV_MS.popover): { mounted: Ref<boolean>; leaving: Ref<boolean> } {
  const mounted = ref(open());
  const leaving = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(
    open,
    (o) => {
      clearTimeout(timer);
      if (o) {
        mounted.value = true;
        leaving.value = false;
      } else if (mounted.value) {
        leaving.value = true;
        timer = setTimeout(() => {
          mounted.value = false;
          leaving.value = false;
        }, ms);
      }
    },
    { flush: 'sync' },
  );
  onBeforeUnmount(() => clearTimeout(timer));
  return { mounted, leaving };
}

/** The notification list of a bar: unread count, mark one or all read, take a new one. */
export function useNotifications(initial: NavbarNotification[]) {
  const list = ref<NavbarNotification[]>(initial);
  return {
    list,
    unread: () => list.value.filter((n) => n.unread).length,
    read: (id: string) => {
      list.value = list.value.map((n) => (n.id === id ? { ...n, unread: false } : n));
    },
    readAll: () => {
      list.value = list.value.map((n) => ({ ...n, unread: false }));
    },
    add: (n: NavbarNotification) => {
      list.value = [n, ...list.value];
    },
  };
}
