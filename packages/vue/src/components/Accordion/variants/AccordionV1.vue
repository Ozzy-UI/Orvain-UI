<script setup lang="ts">
import { computed, useId, useSlots } from 'vue';
import { useControllableState } from '../../../internal/useControllableState';
import { clsx } from 'clsx';
import type { IconProps } from '../../Icon/Icon.vue';
import styles from '@orvain/styles/components/Accordion/variants/AccordionV1.module.css';

export type AccordionV1Type = '01' | '02' | '03' | '04' | '05';
export type AccordionV1IconStyle = 'plus' | 'chevron';
/** Level of the heading that wraps the header button. */
export type AccordionV1HeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface AccordionV1Props {
  type?: AccordionV1Type;
  iconStyle?: AccordionV1IconStyle;
  header?: string;
  disabled?: boolean;
  count?: string;
  infoIcon?: boolean;
  /** Level of the heading wrapping the header button (WAI-ARIA APG accordion
   *  pattern). Pick the level that fits the page outline. Defaults to 3. */
  headingLevel?: AccordionV1HeadingLevel;
  /** Open state (`v-model:open`). Uncontrolled when omitted. */
  open?: boolean;
  /** Initial open state when `open` / `v-model:open` is not bound. */
  defaultOpen?: boolean;
  id?: string;
  /** Overrides for the toggle and info glyphs (`size`, `color`, `strokeWidth`).
   *  @example <AccordionV1 :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Name of the open panel's region landmark. Defaults to the header (`aria-labelledby`).
   *  Set it when several accordions with the same header are open on one page, so each
   *  region has a unique name. */
  regionLabel?: string;
}

const props = withDefaults(defineProps<AccordionV1Props>(), {
  type: '01',
  iconStyle: 'plus',
  disabled: false,
  infoIcon: true,
  headingLevel: 3,
  // Absent means uncontrolled; Vue would otherwise read it as `false`.
  open: undefined,
  defaultOpen: false,
});

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'openChange', value: boolean): void;
}>();

defineSlots<{
  default?(): unknown;
  badge?(): unknown;
  swapInfoIcon?(): unknown;
}>();

const [isOpen, setOpenState] = useControllableState<boolean>({
  value: () => props.open,
  defaultValue: () => props.defaultOpen,
  onChange: (next) => {
    emit('update:open', next);
    emit('openChange', next);
  },
  name: 'AccordionV1 open',
});

const slots = useSlots();
const generatedId = useId();
const headerId = computed(() => `${props.id ?? generatedId}-header`);
const panelId = computed(() => `${props.id ?? generatedId}-panel`);

function handleToggle() {
  setOpenState(!isOpen.value);
}

const TYPE_CLASS: Record<AccordionV1Type, string | undefined> = {
  '01': styles.typeT01,
  '02': styles.typeT02,
  '03': styles.typeT03,
  '04': styles.typeT04,
  '05': styles.typeT05,
};

/** Figma toggle frame: 01/02 = 20, 03/04 = 24, 05 pill = 20. */
const TOGGLE_SIZE: Record<AccordionV1Type, 20 | 24> = {
  '01': 20,
  '02': 20,
  '03': 24,
  '04': 24,
  '05': 20,
};

/** Figma's own toggle glyphs (not the generic 24-grid icon set): longer plus
 *  arms, a 10px minus and a flatter chevron. Keyed by the Figma frame size. */
const GLYPH: Record<16 | 20 | 24, { plus: string; minus: string; chevron: string; chevronStroke: number }> = {
  // T05 pill plus / minus (Figma 16px Icons/Plus + Icons/minus). The chevron stays on the 20 grid.
  16: {
    plus: 'M2.67 8H13.33M8 2.67V13.33',
    minus: 'M12 8H4',
    chevron: '',
    chevronStroke: 1.5,
  },
  20: {
    plus: 'M3.33 10H16.67M10 3.33V16.67',
    minus: 'M15 10H5',
    // Website chevron (soft-cornered "flat" chevron), scaled from its 24 grid.
    chevron: 'M15 7.5C15 7.5 11.32 12.5 10 12.5C8.68 12.5 5 7.5 5 7.5',
    chevronStroke: 1.25,
  },
  24: {
    plus: 'M4 12H20M12 4V20',
    minus: 'M18 12H6',
    // Website chevron (soft-cornered "flat" chevron), 1.5 stroke like the plus / minus.
    chevron: 'M18 9C18 9 13.58 15 12 15C10.42 15 6 9 6 9',
    chevronStroke: 1.5,
  },
};

/** Plus swaps to minus (as in Figma); the single chevron glyph is rotated by
 *  CSS (`data-icon="chevron"`) so the change can animate. */
