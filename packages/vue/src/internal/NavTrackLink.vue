<script setup lang="ts">
import { computed } from 'vue';
import { enNavigationTabNav, formatNavCount } from '@orvain/utils';
import IconBase from '../components/Icon/IconBase.vue';
import HorizontalTabItem from '../components/HorizontalTabItem/HorizontalTabItem.vue';
import VerticalTabItem from '../components/VerticalTabItem/VerticalTabItem.vue';
import { useMessages } from './useMessages';
import NavTrackCount from './NavTrackCount.vue';
import type { NavTrackCountLook, NavTrackCx, NavTrackItem } from './navTrack';

/** One link of NavTrack: the library tab item drawn as a link (VerticalTabItem for the dashboard look, HorizontalTabItem otherwise). */
const props = defineProps<{
  item: NavTrackItem;
  index: number;
  current: boolean;
  hidden: boolean;
  vertical: boolean;
  tabLook: 'underline' | 'pill';
  countLook: NavTrackCountLook;
  cx: NavTrackCx;
}>();
const emit = defineEmits<{ (e: 'choose', index: number, event: MouseEvent): void }>();
const t = useMessages(enNavigationTabNav);
const n = computed(() => props.item.count);
const aria = computed(() => (props.countLook === 'stack' && n.value ? `${props.item.label}, ${t('navigation.tabNav.unread', { count: formatNavCount(n.value) })}` : undefined));
const href = computed(() => (props.item.disabled ? undefined : (props.item.href ?? '#')));
</script>

<template>
  <VerticalTabItem
    v-if="vertical"
    :href="href"
    nav
    row="sidebar"
    highlight="shared"
    label-tone="primary"
    :active="current"
    :disabled="item.disabled"
    :left-icon="!!item.icon"
    :class="cx('it')"
    data-it=""
    :data-index="index"
    :aria-description="aria"
    :hidden="hidden"
    @click="emit('choose', index, $event)"
  >
    <template v-if="item.icon" #leadingIcon><IconBase :icon="item.icon" :size="18" /></template>
    <span :class="cx('lb')">{{ item.label }}</span>
    <template v-if="n !== undefined" #trailing><NavTrackCount :n="n" :class="cx('cnt')" /></template>
  </VerticalTabItem>
  <HorizontalTabItem
    v-else
    :href="href"
    nav
    :look="tabLook"
    :active="current"
    :disabled="item.disabled"
    :left-icon="!!item.icon || countLook === 'stack'"
    :right-icon="false"
    :class="cx('it')"
    data-it=""
    :data-index="index"
    :aria-description="aria"
    :hidden="hidden"
    @click="emit('choose', index, $event)"
  >
    <template v-if="item.icon || countLook === 'stack'" #leadingIcon>
      <span v-if="countLook === 'stack'" :class="cx('icw')" data-icw="">
        <IconBase v-if="item.icon" :icon="item.icon" />
        <NavTrackCount v-if="n" :n="n" :class="cx('cntp')" />
      </span>
      <IconBase v-else-if="item.icon" :icon="item.icon" />
    </template>
    <span v-if="countLook === 'dot' && n" :class="cx('dot')" aria-hidden="true" />
    <span :class="cx('lb')">{{ item.label }}</span>
    <NavTrackCount v-if="countLook !== 'stack' && n !== undefined" :n="n" :class="cx('cnt')" />
  </HorizontalTabItem>
</template>
