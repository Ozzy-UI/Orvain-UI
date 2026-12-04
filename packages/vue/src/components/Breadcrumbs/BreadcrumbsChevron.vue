<script setup lang="ts">
import { iconArrowDownRounded } from '@orvain/icons';
import { IconButton } from '../IconButton';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** A crumb's chevron: its own 24px menu button after the crumb; it flips while the menu is open.
 *  Bind the menu's trigger attributes (aria-haspopup, aria-expanded, handlers) and a name. */
defineOptions({ name: 'BreadcrumbsChevron' });
</script>

<template>
  <IconButton :size="24" :class="styles.chevronButton">
    <IconBase :icon="iconArrowDownRounded" :size="16" :stroke-width="1.6" />
  </IconButton>
</template>
