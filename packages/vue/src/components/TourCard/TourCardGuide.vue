<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The guide header: a face, a name and a role, leaving room for the close button. The default slot replaces the face and words. */
export interface TourCardGuideProps {
  /** The guide's picture (36px round). Without it, their initial. */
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
      <img v-if="image" :class="styles.face" :src="image" alt="" width="36" height="36" />
      <span v-else :class="styles.face" aria-hidden="true">{{ name ? name.slice(0, 1) : '' }}</span>
      <span v-if="name != null" :class="styles.who">
        <b>{{ name }}</b>
        <small v-if="role">{{ role }}</small>
      </span>
    </slot>
  </div>
</template>
