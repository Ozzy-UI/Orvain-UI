<script setup lang="ts">
import { iconArrowRight } from '@orvain/icons';
import type { FeedSeg } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { NarrowDash } from '../../../NarrowDash';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

/** A feed sentence: text with bold names, a channel name, the new name of a rename, the old one struck through. Internal to the activity feed blocks. */
const props = defineProps<{ segs: readonly FeedSeg[] }>();
</script>

<template>
  <template v-for="(s, i) in props.segs" :key="i">
    <template v-if="typeof s === 'string'"><NarrowDash v-if="s.includes('–')" :text="s" /><template v-else>{{ s }}</template></template>
    <b v-else-if="'b' in s">{{ s.b }}</b>
    <span v-else-if="'ch' in s" :class="styles.ch">{{ s.ch }}</span>
    <span v-else-if="'rn' in s" :class="styles.rn">{{ s.rn }}</span>
    <span v-else-if="'del' in s" :class="styles.del">{{ s.del }}</span>
    <span v-else-if="'q' in s" :class="styles.q">{{ s.q }}</span>
    <span v-else :class="styles.to" aria-hidden="true"><IconBase :icon="iconArrowRight" :size="14" /></span>
  </template>
</template>
