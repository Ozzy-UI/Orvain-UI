<script setup lang="ts">
import { computed } from 'vue';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconArrowRightLong, iconFlatChevronDown, iconMoreHorizontal, iconMoreVertical } from '@orvain/icons';
import styles from '@orvain/styles/components/BreadcrumbSeparator/BreadcrumbSeparator.module.css';

/** Figma "🧩 Type" axis — the eight breadcrumb page-separator glyphs. */
export type BreadcrumbSeparatorType =
  | 'chevron' //         Chevron 01      — thin flat chevron › (website glyph, rotated -90°)
  | 'rightArrowHead' //  Right Arrow Head — full arrow → (website glyph)
  | 'forwardSlash' //    Forward Slash    — `/`
  | 'dot' //             •                — bullet
  | 'doubleDot' //       Double Dot       — vertical `:` of two bullets
  | 'arrowHead' //       Arrow Head       — open `>` chevron, 1px
  | 'moreHorizontal' //  more-Horizontal  — `…`
  | 'moreVertical'; //   more-vertical    — `⋮`

export interface BreadcrumbSeparatorProps {
  /** Which separator glyph to render. Defaults to the Figma default `Chevron 01`. */
  type?: BreadcrumbSeparatorType;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <BreadcrumbSeparator :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<BreadcrumbSeparatorProps>(), {
  type: 'chevron',
});

const rootClass = computed(() => [styles.root, styles[props.type]]);
</script>

<template>
  <span :class="rootClass" aria-hidden="true">
    <!-- Website-blocks fix (design-approved, away from Figma's filled
         arrow-down-01): the site's thin flat chevron, drawn pointing down and
         rotated -90° so it points right, 20px artwork in the 14px slot. -->
    <IconBase
      v-if="type === 'chevron'"
      :icon="iconFlatChevronDown"
      :size="20"
      :class="styles.chevronGlyph"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <!-- Website-blocks fix (design-approved): the site's full arrow → instead of Figma's open `>`. -->
    <IconBase v-else-if="type === 'rightArrowHead'" :icon="iconArrowRightLong" :size="16" aria-hidden="true" v-bind="iconProps ?? {}" />
    <!-- Figma "Arrow Head" is an open `>` chevron (1px), not an arrow with a shaft. -->
    <svg
      v-else-if="type === 'arrowHead'"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M6.667 4.667 9.529 7.529a.667.667 0 0 1 0 .942L6.667 11.333"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <IconBase
      v-else-if="type === 'moreHorizontal'"
      :icon="iconMoreHorizontal"
      :size="16"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <IconBase
      v-else-if="type === 'moreVertical'"
      :icon="iconMoreVertical"
      :size="16"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <span v-else-if="type === 'forwardSlash'" :class="styles.text">/</span>
    <span v-else-if="type === 'dot'" :class="styles.text">•</span>
    <template v-else-if="type === 'doubleDot'">
      <span :class="[styles.text, styles.doubleDotTop]">•</span>
      <span :class="[styles.text, styles.doubleDotBottom]">•</span>
    </template>
  </span>
</template>
