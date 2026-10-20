<script lang="ts">
import { inject, type InjectionKey, type Ref } from 'vue';

export type ToastIntent = 'info' | 'success' | 'warning' | 'error';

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
}

export const ToastContextKey: InjectionKey<ToastContextValue> = Symbol('OrvainToastContext');

export const useToast = (): ToastContextValue => {
  const ctx = inject(ToastContextKey);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider />');
  return ctx;
};

let toastSeq = 0;

interface TimerState {
  timerId: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number;
  hovered: boolean;
  focused: boolean;
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, provide, ref, useId } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { iconInbox } from '@orvain/icons';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';
import { playExit } from '../../../../internal/exitAnimation';
import LinkButton from '../../../LinkButton/LinkButton.vue';
import CloseButton from '../../../../internal/CloseButton.vue';
import { measureList, slideList } from '../../../../internal/slideList';

/* The text action takes the intent's Link Button colour. */
const ACTION_INTENT = { info: 'brand', success: 'success', warning: 'warning', error: 'error' } as const;

const props = withDefaults(defineProps<ToastProps>(), {
  max: 5,
  position: 'bottom-right',
});

defineSlots<{
  default?(): unknown;
}>();

const toasts = ref<ToastItem[]>([]);
const timerStates = new Map<string, TimerState>();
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
  const state = timerStates.get(id);
  if (state?.timerId) clearTimeout(state.timerId);
  timerStates.delete(id);
  if (hadFocus) {
    nextTick(() => {
      const next = Array.from(
        viewportRef.value?.querySelectorAll<HTMLElement>('output:not([data-leaving]) button[aria-label="Dismiss"]') ?? [],
      ).find((b) => b.closest('output')?.getAttribute('data-toast-id') !== id);
      (next ?? (opener?.isConnected ? opener : null))?.focus();
    });
  }
}

function startTimer(item: ToastItem) {
  if (item.duration == null) return;
  timerStates.set(item.id, {
    timerId: setTimeout(() => dismiss(item.id), item.duration!),
    remaining: item.duration!,
    startedAt: Date.now(),
    hovered: false,
    focused: false,
  });
}

function toast(input: ToastInput): string {
  const id = `t-${++toastSeq}`;
  const defaultDuration = input.action ? null : 5000;
  const item: ToastItem = { id, intent: 'info', duration: defaultDuration, ...input };
  openers.set(id, document.activeElement as HTMLElement | null);
  const before = measureList(viewportRef.value, 'data-toast-id');
  toasts.value = [...toasts.value.slice(Math.max(0, toasts.value.length - props.max + 1)), item];
  // The others make room for the new toast.
  nextTick(() => slideList(viewportRef.value, 'data-toast-id', before));
  startTimer(item);
  return id;
}

function handleAction(item: ToastItem) {
  item.action?.onClick();
  dismiss(item.id);
}

function pauseTimer(id: string) {
  const state = timerStates.get(id);
  if (!state?.timerId) return;
  clearTimeout(state.timerId);
  state.timerId = null;
  state.remaining -= Date.now() - state.startedAt;
}

function resumeTimer(id: string) {
  const state = timerStates.get(id);
  if (!state || state.hovered || state.focused || state.timerId) return;
  if (state.remaining <= 0) { dismiss(id); return; }
  state.startedAt = Date.now();
  state.timerId = setTimeout(() => dismiss(id), state.remaining);
}

function handleMouseEnter(id: string) {
  const state = timerStates.get(id);
  if (!state) return;
  state.hovered = true;
  pauseTimer(id);
}
function handleMouseLeave(id: string) {
  const state = timerStates.get(id);
  if (!state) return;
  state.hovered = false;
  resumeTimer(id);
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
  const state = timerStates.get(id);
  if (!state) return;
  state.focused = true;
  pauseTimer(id);
}
function handleBlur(id: string) {
  const state = timerStates.get(id);
  if (!state) return;
  state.focused = false;
  resumeTimer(id);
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
  timerStates.forEach((s) => { if (s.timerId) clearTimeout(s.timerId); });
  timerStates.clear();
});
</script>

<template>
  <slot />
  <div ref="viewportRef" :class="clsx(styles.viewport, styles[`pos-${position}`])" role="region" aria-label="Notifications">
    <TransitionGroup :css="false" @leave="onLeave">
      <output
        v-for="t in toasts"
        :key="t.id"
        :data-toast-id="t.id"
        :class="clsx(styles.toast, styles[`intent-${t.intent ?? 'info'}`])"
        :role="t.intent === 'error' ? 'alert' : undefined"
        :aria-labelledby="titleId(t.id)"
        @focusin="handleFocus(t.id)"
        @focusout="handleBlur(t.id)"
      >
        <span :class="styles.icon">
          <!-- Figma 4878:20555 draws no per-intent glyphs: Icons/inbox in the intent colour. -->
          <IconBase :icon="iconInbox" :size="24" />
        </span>
        <div :class="styles.body">
          <div :id="titleId(t.id)" :class="styles.title">{{ t.title }}</div>
          <div v-if="t.description != null" :class="styles.desc">{{ t.description }}</div>
          <LinkButton
            v-if="t.action"
            :class="styles.action"
            :intent="ACTION_INTENT[t.intent ?? 'info']"
            default-underline
            :left-icon="false"
            :right-icon="false"
            :label="t.action.label"
            @click="handleAction(t)"
            @keydown.escape.prevent="dismiss(t.id)"
          />
        </div>
        <!-- Escape on a toast's button (its only focusable parts) closes that toast. -->
        <CloseButton label="Dismiss" pill @click="dismiss(t.id)" @keydown.escape.prevent="dismiss(t.id)" />
      </output>
    </TransitionGroup>
  </div>
</template>
