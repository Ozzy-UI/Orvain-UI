<script setup lang="ts">
import { computed } from 'vue';
import IconBase from '../Icon/IconBase.vue';
import {
  iconBreadcrumbSepArrow,
  iconBreadcrumbSepColon,
  iconBreadcrumbSepDot,
  iconBreadcrumbSepHead,
  iconBreadcrumbSepRule,
  iconBreadcrumbSepSlash,
  iconMegaChevronRight,
  iconMoreHorizontalRounded,
  type IconDefinition,
} from '@orvain/icons';
import styles from '@orvain/styles/components/BreadcrumbSeparator/BreadcrumbSeparator.module.css';

/** The breadcrumb page-separator marks. `forwardSlash` draws the same mark as `slash`;
 *  `moreHorizontal` is the `…` mark. */
export type BreadcrumbSeparatorType =
  | 'chevron'
  | 'forwardSlash'
  | 'dot'
  | 'moreHorizontal'
  | 'arrow'
  | 'slash'
  | 'colon'
  | 'head'
  | 'rule';

export interface BreadcrumbSeparatorProps {
  /** Which separator mark to render. Default `chevron`. */
  type?: BreadcrumbSeparatorType;
}

const props = withDefaults(defineProps<BreadcrumbSeparatorProps>(), {
  type: 'chevron',
});

/** A drawn separator mark. */
type TrailMark = 'chevron' | 'arrow' | 'slash' | 'dot' | 'colon' | 'head' | 'rule';

/** The marks, from the icon set. */
const TRAIL_MARK_ICONS: Record<TrailMark, IconDefinition> = {
  chevron: iconMegaChevronRight,
  arrow: iconBreadcrumbSepArrow,
  slash: iconBreadcrumbSepSlash,
  dot: iconBreadcrumbSepDot,
  colon: iconBreadcrumbSepColon,
  head: iconBreadcrumbSepHead,
  rule: iconBreadcrumbSepRule,
};

/** The mark each type draws. */
const TRAIL_MARK: Record<Exclude<BreadcrumbSeparatorType, 'moreHorizontal'>, TrailMark> = {
  chevron: 'chevron',
  arrow: 'arrow',
  forwardSlash: 'slash',
  slash: 'slash',
  dot: 'dot',
  colon: 'colon',
  head: 'head',
  rule: 'rule',
};

const mark = computed(() => (props.type === 'moreHorizontal' ? null : TRAIL_MARK[props.type]));
const trailClass = computed(() => [
  styles.trail,
  mark.value === 'rule' && styles.trailRule,
]);
</script>

<template>
  <span :class="trailClass" aria-hidden="true">
    <IconBase
      :icon="mark ? TRAIL_MARK_ICONS[mark] : iconMoreHorizontalRounded"
      :size="16"
      :stroke-width="mark === 'head' ? 2 : 1.6"
    />
  </span>
</template>
