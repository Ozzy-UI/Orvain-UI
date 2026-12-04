<script setup lang="ts">
import Logo from '../../../Asset/Logo.vue';

/** The Orvain logo on the shared Logo tile (44px, or 30px when `small`). */
const props = withDefaults(defineProps<{ small?: boolean }>(), { small: false });
</script>

<template>
  <Logo name="orvain" appearance="tile" tile-tone="light" :tile-size="props.small ? 'md' : '2xl'" aria-hidden="true" />
</template>
