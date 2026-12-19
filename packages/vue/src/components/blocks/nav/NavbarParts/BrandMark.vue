<script setup lang="ts">
import { computed } from 'vue';
import { useNavbarEnv } from './context';
import Avatar from '../../../Avatar/Avatar.vue';

/** The brand's mark: the supplied picture, or its initial. */
const env = useNavbarEnv();
const mark = computed(() => env.src(env.content.brand.image));
</script>

<template>
  <img v-if="mark" :src="mark" alt="" width="30" height="30" />
  <Avatar v-else :size="28" variant="text" :name="env.content.brand.name" />
</template>
