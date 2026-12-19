<script setup lang="ts">
import { computed } from 'vue';
import Avatar from '../../../Avatar/Avatar.vue';
import type { AvatarPresence } from '../../../Avatar/Avatar.vue';
import AvatarGroup from '../../../AvatarGroup/AvatarGroup.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** The sizes a feed face takes (the Avatar ladder). */
export type FeedFaceSize = 16 | 20 | 24 | 28 | 36;

/**
 * FeedFace: the one face of the feed. A library Avatar (a memoji, or two initials) on the
 * Avatar ladder, or an Avatar Group of two folded over each other. No CSS scale, no hand-sized box.
 * Decorative (`aria-hidden`): the sentence carries the name. Internal to the activity feed and notification blocks.
 */
export interface FeedFaceProps {
  /** A memoji or photo. Without it, the face shows the initials of `name`. */
  src?: string | undefined;
  /** The person's name: the initials (two letters) when there is no `src`. */
  name?: string | undefined;
  /** Two faces (image sources) folded into one library Avatar Group. Wins over `src`. */
  faces?: readonly string[] | undefined;
  /** Default 36. */
  size?: FeedFaceSize | undefined;
  /** A presence dot cut out of the surface behind (single face only). */
  presence?: AvatarPresence | undefined;
}
const props = withDefaults(defineProps<FeedFaceProps>(), { src: undefined, name: undefined, faces: undefined, size: 36, presence: undefined });
const group = computed(() => (props.faces && props.faces.length > 1 ? props.faces.map((f) => ({ variant: 'memoji' as const, src: f, 'aria-hidden': true as const })) : null));
const first = computed(() => props.faces?.[0] ?? props.src);
</script>

<template>
  <AvatarGroup v-if="group" :size="props.size" ring :show-more="false" aria-hidden="true" :avatars="group" />
  <span v-else :class="styles.face" aria-hidden="true">
    <Avatar v-if="first" variant="memoji" :src="first" :size="props.size" :presence="props.presence" aria-hidden="true" />
    <Avatar v-else variant="text" :name="props.name" :size="props.size" :presence="props.presence" aria-hidden="true" />
  </span>
</template>
