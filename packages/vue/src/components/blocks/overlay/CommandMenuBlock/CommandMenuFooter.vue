<script setup lang="ts">
import KbdKey from '../../../KbdKey/KbdKey.vue';
import type { KbdKeyArrow } from '../../../KbdKey/KbdKey.vue';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuFooterHint {
  /** Key caps, in order. "ArrowLeft" / "ArrowRight" / "ArrowUp" / "ArrowDown"
   *  render an icon-only chevron cap; any other string is the cap label ("⌘", "Esc"). */
  keys: ReadonlyArray<string>;
  label: string;
  /** Renders the key caps as buttons that emit `keyClick` (the website's
   *  ‹ › Navigate pair). */
  interactive?: boolean;
  /** Accessible names of the cap buttons, in key order. Defaults to
   *  "<label> back" / "<label> forward" for ← / → and "<key> <label>" otherwise. */
  keyLabels?: ReadonlyArray<string>;
}

export interface CommandMenuFooterProps {
  /** Keyboard hints — each keeps its key caps and label together when wrapping. */
  hints?: ReadonlyArray<CommandMenuFooterHint>;
}

withDefaults(defineProps<CommandMenuFooterProps>(), {
  hints: () => [],
});

const emit = defineEmits<{
  /** Click on a cap of an `interactive` hint. */
  keyClick: [key: string, hint: CommandMenuFooterHint];
}>();

defineSlots<{
  /** End of the bar — Figma layouts "Actions + Help link" (a LinkButton) and
   *  "Shortcut + Action button" (a FlatButton). */
  trailing?(): unknown;
}>();

// Keyboard hints bar (Figma: #F2F2F2, 56px, 32px key caps). Hints are static
// unless marked `interactive`.
const ARROWS: Record<string, { arrow: KbdKeyArrow; name: string }> = {
  ArrowLeft: { arrow: 'left', name: 'Left arrow' },
  ArrowRight: { arrow: 'right', name: 'Right arrow' },
  ArrowUp: { arrow: 'up', name: 'Up arrow' },
  ArrowDown: { arrow: 'down', name: 'Down arrow' },
};

const ARROW_WORDS: Record<string, string> = {
  ArrowLeft: 'back',
  ArrowRight: 'forward',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

const keyName = (hint: CommandMenuFooterHint, key: string, k: number) =>
  hint.keyLabels?.[k] ?? (ARROW_WORDS[key] ? `${hint.label} ${ARROW_WORDS[key]}` : `${key} ${hint.label}`);
</script>

<template>
  <div :class="styles.footer">
    <span v-for="(hint, i) in hints" :key="`${hint.label}-${i}`" :class="styles.hint">
      <template v-for="(key, k) in hint.keys" :key="k">
        <KbdKey
          v-if="hint.interactive"
          interactive
          :arrow="ARROWS[key]?.arrow"
          :label="ARROWS[key] ? '' : key"
          :aria-label="keyName(hint, key, k)"
          @click="emit('keyClick', key, hint)"
        />
        <KbdKey
          v-else-if="ARROWS[key]"
          :arrow="ARROWS[key]!.arrow"
          label=""
          :aria-label="ARROWS[key]!.name"
        />
        <KbdKey v-else :label="key" />
      </template>
      <span :class="styles.footerLabel">{{ hint.label }}</span>
    </span>
    <div v-if="$slots.trailing" :class="styles.footerTrailing">
      <slot name="trailing" />
    </div>
  </div>
</template>
