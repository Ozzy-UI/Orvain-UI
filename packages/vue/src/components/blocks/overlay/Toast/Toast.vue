<script lang="ts">
import { inject, type InjectionKey, type Ref } from 'vue';

export type ToastIntent = 'info' | 'success' | 'warning' | 'error';
export type ToastAppearance = 'default' | 'tint' | 'island';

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
   * `default`: the toast card. `tint`: every toast is a Premium Banner (Tint / Lighter,
   * pill, label) in the toast's intent, with at most one action and a dismiss. `island`: one ink
   * pill at a time (intent ring, words, at most one action, dismiss); a newer toast takes the pill
   * over and its words blur in, so `max` does not apply.
   */
  appearance?: ToastAppearance;
  /**
   * Shows the toasts inside the provider's own box instead of the page corner: the provider wraps its
   * children in a `position: relative` box and the viewport is placed absolutely within it at `position`.
   */
  contained?: boolean;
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
import { computed, h, nextTick, type FunctionalComponent, onBeforeUnmount, onMounted, provide, ref, useId } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { ALERT_CARD_GLYPHS } from '../../../Alert/glyphs';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';
import { playExit } from '../../../../internal/exitAnimation';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import PremiumBanner from '../PremiumBanner/PremiumBanner.vue';
import CloseButton from '../../../../internal/CloseButton.vue';
import { measureList, slideList } from '../../../../internal/slideList';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/* The status square of the card carries the intent's glyph (the same ones the Alert card draws). */
const GLYPH = {
  info: ALERT_CARD_GLYPHS['info-circle'],
  success: ALERT_CARD_GLYPHS['check-circle-01'],
  warning: ALERT_CARD_GLYPHS.warning,
  error: ALERT_CARD_GLYPHS['warning-octagon'],
} as const;

const t = useMessages(enCommon);

const props = withDefaults(defineProps<ToastProps>(), {
  max: 5,
  position: 'bottom-right',
  appearance: 'default',
  contained: false,
});
const island = computed(() => props.appearance === 'island');
/** contained: the children and the viewport share the provider's own box; otherwise no wrapper is drawn. */
const Box: FunctionalComponent<{ contained: boolean }> = (p, { slots }) =>
  p.contained ? h('div', { class: styles.contained }, slots.default?.()) : slots.default?.();
Box.props = ['contained'];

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
        viewportRef.value?.querySelectorAll<HTMLElement>('output:not([data-leaving]) button[data-toast-dismiss], output[data-appearance]:not([data-leaving]) button') ?? [],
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
  // The island's pill stays put, so a pointer or focus on it carries over to the toast that takes it over.
  let held = { hovered: false, focused: false };
  if (island.value) {
    // The island holds one toast: the newest takes the pill over, and the replaced one's clock stops with it.
    timerStates.forEach((s) => {
      if (s.timerId) clearTimeout(s.timerId);
      held = { hovered: held.hovered || s.hovered, focused: held.focused || s.focused };
    });
    timerStates.clear();
    openers.forEach((_, key) => { if (key !== id) openers.delete(key); });
    toasts.value = [item];
  } else {
    toasts.value = [...toasts.value.slice(Math.max(0, toasts.value.length - props.max + 1)), item];
  }
  // The others make room for the new toast.
  nextTick(() => slideList(viewportRef.value, 'data-toast-id', before));
  startTimer(item);
  const state = timerStates.get(id);
  if (state && (held.hovered || held.focused)) {
    Object.assign(state, held);
    pauseTimer(id);
  }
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
  <Box :contained="contained">
  <slot />
  <div ref="viewportRef" :class="clsx(styles.viewport, styles[`pos-${position}`], island && styles.islands)" role="region" :aria-label="t('common.notifications')">
    <TransitionGroup :css="false" @leave="onLeave">
      <!-- The island keeps one pill: a newer toast takes it over (its words change in place). -->
      <output
        v-for="item in toasts"
        :key="island ? 'island' : item.id"
        :data-toast-id="item.id"
        :data-appearance="appearance === 'tint' || island ? appearance : undefined"
        :data-timed="appearance !== 'tint' && item.duration != null ? '' : undefined"
        :class="clsx(styles.toast, appearance === 'tint' ? styles.tint : styles[`intent-${item.intent ?? 'info'}`], island && styles.island, appearance === 'default' && styles.card)"
        :style="appearance !== 'tint' && item.duration != null ? { '--t-duration': `${item.duration}ms` } : undefined"
        :role="item.intent === 'error' ? 'alert' : undefined"
        :aria-labelledby="titleId(item.id)"
        @focusin="handleFocus(item.id)"
        @focusout="handleBlur(item.id)"
      >
        <template v-if="island">
          <span :class="styles.islandRing" aria-hidden="true">
            <!-- Keyed by toast: a new toast's ring starts full. -->
            <ProgressRing :key="item.id" :value="1" :max="1" :size="28" :radius="11" />
            <i />
          </span>
          <span :key="item.id" :class="styles.islandText">
            <span :id="titleId(item.id)">{{ item.title }}</span>
            <span v-if="item.description != null" :class="styles.islandDesc">{{ item.description }}</span>
          </span>
          <FlatButton v-if="item.action" variant="secondary" surface="ink" size="xs" pill :left-icon="false" :right-icon="false" :class="styles.islandAction" @click="handleAction(item)" @keydown.escape.prevent="dismiss(item.id)">{{ item.action.label }}</FlatButton>
          <CloseButton :label="t('common.dismiss')" data-toast-dismiss="" shape="round" intent="inverseOnDark" :class="styles.islandClose" @click="dismiss(item.id)" @keydown.escape.prevent="dismiss(item.id)" />
        </template>
        <PremiumBanner
          v-else-if="appearance === 'tint'"
          appearance="tint"
          shape="pill"
          composition="label"
          :intent="item.intent ?? 'info'"
          :primary-action="item.action ? { label: item.action.label, onClick: () => handleAction(item) } : undefined"
          @dismiss="dismiss(item.id)"
          @keydown.escape.prevent="dismiss(item.id)"
        >
          <template #title><span :id="titleId(item.id)">{{ item.title }}</span></template>
          <template v-if="item.description != null" #default>{{ item.description }}</template>
        </PremiumBanner>
        <template v-else>
        <IconTile appearance="tone" :size="36" :class="styles.sq"><IconBase :icon="GLYPH[item.intent ?? 'info']" :size="18" :stroke-width="1.6" /></IconTile>
        <div :class="styles.body">
          <div :id="titleId(item.id)" :class="styles.title">{{ item.title }}</div>
          <div v-if="item.description != null" :class="styles.desc">{{ item.description }}</div>
        </div>
        <FlatButton
          v-if="item.action"
          variant="soft"
          size="xs"
          pill
          :left-icon="false"
          :right-icon="false"
          :class="styles.btn"
          @click="handleAction(item)"
          @keydown.escape.prevent="dismiss(item.id)"
        >{{ item.action.label }}</FlatButton>
        <!-- Escape on a toast's button (its only focusable parts) closes that toast. -->
        <CloseButton :label="t('common.dismiss')" data-toast-dismiss="" shape="round" @click="dismiss(item.id)" @keydown.escape.prevent="dismiss(item.id)" />
        <ProgressBar v-if="item.duration != null" :class="styles.bar" size="2" :value="0" :duration="item.duration" aria-hidden="true" />
        </template>
      </output>
    </TransitionGroup>
  </div>
  </Box>
</template>
