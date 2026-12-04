<script setup lang="ts">
import { computed } from 'vue';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import {
  iconArrowRightLong,
  iconBreadcrumbSepArrow,
  iconBreadcrumbSepColon,
  iconBreadcrumbSepDot,
  iconBreadcrumbSepHead,
  iconBreadcrumbSepRule,
  iconBreadcrumbSepSlash,
  iconChevronRight,
  iconFlatChevronDown,
  iconMegaChevronRight,
  iconMoreHorizontal,
  iconMoreHorizontalRounded,
  iconMoreVertical,
  type IconDefinition,
} from '@orvain/icons';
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
  | 'moreVertical' //   more-vertical    — `⋮`
  // The trail look's names (the breadcrumb blocks' marks); each also maps onto a Figma glyph above.
  | 'arrow' //           = rightArrowHead
  | 'slash' //           = forwardSlash
  | 'colon' //           = doubleDot
  | 'head' //            = arrowHead
  | 'rule'; //           = moreVertical

/** `figma` draws the Figma "Page Separator Icons"; `trail` the drawn marks of the trail
 *  look (Breadcrumbs' default): one 16px glyph in a 16×32 slot, in the darker faint ink. */
export type BreadcrumbSeparatorVariant = 'figma' | 'trail';

export interface BreadcrumbSeparatorProps {
  /** Which separator glyph to render. Defaults to the Figma default `Chevron 01`. */
  type?: BreadcrumbSeparatorType;
  /** Which glyph set draws it. Default `figma`; Breadcrumbs passes its own look. */
  variant?: BreadcrumbSeparatorVariant;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <BreadcrumbSeparator :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<BreadcrumbSeparatorProps>(), {
  type: 'chevron',
  variant: 'figma',
});

/** A drawn separator mark of the trail look. */
type TrailMark = 'chevron' | 'arrow' | 'slash' | 'dot' | 'colon' | 'head' | 'rule';

/** The trail marks, from the icon set (stroke 1.6, 2 for the arrow head). */
const TRAIL_MARK_ICONS: Record<TrailMark, IconDefinition> = {
  chevron: iconMegaChevronRight,
  arrow: iconBreadcrumbSepArrow,
  slash: iconBreadcrumbSepSlash,
  dot: iconBreadcrumbSepDot,
  colon: iconBreadcrumbSepColon,
  head: iconBreadcrumbSepHead,
  rule: iconBreadcrumbSepRule,
};

/** The trail mark each type draws. */
const TRAIL_MARK: Record<Exclude<BreadcrumbSeparatorType, 'moreHorizontal'>, TrailMark> = {
  chevron: 'chevron',
  rightArrowHead: 'arrow',
  arrow: 'arrow',
  forwardSlash: 'slash',
  slash: 'slash',
  dot: 'dot',
  doubleDot: 'colon',
  colon: 'colon',
  arrowHead: 'head',
  head: 'head',
  moreVertical: 'rule',
  rule: 'rule',
};

/** The Figma glyph each trail name draws in the `figma` variant. */
const FIGMA_TYPE: Partial<Record<BreadcrumbSeparatorType, BreadcrumbSeparatorType>> = {
  arrow: 'rightArrowHead',
  slash: 'forwardSlash',
  colon: 'doubleDot',
  head: 'arrowHead',
  rule: 'moreVertical',
};

const figmaType = computed<BreadcrumbSeparatorType>(() => FIGMA_TYPE[props.type] ?? props.type);
const mark = computed(() => (props.type === 'moreHorizontal' ? null : TRAIL_MARK[props.type]));
const rootClass = computed(() => [styles.root, styles[figmaType.value as keyof typeof styles]]);
const trailClass = computed(() => [
  styles.trail,
  mark.value === 'dot' && styles.trailDot,
  mark.value === 'colon' && styles.trailColon,
  mark.value === 'rule' && styles.trailRule,
]);
</script>

<template>
  <span v-if="variant === 'trail'" :class="trailClass" aria-hidden="true">
    <IconBase
      :icon="mark ? TRAIL_MARK_ICONS[mark] : iconMoreHorizontalRounded"
      :size="16"
      :stroke-width="mark === 'head' ? 2 : 1.6"
      v-bind="iconProps ?? {}"
    />
  </span>
  <span v-else :class="rootClass" aria-hidden="true">
    <!-- Website-blocks fix (design-approved, away from Figma's filled
         arrow-down-01): the site's thin flat chevron, drawn pointing down and
         rotated -90° so it points right, 20px artwork in the 14px slot. -->
    <IconBase
      v-if="figmaType === 'chevron'"
      :icon="iconFlatChevronDown"
      :size="20"
      :class="styles.chevronGlyph"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <!-- Website-blocks fix (design-approved): the site's full arrow → instead of Figma's open `>`. -->
    <IconBase v-else-if="figmaType === 'rightArrowHead'" :icon="iconArrowRightLong" :size="16" aria-hidden="true" v-bind="iconProps ?? {}" />
    <!-- Figma "Arrow Head" is an open `>` chevron (1px), not an arrow with a shaft. -->
    <IconBase v-else-if="figmaType === 'arrowHead'" :icon="iconChevronRight" :size="12" :stroke-width="2" aria-hidden="true" v-bind="iconProps ?? {}" />
    <IconBase
      v-else-if="figmaType === 'moreHorizontal'"
      :icon="iconMoreHorizontal"
      :size="16"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <IconBase
      v-else-if="figmaType === 'moreVertical'"
      :icon="iconMoreVertical"
      :size="16"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <span v-else-if="figmaType === 'forwardSlash'" :class="styles.text">/</span>
    <span v-else-if="figmaType === 'dot'" :class="styles.text">•</span>
    <template v-else-if="figmaType === 'doubleDot'">
      <span :class="[styles.text, styles.doubleDotTop]">•</span>
      <span :class="[styles.text, styles.doubleDotBottom]">•</span>
    </template>
  </span>
</template>
