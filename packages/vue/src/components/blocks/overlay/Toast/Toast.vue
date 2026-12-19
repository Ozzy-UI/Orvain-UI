<script lang="ts">
import { inject, type InjectionKey, type Ref } from 'vue';

export type ToastIntent = 'info' | 'success' | 'warning' | 'error';
export type ToastAppearance = 'default' | 'island';

export interface ToastInput {
  title: string;
  description?: string;
  intent?: ToastIntent;
  /** Duration in ms. Defaults to 5000 (or sticky — `null` — when `action` is set). */
  duration?: number | null;
  /** Optional action button label + handler. */
  action?: { label: string; onClick: () => void };
}

export interface ToastItem extends ToastInput {
  id: string;
}

export interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  toasts: Ref<ToastItem[]>;
}

/** Props of `ToastProvider` (named after its Toast file, as every component's props are). */
export interface ToastProps {
  /** Max simultaneous toasts visible. Older ones drop off. Defaults to 5. */
  max?: number;
  /** Corner anchor. Defaults to 'bottom-right'. */
  position?:
    | 'top-right'
    | 'top-left'
    | 'bottom-right'
    | 'bottom-left'
    | 'top-center'
    | 'bottom-center';
  /**
   * `default`: the toast card, a raised Alert (status square, title, at most one pill action, dismiss,
   * timer line). `island`: one ink
   * pill at a time (intent ring, words, at most one action, dismiss); a newer toast takes the pill
   * over and its words fade in, so `max` does not apply.
   */
  appearance?: ToastAppearance;
  /**
   * Shows the toasts inside the provider's own box instead of the page corner: the provider wraps its
   * children in a `position: relative` box and the viewport is placed absolutely within it at `position`.
   */
  contained?: boolean;
  /** With `contained`: a class for the wrapping box. A block that must keep its own layout gives it `display: contents`, so the viewport sits in the block's own positioned box. */
  containedClass?: string;
}

export const ToastContextKey: InjectionKey<ToastContextValue> = Symbol('OrvainToastContext');

export const useToast = (): ToastContextValue => {
  const ctx = inject(ToastContextKey);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider />');
  return ctx;
};

let toastSeq = 0;
</script>

<script setup lang="ts">
import { computed, h, nextTick, type FunctionalComponent, onBeforeUnmount, onMounted, provide, ref, useId } from 'vue';
import { clsx } from 'clsx';
import Alert from '../../../Alert/Alert.vue';
import CountdownRing from '../../alerts/ToastParts/CountdownRing.vue';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';
import { playExit } from '../../../../internal/exitAnimation';
import ToastFace from '../../alerts/ToastParts/ToastFace.vue';
import { measureList, slideList } from '../../../../internal/slideList';
import { enCommon, HoldClock, HOLD_FOCUS, HOLD_HOVER } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

const t = useMessages(enCommon);

const props = withDefaults(defineProps<ToastProps>(), {
  max: 5,
  position: 'bottom-right',
  appearance: 'default',
  contained: false,
  containedClass: undefined,
});
const island = computed(() => props.appearance === 'island');
/** contained: the children and the viewport share the provider's own box; otherwise no wrapper is drawn. */
const Box: FunctionalComponent<{ contained: boolean; boxClass?: string | undefined }> = (p, { slots }) =>
  p.contained ? h('div', { class: clsx(styles.contained, p.boxClass) }, slots.default?.()) : slots.default?.();
Box.props = ['contained', 'boxClass'];

defineSlots<{
  default?(): unknown;
}>();

const toasts = ref<ToastItem[]>([]);
// One hold clock per timed toast: it runs down unless the pointer or focus is on the toast.
const clocks = new Map<string, HoldClock>();
const viewportRef = ref<HTMLElement | null>(null);
const uid = useId().replace(/:/g, '');
const titleId = (id: string) => `ods-toast-${uid}-${id}`;
// Element that had focus when each toast was created (usually the trigger button).
const openers = new Map<string, HTMLElement | null>();

function dismiss(id: string) {
  // Only restore focus when the toast being closed actually held it — a toast
  // that times out must never steal focus from wherever the user is.
  const el = viewportRef.value?.querySelector(`[data-toast-id="${id}"]`);
  const hadFocus = !!el?.contains(document.activeElement);
  const opener = openers.get(id);
  openers.delete(id);
  toasts.value = toasts.value.filter((t) => t.id !== id);
  clocks.get(id)?.clear();
  clocks.delete(id);
  if (hadFocus) {
    nextTick(() => {
      const next = Array.from(
        viewportRef.value?.querySelectorAll<HTMLElement>('output:not([data-leaving]) button[data-toast-dismiss], output[data-appearance]:not([data-leaving]) button') ?? [],
      ).find((b) => b.closest('output')?.getAttribute('data-toast-id') !== id);
      (next ?? (opener?.isConnected ? opener : null))?.focus();
    });
  }
}

function startTimer(item: ToastItem) {
  if (item.duration == null) return;
  const clock = new HoldClock(() => dismiss(item.id));
  clocks.set(item.id, clock);
  clock.start(item.duration);
}

