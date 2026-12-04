<script setup lang="ts">
import KbdShortcutGroup from '../KbdShortcutGroup/KbdShortcutGroup.vue';
import type { KbdShortcutGroupItem } from '../KbdShortcutGroup/KbdShortcutGroup.vue';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuFooterProps {
  /** Hints on the left ("↑ ↓ Navigate", "↵ Open"). */
  hints?: readonly KbdShortcutGroupItem[];
  /** Hints pushed to the right ("esc Close"). */
  endHints?: readonly KbdShortcutGroupItem[];
}

withDefaults(defineProps<CommandMenuFooterProps>(), { hints: () => [], endHints: () => [] });

defineSlots<{
  /** More content after the left hints. */
  default?(): unknown;
}>();
</script>

<template>
  <div :class="styles.footer" aria-hidden="true">
    <KbdShortcutGroup v-if="hints.length" :class="styles.hints" size="xs" quiet :items="[...hints]" />
    <slot />
    <template v-if="endHints.length">
      <span :class="styles.footerSpacer" />
      <KbdShortcutGroup :class="styles.hints" size="xs" quiet :items="[...endHints]" />
    </template>
  </div>
</template>
