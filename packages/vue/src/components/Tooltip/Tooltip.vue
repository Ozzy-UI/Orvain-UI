<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import type { IconSource } from '@orvain/icons';
import {
  resolveTooltipPlacement,
  type TooltipAlign,
  type TooltipSide,
} from './tooltipPlacement';
import styles from '@orvain/styles/components/Tooltip/Tooltip.module.css';

export type { TooltipAlign, TooltipSide } from './tooltipPlacement';

/** Figma "🧩 Type" axis — the tail's pointing direction (= direction of trigger from tooltip). */
export type TooltipPlacement =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'left'
  | 'right';

/** Figma "Size" axis for the single-line label. Large is implied by rich content
 *  (`title` / `icon` / `dismissible`). */
export type TooltipSize = '2xs' | 'xs';

/** Figma "🌘 Dark Mode" axis. */
export type TooltipTheme = 'light' | 'dark';

export interface TooltipProps {
  /** Figma "Type" axis — names the TAIL, not the bubble: `"top-left"` = tail on top, at
   *  the left, so the bubble sits BELOW the trigger, start-aligned. Use `side` / `align`
   *  for "where is the bubble" naming. */
  placement?: TooltipPlacement;
  /** Alias for `placement` in "where is the bubble" terms: the side of the trigger
   *  the bubble sits on. `side="bottom" align="start"` = `placement="top-left"`.
   *  Overrides `placement` when set. */
  side?: TooltipSide;
  /** Alignment for the `side` alias (top / bottom only). Defaults to `'center'`. */
  align?: TooltipAlign;
  /** Figma "Size" axis — 2X-Small (24px) or X-Small (34px) label. Defaults to `'2xs'`
   *  (Figma's default variant). Ignored by the Large card. */
  size?: TooltipSize;
  /** Figma "Dark Mode" axis. */
  theme?: TooltipTheme;
  /** Visibility. Defaults to true (static bubble); `false` sets the `hidden` attribute.
   *  Use `TooltipTrigger` for hover / focus / Escape behaviour and positioning. */
  open?: boolean;
  /** Toggle the directional tail. Defaults to true to match Figma. */
  tail?: boolean;
  /** Large-only — heading text. */
  title?: string;
  /** Large-only — body text under the title. Falls back to default slot if omitted. */
  description?: string;
  /** Large-only — registry icon name shown to the left of the label. */
  icon?: IconSource;
  /** Large-only — render the dismiss button. A card with a button is not a tooltip:
   *  it renders as a non-modal `role="dialog"` (toggletip), labelled by its title. */
  dismissible?: boolean;
  /** Accessible label for the dismiss button. Defaults to "Dismiss". */
  dismissLabel?: string;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <Tooltip :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<TooltipProps>(), {
  placement: 'top-left',
  size: '2xs',
  theme: 'light',
  open: true,
  tail: true,
  dismissible: false,
  dismissLabel: 'Dismiss',
});

const emit = defineEmits<{
  /** Fired when the dismiss button is activated (click / Enter / Space). */
  (e: 'dismiss'): void;
}>();

const slots = defineSlots<{
  /** 2X-Small / X-Small label, or fallback for Large description. */
  default?(): unknown;
  /** Large-only — replaces `title` (still the toggletip's accessible name). */
  title?(): unknown;
  /** Large-only — replaces `description`. */
  description?(): unknown;
}>();

const PLACEMENT_CLASS: Record<TooltipPlacement, string> = {
  'top-left':      styles['placement-topLeft']!,
  'top-center':    styles['placement-topCenter']!,
  'top-right':     styles['placement-topRight']!,
  'bottom-left':   styles['placement-bottomLeft']!,
  'bottom-center': styles['placement-bottomCenter']!,
  'bottom-right':  styles['placement-bottomRight']!,
  'left':          styles['placement-left']!,
  'right':         styles['placement-right']!,
};

const placement = computed(() =>
  resolveTooltipPlacement(props.placement, props.side, props.align),
);

const TAIL_DIM: Record<TooltipSize | 'large', { w: number; h: number }> = {
  '2xs': { w: 8,  h: 4 },
  xs:    { w: 12, h: 6 },
  large: { w: 12, h: 6 },
};

