<script setup lang="ts">
import { computed } from 'vue';
import { enNavigationTabNav, formatNavCount } from '@orvain/utils';
import IconBase from '../components/Icon/IconBase.vue';
import { useMessages } from './useMessages';
import NavTrackCount from './NavTrackCount.vue';
import RollText from '../components/RollText/RollText.vue';
import type { NavTrackCountLook, NavTrackCx, NavTrackItem } from './navTrack';

/** One link of NavTrack: a glyph, its label and a count in the row's count look. */
const props = defineProps<{
  item: NavTrackItem;
  index: number;
  current: boolean;
  hidden: boolean;
  ring: 'nf' | 'bf';
  countLook: NavTrackCountLook;
  cx: NavTrackCx;
}>();
const emit = defineEmits<{ (e: 'choose', index: number, event: MouseEvent): void }>();
const t = useMessages(enNavigationTabNav);
const n = computed(() => props.item.count);
const aria = computed(() => (props.countLook === 'stack' && n.value ? `${props.item.label}, ${t('navigation.tabNav.unread', { count: formatNavCount(n.value) })}` : undefined));
</script>

<template>
  <a
    :href="item.disabled ? undefined : (item.href ?? '#')"
    :class="cx('it', ring)"
    data-it=""
    :data-index="index"
    :aria-current="current ? 'page' : undefined"
    :aria-disabled="item.disabled || undefined"
    :aria-description="aria"
    :hidden="hidden"
    @click="emit('choose', index, $event)"
  >
    <span v-if="countLook === 'dot' && n" :class="cx('dot')" aria-hidden="true" />
    <span v-if="countLook === 'stack'" :class="cx('icw')" data-icw="">
      <IconBase v-if="item.icon" :icon="item.icon" />
      <span v-if="n" :class="cx('cntp')" aria-hidden="true"><RollText look="chars" direction="up" :value="formatNavCount(n)" decorative :class="cx('roll')" /></span>
    </span>
    <IconBase v-else-if="item.icon" :icon="item.icon" />
    <span :class="cx('lb')">{{ item.label }}</span>
    <NavTrackCount v-if="countLook !== 'stack' && n !== undefined" :n="n" :hot="countLook === 'brand'" :cx="cx" />
  </a>
</template>
