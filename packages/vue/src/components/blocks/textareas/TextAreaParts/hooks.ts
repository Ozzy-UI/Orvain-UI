import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from 'vue';
import { TaAttachments, taReducedMotion, type TaFileSource, type TaStore, motionMs } from '@orvain/utils';

/** Follows a controller's snapshot. */
export function useStore<S extends object>(store: TaStore<S>): Readonly<Ref<S>> {
  const state = shallowRef(store.getSnapshot()) as Ref<S>;
  let off: (() => void) | undefined;
  onMounted(() => {
    state.value = store.getSnapshot();
    off = store.subscribe(() => {
      state.value = store.getSnapshot();
    });
  });
  onBeforeUnmount(() => off?.());
  return state;
}

/** Keeps a panel mounted for its exit animation. */
export function usePresence(open: () => boolean, ms?: number) {
  const mounted = ref(open());
  const leaving = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(
    open,
    (o) => {
      if (timer) clearTimeout(timer);
      if (o) {
        mounted.value = true;
        leaving.value = false;
        return;
      }
      if (!mounted.value) return;
      if (taReducedMotion()) {
        mounted.value = false;
        return;
      }
      leaving.value = true;
      timer = setTimeout(() => {
        mounted.value = false;
        leaving.value = false;
      }, ms ?? motionMs(undefined, 'exit'));
    },
    { flush: 'sync' },
  );
  onBeforeUnmount(() => timer && clearTimeout(timer));
  return { mounted, leaving };
}

/** True while the element is narrower than `max` px (the cards dock to the block's width). */
export function useNarrow(el: Ref<HTMLElement | null>, max = 560): Ref<boolean> {
  const narrow = ref(false);
  let ro: ResizeObserver | undefined;
  onMounted(() => {
    const node = el.value;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const apply = () => (narrow.value = node.clientWidth <= max);
    apply();
    ro = new ResizeObserver(apply);
    ro.observe(node);
  });
  onBeforeUnmount(() => ro?.disconnect());
  return narrow;
}

/** Calls `onDismiss` when a pointer or focus lands outside every element while `open`. */
export function useDismiss(open: () => boolean, els: () => (HTMLElement | null | undefined)[], onDismiss: () => void) {
  const out = (e: Event) => {
    const t = e.target as Node | null;
    if (t && els().some((el) => el?.contains(t))) return;
    onDismiss();
  };
  watch(
    open,
    (o) => {
      if (o) {
        document.addEventListener('pointerdown', out);
        document.addEventListener('focusin', out);
      } else {
        document.removeEventListener('pointerdown', out);
        document.removeEventListener('focusin', out);
      }
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', out);
    document.removeEventListener('focusin', out);
  });
}

function offsetWithin(el: HTMLElement, host: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== host) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export interface GlideBox {
  x: number;
  y: number;
  w: number;
  h: number;
  on: boolean;
  still: boolean;
}

/** One highlight that slides to the active row of `host` (found by `data-k`); re-placed when rows resize. */
export function useGlide(host: Ref<HTMLElement | null>, activeId: () => string | null | undefined, deps: () => unknown[] = () => []) {
  const box = ref<GlideBox>({ x: 0, y: 0, w: 0, h: 0, on: false, still: true });
  let was = false;
  let ro: ResizeObserver | undefined;
  const place = (still: boolean) => {
    const h = host.value;
    const id = activeId();
    const el = id && h ? h.querySelector<HTMLElement>(`[data-k="${id}"]`) : null;
    if (!h || !el) {
      was = false;
      box.value = { ...box.value, on: false };
      return;
    }
    const at = offsetWithin(el, h);
    const jump = still || !was || taReducedMotion();
    was = true;
    box.value = { x: at.x, y: at.y, w: el.offsetWidth, h: el.offsetHeight, on: true, still: jump };
  };
  watch([activeId, deps], () => place(false), { flush: 'post' });
  onMounted(() => {
    place(true);
    if (host.value && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => place(true));
      ro.observe(host.value);
    }
  });
  onBeforeUnmount(() => ro?.disconnect());
  return box;
}

/** Scrolls `el` into view inside `host` when it sits outside the visible rows. */
export function keepInView(host: HTMLElement | null, el: HTMLElement | null) {
  if (!host || !el || host.scrollHeight <= host.clientHeight) return;
  const { y } = offsetWithin(el, host);
  if (y < host.scrollTop + 6) host.scrollTop = y - 6;
  else if (y + el.offsetHeight > host.scrollTop + host.clientHeight - 6) host.scrollTop = y + el.offsetHeight - host.clientHeight + 6;
}

/** A polite live region: `say` announces a message to assistive tech. */
export function useLive() {
  const text = ref('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const say = (m: string) => {
    text.value = '';
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => (text.value = m), 30);
  };
  onBeforeUnmount(() => timer && clearTimeout(timer));
  return { say, text };
}

/** The "Sent · notified Pam" chip under a block, with Undo; it leaves after a few seconds. */
export function useRan(ms = 4200) {
  const ran = ref<{ id: number; text: string; undo?: (() => void) | undefined } | null>(null);
  let n = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hide = () => (ran.value = null);
  const show = (text: string, undo?: () => void) => {
    if (timer) clearTimeout(timer);
    n += 1;
    ran.value = { id: n, text, undo };
    timer = setTimeout(hide, ms);
  };
  onBeforeUnmount(() => timer && clearTimeout(timer));
  return { ran, show, hide };
}

/** The attachments of a composer: one controller per block, followed as a snapshot. */
export function useAttachments(initial: readonly TaFileSource[] = []) {
  const store = new TaAttachments(initial);
  const state = useStore(store);
  onBeforeUnmount(() => store.dispose());
  return { store, items: computed(() => state.value.items), busy: computed(() => state.value.items.some((x) => !x.done)) };
}

/** Files dropped on a box are attached; `dropping` styles the dashed outline. */
export function useDrop(store: TaAttachments) {
  const dropping = ref(false);
  return {
    dropping,
    handlers: {
      dragover: (e: DragEvent) => {
        if ([...(e.dataTransfer?.types ?? [])].includes('Files')) {
          e.preventDefault();
          dropping.value = true;
        }
      },
      dragleave: (e: DragEvent) => {
        if (!(e.currentTarget as Node).contains(e.relatedTarget as Node | null)) dropping.value = false;
      },
      drop: (e: DragEvent) => {
        e.preventDefault();
        dropping.value = false;
        [...(e.dataTransfer?.files ?? [])].forEach((f) => void store.addReal(f));
      },
    },
  };
}

/** Places a sliding marker (underline, segmented thumb) under the selected tab; it jumps, not slides, on resize. */
export function useSlider(host: Ref<HTMLElement | null>, selector: string, dep: () => unknown, mode: 'underline' | 'thumb') {
  const box = ref({ x: 0, y: 0, w: 0, still: true });
  let ro: ResizeObserver | undefined;
  const place = (still: boolean) => {
    const a = host.value?.querySelector<HTMLElement>(selector);
    if (!a) return;
    box.value = { x: a.offsetLeft, y: mode === 'underline' ? a.offsetTop + a.offsetHeight + 5 : a.offsetTop - 3, w: a.offsetWidth, still };
  };
  watch(dep, () => place(false), { flush: 'post' });
  onMounted(() => {
    place(true);
    if (host.value && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => place(true));
      ro.observe(host.value);
    }
  });
  onBeforeUnmount(() => ro?.disconnect());
  return box;
}
