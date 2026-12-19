import { useEffect, useRef, useState, type RefObject } from 'react';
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
export function useGlide(host: RefObject<HTMLElement | null>, g: RefObject<HTMLElement | null>, home?: string): RefObject<Glide | null> {
  const glide = useRef<Glide | null>(null);
  useEffect(() => {
    if (!host.current || !g.current) return;
    glide.current = attachGlide(host.current, g.current, '[data-gi]', { onClass: styles.on!, home });
    return () => {
      glide.current?.destroy();
      glide.current = null;
    };
  }, [host, g, home]);
  return glide;
}

export interface OpenMenu {
  key: string;
  trigger: HTMLElement;
  dir: number;
}

/** The disclosure navigation of a bar: which menu is open, driven by hover intent, click and the APG keys. */
export function useDisclosureNav(o: {
  root: RefObject<HTMLElement | null>;
  nav: RefObject<HTMLElement | null>;
  bar: RefObject<HTMLElement | null>;
  panel: RefObject<HTMLElement | null>;
  onLink?: (link: HTMLElement) => void;
}) {
  const [open, setOpen] = useState<OpenMenu | null>(null);
  const ctl = useRef<Disclosure | null>(null);
  const onLink = useRef(o.onLink);
  onLink.current = o.onLink;
  useEffect(() => {
    const nav = o.nav.current;
    const root = o.root.current;
    if (!nav || !root) return;
    const d = attachDisclosure({
      nav,
      root,
      panel: () => o.panel.current,
      region: () => [o.bar.current, o.panel.current],
      onChange: (key, trigger, dir) => setOpen(key && trigger ? { key, trigger, dir } : null),
      onLink: (l) => onLink.current?.(l),
    });
    ctl.current = d;
    return () => {
      d.destroy();
      ctl.current = null;
    };
  }, [o.root, o.nav, o.bar, o.panel]);
  return { open, ctl };
}

/** Which collapse level fits the bar (the CSS reads `data-fit`), and whether menus should open as sheets. */
export function useFit(root: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>, levels: string[], onChange?: (s: FitState) => void) {
  const [state, setState] = useState<FitState>({ level: '', width: 0, phone: false, sheet: false });
  const cb = useRef(onChange);
  cb.current = onChange;
  const run = useRef<() => void>(() => {});
  const levelsRef = useRef(levels);
  levelsRef.current = levels;
  useEffect(() => {
    if (!root.current || !bar.current) return;
    const fit = attachFit(root.current, bar.current, levelsRef.current, (s) => {
      setState(s);
      cb.current?.(s);
    });
    run.current = fit.run;
    return () => fit.destroy();
  }, [root, bar]);
  return { fit: state, refit: () => run.current() };
}

export function usePrefersReducedMotion(): boolean {
  const [rm, setRm] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setRm(mq.matches);
    const on = () => setRm(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return rm;
}

/** Keeps a surface mounted for `ms` after `open` turns false, so its exit can play. */
export function useLeave(open: boolean, ms: number = NAV_MS.popover): { mounted: boolean; leaving: boolean } {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return;
    const id = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(id);
  }, [open, mounted, ms]);
  return { mounted: mounted || open, leaving: mounted && !open };
}

/** The notification list of a bar: unread count, mark one or all read, take a new one. */
export function useNotifications(initial: NavbarNotification[]) {
  const [list, setList] = useState(initial);
  const unread = list.filter((n) => n.unread).length;
  return {
    list,
    unread,
    read: (id: string) => setList((l) => l.map((n) => (n.id === id ? { ...n, unread: false } : n))),
    readAll: () => setList((l) => l.map((n) => ({ ...n, unread: false }))),
    add: (n: NavbarNotification) => setList((l) => [n, ...l]),
  };
}
