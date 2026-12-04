<script setup lang="ts">
import { defaultNavbarContent } from '@orvain/utils';
import MarketingBar from '../NavbarParts/MarketingBar.vue';
import NavbarRoot from '../NavbarParts/NavbarRoot.vue';
import type { MarketingNavbarBlockProps } from '../NavbarParts/types';

/**
 * Marketing navbar, Refined: a white bar whose menus open as one shared panel with a caret, rows with a sliding highlight and a live preview.
 * The menus are the shared panel system of the navbar blocks; navigation follows the
 * WAI-ARIA disclosure pattern. Everything it says is the `content` prop.
 */
const props = withDefaults(defineProps<MarketingNavbarBlockProps>(), { content: () => defaultNavbarContent, images: () => ({}) });
const emit = defineEmits<{
  /** A link, menu row or result was chosen (its label). */
  navigate: [label: string];
  signedInChange: [signedIn: boolean];
}>();
</script>

<template>
  <NavbarRoot look="m0" :content="props.content" :images="props.images" :min-height="640">
    <MarketingBar look="refined" :default-signed-in="props.defaultSignedIn" @navigate="emit('navigate', $event)" @signed-in-change="emit('signedInChange', $event)" />
  </NavbarRoot>
</template>
