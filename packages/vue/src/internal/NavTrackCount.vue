<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { enNavigationTabNav, formatNavCount } from '@orvain/utils';
import { useMessages } from './useMessages';
import Badge from '../components/Badge/Badge.vue';
import RollText from '../components/RollText/RollText.vue';
import { VisuallyHidden } from '../components/VisuallyHidden';
import styles from '@orvain/styles/internal/NavTrack.module.css';

/** A count in a nav row: the soft neutral Badge (pill, 20px) with rolling digits; it closes in place at zero. */
const props = defineProps<{
  n: number;
  /** `err`: the red soft badge for things that need you; anything else is neutral (`hot` is the same as none). */
  tone?: 'hot' | 'err' | undefined;
  /** A plain muted number with no pill, for totals in a sidebar row. */
  quiet?: boolean | undefined;
}>();
const t = useMessages(enNavigationTabNav);
const plain = computed(() => props.quiet === true && props.tone !== 'err');
</script>

<template>
  <Badge
    :class="clsx(styles.cnt, plain && styles.cntQ, n === 0 && styles.zero)"
    size="2xs"
    pill
    type="numberOnly"
    :intent="tone === 'err' ? 'error' : 'neutral'"
    :appearance="plain ? 'plain' : 'soft'"
  >
    <RollText look="chars" direction="up" :value="n ? formatNavCount(n) : ''" decorative :class="styles.roll" />
    <VisuallyHidden>{{ n ? t('navigation.tabNav.unread', { count: formatNavCount(n) }) : '' }}</VisuallyHidden>
  </Badge>
</template>
