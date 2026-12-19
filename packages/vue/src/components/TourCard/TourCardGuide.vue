<script setup lang="ts">
import Avatar from '../Avatar/Avatar.vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The guide header: the library Avatar (36), a name and a role, leaving room for the close button. The default slot replaces the face and words. */
export interface TourCardGuideProps {
  /** The guide's photo. Without it, their two initials. */
  image?: string | undefined;
  name?: string | undefined;
  /** A line under the name (their role). */
  role?: string | undefined;
}
withDefaults(defineProps<TourCardGuideProps>(), { image: undefined, name: undefined, role: undefined });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="styles.guide">
    <slot>
      <Avatar v-if="image" variant="image" :size="36" :src="image" aria-hidden="true" />
      <Avatar v-else-if="name" variant="text" :size="36" :name="name" aria-hidden="true" />
      <span v-if="name" :class="styles.who">
        <b>{{ name }}</b>
        <small v-if="role">{{ role }}</small>
      </span>
    </slot>
  </div>
</template>
