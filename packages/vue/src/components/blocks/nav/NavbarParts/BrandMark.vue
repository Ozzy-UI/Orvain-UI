<script setup lang="ts">
import { computed } from 'vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The brand's mark: the supplied picture, or its initial. */
const env = useNavbarEnv();
const mark = computed(() => env.src(env.content.brand.image));
</script>

<template>
  <img v-if="mark" :src="mark" alt="" width="30" height="30" />
  <span v-else :class="styles.markFallback">{{ env.content.brand.name.charAt(0) }}</span>
</template>
