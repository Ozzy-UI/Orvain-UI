<script setup lang="ts">
import { enNavigationTabNav, formatNavCount } from '@orvain/utils';
import { useMessages } from './useMessages';
import RollText from '../components/RollText/RollText.vue';
import { VisuallyHidden } from '../components/VisuallyHidden';
import type { NavTrackCx } from './navTrack';

defineProps<{ n: number; hot?: boolean | undefined; cx: NavTrackCx }>();
const t = useMessages(enNavigationTabNav);
</script>

<template>
  <span :class="cx('cnt', hot && 'hot', n === 0 && 'zero')">
    <RollText look="chars" direction="up" :value="n ? formatNavCount(n) : ''" decorative :class="cx('roll')" />
    <VisuallyHidden>{{ n ? t('navigation.tabNav.unread', { count: formatNavCount(n) }) : '' }}</VisuallyHidden>
  </span>
</template>