// Slot presence isn't reactive, so these are read at render time.
const hasTitle = () => props.title != null || Boolean(slots.title);
const isLarge = () => hasTitle() || props.icon != null || props.dismissible;
const dataSize = () => (isLarge() ? 'large' : props.size);
const tailDim = () => TAIL_DIM[dataSize()];
const tailViewBox = () => `0 0 ${tailDim().w} ${tailDim().h}`;
/* Tail pointing UP (rotated via CSS `--tt-tail-rotate`), matching Figma: a rounded
   tip (1.4px at 12×6, 1px at 8×4) and a 1px stroke on the two sides only. The fill
   runs 1px past the base, over the bubble's inset stroke, so the join is seamless
   (Figma's "Safe" rect). */
const tailStrokePath = () => {
  const { w, h } = tailDim();
  const r = w >= 12 ? 1.4 : 1;
  return `M-0.5 ${h + 0.5} L${w / 2 - r} ${r} Q${w / 2} 0 ${w / 2 + r} ${r} L${w + 0.5} ${h + 0.5}`;
};
const tailFillPath = () => {
  const { w, h } = tailDim();
  return `${tailStrokePath()} L${w + 0.5} ${h + 1} L-0.5 ${h + 1} Z`;
};

const titleId = useId();
// Tooltips hold no focusable content (ARIA): a card with a Dismiss button is a
// non-modal dialog (toggletip) labelled by its title instead.
const isDialog = computed(() => props.dismissible);

const rootClass = () =>
  clsx(
    styles.root,
    isLarge() && styles.card,
    PLACEMENT_CLASS[placement.value],
    props.theme === 'dark' && styles['theme-dark'],
  );

function handleDismiss() {
  emit('dismiss');
}
</script>

<template>
  <div
    :role="isDialog ? 'dialog' : 'tooltip'"
    :aria-labelledby="isDialog && hasTitle() ? titleId : undefined"
    :hidden="!open"
    :class="rootClass()"
    :data-placement="placement"
    :data-size="dataSize()"
    :data-theme="theme === 'dark' ? 'dark' : undefined"
  >
    <div v-if="tail" :class="styles.tailWrap">
      <svg
        :class="styles.tail"
        :viewBox="tailViewBox()"
        overflow="visible"
        aria-hidden="true"
        focusable="false"
      >
        <path :d="tailFillPath()" fill="var(--tt-bg)" />
        <path
          :d="tailStrokePath()"
          fill="none"
          stroke="var(--tt-border)"
          stroke-width="1"
          stroke-linejoin="round"
        />
      </svg>
    </div>
    <div :class="styles.surface">
      <template v-if="isLarge()">
        <div :class="styles.large">
          <span v-if="icon" :class="styles.iconSlot" aria-hidden="true">
            <!-- 1.8 in the 24px grid = 1.5px rendered at 20px (Figma). -->
            <IconBase :icon="icon" :size="20" :stroke-width="1.8" v-bind="iconProps ?? {}" />
          </span>
          <div :class="styles.labelStack">
            <p v-if="hasTitle()" :id="titleId" :class="styles.title"><slot name="title">{{ title }}</slot></p>
            <p
              v-if="description != null || $slots.description || $slots.default"
              :class="styles.description"
            >
              <slot name="description">
                <template v-if="description != null">{{ description }}</template>
                <slot v-else />
              </slot>
            </p>
          </div>
          <button
            v-if="dismissible"
            type="button"
            :class="styles.dismiss"
            :aria-label="dismissLabel"
            @click="handleDismiss"
          >
            <!-- Figma Icons/close in a 20px box: 10.5px glyph, 0.8px stroke. -->
            <svg :class="styles.dismissIcon" width="20" height="20" viewBox="4 4 20 20" fill="none" aria-hidden="true">
              <path d="M19.25 8.75L8.75 19.25" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" />
              <path d="M19.25 19.25L8.75 8.75" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </template>
      <template v-else>
        <p :class="styles.label"><slot /></p>
      </template>
    </div>
  </div>
</template>