function toast(input: ToastInput): string {
  const id = `t-${++toastSeq}`;
  const defaultDuration = input.action ? null : 5000;
  const item: ToastItem = { id, intent: 'info', duration: defaultDuration, ...input };
  openers.set(id, document.activeElement as HTMLElement | null);
  const before = measureList(viewportRef.value, 'data-toast-id');
  // The island's pill stays put, so a pointer or focus on it carries over to the toast that takes it over.
  const held = new HoldClock();
  if (island.value) {
    // The island holds one toast: the newest takes the pill over, and the replaced one's clock stops with it.
    clocks.forEach((c) => { held.adopt(c); c.clear(); });
    clocks.clear();
    openers.forEach((_, key) => { if (key !== id) openers.delete(key); });
    toasts.value = [item];
  } else {
    toasts.value = [...toasts.value.slice(Math.max(0, toasts.value.length - props.max + 1)), item];
  }
  // The others make room for the new toast.
  nextTick(() => slideList(viewportRef.value, 'data-toast-id', before));
  startTimer(item);
  clocks.get(id)?.adopt(held);
  return id;
}

function handleAction(item: ToastItem) {
  item.action?.onClick();
  dismiss(item.id);
}

function handleMouseEnter(id: string) {
  clocks.get(id)?.hold(HOLD_HOVER);
}
function handleMouseLeave(id: string) {
  clocks.get(id)?.release(HOLD_HOVER);
}
// Hover pauses a toast's timer. A toast is a status, not a control, so the
// pointer is followed from the viewport: mouseenter / mouseleave don't bubble,
// but they do reach an ancestor's capture listener.
function onToastHover(event: MouseEvent) {
  const el = event.target as HTMLElement;
  const id = el.dataset?.toastId;
  if (!id || el.tagName !== 'OUTPUT') return;
  if (event.type === 'mouseenter') handleMouseEnter(id);
  else handleMouseLeave(id);
}
onMounted(() => {
  viewportRef.value?.addEventListener('mouseenter', onToastHover, true);
  viewportRef.value?.addEventListener('mouseleave', onToastHover, true);
});
function handleFocus(id: string) {
  clocks.get(id)?.hold(HOLD_FOCUS);
}
function handleBlur(id: string) {
  clocks.get(id)?.release(HOLD_FOCUS);
}

provide(ToastContextKey, { toast, dismiss, toasts });

// A dismissed (or dropped) toast leaves the list at once but stays rendered,
// hidden from assistive tech, while its [data-leaving] exit animation plays.
function onLeave(el: Element, done: () => void) {
  el.setAttribute('aria-hidden', 'true');
  playExit(el as HTMLElement, 'data-leaving', () => {
    // The others close up once it is gone (done() removes it at once).
    const before = measureList(viewportRef.value, 'data-toast-id');
    done();
    slideList(viewportRef.value, 'data-toast-id', before);
  });
}

onBeforeUnmount(() => {
  viewportRef.value?.removeEventListener('mouseenter', onToastHover, true);
  viewportRef.value?.removeEventListener('mouseleave', onToastHover, true);
  clocks.forEach((c) => c.clear());
  clocks.clear();
});
</script>

<template>
  <Box :contained="contained" :box-class="containedClass">
  <slot />
  <div ref="viewportRef" :class="clsx(styles.viewport, styles[`pos-${position}`], island && styles.islands)" role="region" :aria-label="t('common.notifications')">
    <TransitionGroup :css="false" @leave="onLeave">
      <!-- The island keeps one pill: a newer toast takes it over (its words change in place). -->
      <output
        v-for="item in toasts"
        :key="island ? 'island' : item.id"
        :data-toast-id="item.id"
        :data-appearance="island ? appearance : undefined"
        :data-timed="item.duration != null ? '' : undefined"
        :class="clsx(styles.toast, styles[`intent-${item.intent ?? 'info'}`], island ? styles.island : styles.card)"
        :style="item.duration != null ? { '--t-duration': `${item.duration}ms` } : undefined"
        :role="item.intent === 'error' ? 'alert' : undefined"
        :aria-labelledby="titleId(item.id)"
        @focusin="handleFocus(item.id)"
        @focusout="handleBlur(item.id)"
      >
        <ToastFace
          v-if="island"
          look="island"
          :title-id="titleId(item.id)"
          :text-key="item.id"
          :dismiss-label="t('common.dismiss')"
          :dismiss-attrs="{ 'data-toast-dismiss': '' }"
          @action="handleAction(item)"
          @dismiss="dismiss(item.id)"
          @escape="dismiss(item.id)"
        >
          <!-- Keyed by toast: a new toast's ring starts full. -->
          <template #mark><CountdownRing :key="item.id" :status="item.intent ?? 'info'" /></template>
          <template #title>{{ item.title }}</template>
          <template v-if="item.description != null" #description>{{ item.description }}</template>
          <template v-if="item.action" #action>{{ item.action.label }}</template>
        </ToastFace>
        <Alert
          v-else
          look="card"
          :intent="item.intent ?? 'info'"
          :dismiss-aria-label="t('common.dismiss')"
          :dismiss-attrs="{ 'data-toast-dismiss': '' }"
          :actions-placement="item.action ? 'inline' : undefined"
          @dismiss="dismiss(item.id)"
          @keydown.escape.prevent="dismiss(item.id)"
        >
          <template #title><span :id="titleId(item.id)">{{ item.title }}</span></template>
          <template v-if="item.description != null" #default>{{ item.description }}</template>
          <template v-if="item.action" #actions>
            <FlatButton variant="soft" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="handleAction(item)">{{ item.action.label }}</FlatButton>
          </template>
          <template v-if="item.duration != null" #after><div :class="styles.faceBar" aria-hidden="true"><ProgressBar size="2" :value="0" :duration="item.duration" aria-hidden="true" /></div></template>
        </Alert>
      </output>
    </TransitionGroup>
  </div>
  </Box>
</template>
