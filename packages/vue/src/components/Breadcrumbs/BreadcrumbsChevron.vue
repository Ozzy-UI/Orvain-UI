<script setup lang="ts">
import { computed } from 'vue';
import { iconArrowDownRounded, type IconSource } from '@orvain/icons';
import { IconButton } from '../IconButton';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** A crumb's chevron: its own 28px round menu button inside the crumb's pill; the down arrow flips while the menu is open.
 *  Bind the menu's trigger attributes (aria-haspopup, aria-expanded, handlers) and a name. */
defineOptions({ name: 'BreadcrumbsChevron' });

export interface BreadcrumbsChevronProps {
  /** The glyph. Default the down arrow, which flips while the menu is open; any other glyph stays as drawn. */
  icon?: IconSource;
}

const props = defineProps<BreadcrumbsChevronProps>();
const flips = computed(() => props.icon === undefined || props.icon === iconArrowDownRounded);
</script>

<template>
  <IconButton :size="28" shape="round" :class="styles.chevronButton" :data-flip="flips ? '' : undefined">
    <IconBase :icon="icon ?? iconArrowDownRounded" :size="16" :stroke-width="1.6" />
  </IconButton>
</template>
