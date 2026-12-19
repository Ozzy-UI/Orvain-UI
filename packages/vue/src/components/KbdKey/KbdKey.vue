<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconKbdChevronDown, iconKbdChevronLeft, iconKbdChevronRight, iconKbdChevronUp, type IconDefinition } from '@orvain/icons';
import styles from '@orvain/styles/components/KbdKey/KbdKey.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type KbdKeyArrow = 'left' | 'right' | 'up' | 'down';

/**
 * `md` is the Figma 32px cap. Code only: `xs` (20px) and `2xs` (18px) are the
 * small caps of menu rows and keyboard-hint footers: a tag-radius cap at
 * 600 11px (10.5px at `2xs`) with tabular figures.
 */
export type KbdKeySize = 'md' | 'xs' | '2xs';

/**
 * `default` is the light cap. `ink` is the cap for a dark surface (a primary or
 * ink FlatButton, a dark tooltip, an ink panel): a light wash and hairline of
 * the surface's own text colour, with that colour as the ink, so it follows a
 * fill that turns light in dark mode. Same name as FlatButton's `surface="ink"`.
 */
export type KbdKeySurface = 'default' | 'ink';

export interface KbdKeyProps {
  /** Key text, e.g. "⌘", "⌘R". Overridden by the default slot. Pass "" for an icon-only arrow cap. */
  label?: string;
  /** Directional arrow glyph rendered before the label. Omit for a label-only cap. */
  arrow?: KbdKeyArrow;
  /** Skeuomorphic depth shadow — Figma Shadow=Yes. */
  shadow?: boolean;
  /** Cap size, see {@link KbdKeySize}. Default `md` (32px). */
  size?: KbdKeySize;
  /** Code only: a quiet cap with no hairline, a faint grey wash and the muted
   *  ink (dropdown rows and hint footers). Default false. */
  quiet?: boolean;
  /** The surface the cap sits on, see {@link KbdKeySurface}. Default `default`. */
  surface?: KbdKeySurface;
  /** Renders the cap inside a `<button>` for a clickable shortcut hint (the
   *  website's ‹ › Navigate pair). `aria-label` then names the button, and
   *  classes / listeners go to it. */
  interactive?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <KbdKey :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<KbdKeyProps>(), {
  shadow: false,
  size: 'md',
  quiet: false,
  surface: 'default',
  interactive: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

defineSlots<{ default?(): unknown }>();

const slots = useSlots();

// Figma "Icons/arrow-*" — the 16-grid key-cap chevrons (not the 24-grid
// `chevron-*` set, which renders ~40% larger at 16px).
const arrowIconName: Record<KbdKeyArrow, IconDefinition> = {
  left: iconKbdChevronLeft,
  right: iconKbdChevronRight,
  up: iconKbdChevronUp,
  down: iconKbdChevronDown,
};

const hasLabel = computed(() => !!slots.default || props.label !== '');
const iconOnly = computed(() => props.arrow != null && !hasLabel.value);

const SIZE_CLASS: Record<KbdKeySize, string | undefined> = {
  md: undefined,
  xs: styles.sizeXs,
  '2xs': styles.size2xs,
};

const classes = computed(() =>
  clsx(styles.root, SIZE_CLASS[props.size], props.shadow && styles.shadow, props.quiet && styles.quiet, props.surface === 'ink' && styles.surfaceInk, iconOnly.value && styles.iconOnly),
);
</script>

<template>
  <button v-if="interactive" type="button" :class="styles.button" :aria-label="ariaLabel" v-bind="restAttrs()">
    <kbd :class="classes" data-kbd="">
      <IconBase
        v-if="arrow != null"
        :icon="arrowIconName[arrow]"
        :size="16"
        :stroke-width="1"
        :class="styles.icon"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
      <span v-if="hasLabel" :class="styles.label" @pointerenter="titleWhenCut">
        <slot>{{ label }}</slot>
      </span>
    </kbd>
  </button>
  <kbd v-else :class="classes" data-kbd="" v-bind="restAttrs()">
    <IconBase
      v-if="arrow != null"
      :icon="arrowIconName[arrow]"
      :size="16"
      :stroke-width="1"
      :class="styles.icon"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <span v-if="hasLabel" :class="styles.label" :aria-hidden="ariaLabel ? 'true' : undefined" @pointerenter="titleWhenCut">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="ariaLabel" :class="styles.srOnly">{{ ariaLabel }}</span>
  </kbd>
</template>
