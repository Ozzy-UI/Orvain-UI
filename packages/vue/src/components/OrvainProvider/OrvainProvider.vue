<script setup lang="ts">
import { computed, provide } from 'vue';
import type { OrvainMessages } from '@orvain/utils';
import { messagesKey } from '../../internal/useMessages';

export interface OrvainProviderProps {
  /**
   * The words the components use for their own interface: close buttons, page
   * controls, screen-reader names, empty and loading states. Pass a full set
   * (`orvainMessagesFr`, `orvainMessagesAr`) or only the keys you change; any
   * key left out stays English. A prop set on a component still wins.
   */
  messages?: Partial<OrvainMessages>;
}

/**
 * Sets the interface language for every Orvain component inside it. Text
 * direction is not changed: set `dir="rtl"` on the page (or a wrapper) for Arabic.
 */
const props = defineProps<OrvainProviderProps>();

defineSlots<{
  /** The part of the app that uses this language. */
  default?: () => unknown;
}>();

provide(messagesKey, computed(() => props.messages));
</script>

<template>
  <slot />
</template>
