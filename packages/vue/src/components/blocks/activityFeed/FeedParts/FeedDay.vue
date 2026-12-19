<script setup lang="ts">
import { useId } from 'vue';
import DayLabel from './DayLabel.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

/** A day of the feed: its DayLabel and its rows. Internal to the activity feed blocks. */
const props = defineProps<{ label: string }>();
defineSlots<{ default(): unknown }>();
const id = useId();
</script>

<template>
  <div :class="styles.day">
    <DayLabel :id="id" :label="props.label" />
  </div>
  <div :class="styles.group" role="group" :aria-labelledby="id"><slot /></div>
</template>