const glyph = computed(() => {
  const isChevron = props.iconStyle === 'chevron';
  // T05 pill: plus / minus use the 16 grid, the chevron stays on the 20 grid.
  const grid: 16 | 20 | 24 = props.type === '05' && !isChevron ? 16 : TOGGLE_SIZE[props.type];
  const g = GLYPH[grid];
  const icon = props.iconProps;
  return {
    size: icon?.size ?? grid,
    viewBox: `0 0 ${grid} ${grid}`,
    d: isChevron ? g.chevron : isOpen.value ? g.minus : g.plus,
    stroke: icon?.color ?? 'currentColor',
    // chevron -> chevronStroke; 16-grid minus -> 1; everything else -> 1.5
    strokeWidth: icon?.strokeWidth ?? (isChevron ? g.chevronStroke : grid === 16 && isOpen.value ? 1 : 1.5),
    dataIcon: isChevron ? 'chevron' : isOpen.value ? 'minus' : 'plus',
  };
});

/** Type 02: Plus leads the row; Chevron trails it like the other types. */
const leadingToggle = computed(() => props.type === '02' && props.iconStyle === 'plus');

const headingTag = computed(() => `h${props.headingLevel}`);

const hasInfo = computed(
  () => (props.type === '01' || props.type === '05') && (props.infoIcon || !!slots.swapInfoIcon),
);
const hasCount = computed(() => props.type === '03' || props.type === '04');

const classes = computed(() =>
  clsx(
    styles.root,
    TYPE_CLASS[props.type],
    isOpen.value && styles.open,
    props.disabled && styles.disabled,
  ),
);
</script>

<template>
  <div
    :class="classes"
    :data-type="type"
    :data-icon-style="iconStyle"
    :data-open="isOpen || undefined"
    :data-disabled="disabled || undefined"
    :aria-disabled="disabled || undefined"
  >
    <component :is="headingTag" :class="styles.heading">
      <button
        :id="headerId"
        type="button"
        :class="styles.trigger"
        :aria-expanded="isOpen"
        :aria-controls="panelId"
        :disabled="disabled || undefined"
        @click="handleToggle"
      >
        <span v-if="leadingToggle" :class="styles.toggle">
          <svg
            :width="glyph.size"
            :height="glyph.size"
            :viewBox="glyph.viewBox"
            fill="none"
            :stroke="glyph.stroke"
            :stroke-width="glyph.strokeWidth"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
            :data-icon="glyph.dataIcon"
          >
            <path :d="glyph.d" />
          </svg>
        </span>

        <span v-if="hasCount && count" :class="styles.count">{{ count }}</span>

        <span v-if="hasInfo" :class="styles.leading">
          <slot name="swapInfoIcon">
            <!-- Figma Icons/info-circle: 20 grid, 1.5 stroke, "i" with serifs -->
            <svg
              :width="iconProps?.size ?? 20"
              :height="iconProps?.size ?? 20"
              viewBox="0 0 20 20"
              fill="none"
              :stroke="iconProps?.color ?? 'currentColor'"
              :stroke-width="iconProps?.strokeWidth ?? 1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z" />
              <path d="M10 9.17v4.58M10 9.17h.42M10 9.17h-.42M10 13.75h-.42M10 13.75h.42" />
              <path d="M10.1 6.67H10m.21 0a.21.21 0 1 1-.42 0 .21.21 0 0 1 .42 0Z" />
            </svg>
          </slot>
        </span>

        <span :class="styles.title">{{ header }}</span>

        <span v-if="type === '05'" :class="styles.trailing">
          <slot name="badge" />
          <span :class="styles.togglePill">
            <svg
              :width="glyph.size"
              :height="glyph.size"
              :viewBox="glyph.viewBox"
              fill="none"
              :stroke="glyph.stroke"
              :stroke-width="glyph.strokeWidth"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
              :data-icon="glyph.dataIcon"
            >
              <path :d="glyph.d" />
            </svg>
          </span>
        </span>
        <span v-else-if="!leadingToggle" :class="styles.toggle">
          <svg
            :width="glyph.size"
            :height="glyph.size"
            :viewBox="glyph.viewBox"
            fill="none"
            :stroke="glyph.stroke"
            :stroke-width="glyph.strokeWidth"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
            :data-icon="glyph.dataIcon"
          >
            <path :d="glyph.d" />
          </svg>
        </span>
      </button>
    </component>

    <!-- Always rendered so `aria-controls` resolves; CSS collapses and hides
         it (visibility) when closed and animates the change. -->
    <div
      :id="panelId"
      role="region"
      :aria-label="regionLabel"
      :aria-labelledby="regionLabel ? undefined : headerId"
      :class="styles.panel"
    >
      <div :class="styles.panelInner">
        <slot />
      </div>
    </div>
  </div>
</template>
