<script setup lang="ts">
import { useId } from 'vue';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

/** A day of the feed: a small overline and its rows. Internal to the activity feed blocks. */
const props = defineProps<{ label: string }>();
defineSlots<{ default(): unknown }>();
const id = useId();
</script>

<template>
  <div :class="styles.day">
    <span :id="id" :class="parts.ovl">{{ props.label }}</span>
  </div>
  <div :class="styles.group" role="group" :aria-labelledby="id"><slot /></div>
</template>
