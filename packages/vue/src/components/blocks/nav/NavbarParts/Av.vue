<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** A round picture of a person, or their initial when no picture was supplied. */
const props = defineProps<{ image?: string | undefined; name: string; size?: 'sm' | 'lg' | undefined }>();
const env = useNavbarEnv();
const url = computed(() => env.src(props.image));
</script>

<template>
  <span :class="clsx(styles.av, props.size && styles[props.size])">
    <img v-if="url" :src="url" alt="" />
    <span v-else :class="styles.initial">{{ props.name.trim().charAt(0).toUpperCase() }}</span>
  </span>
</template>
