<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { KbdKey, type KbdKeyProps } from '../KbdKey';
import styles from '@orvain/styles/components/KbdShortcutGroup/KbdShortcutGroup.module.css';


/** A key cap: a plain label string, or overrides (e.g. `arrow`) forwarded to `<KbdKey>`. */
export type KbdShortcutGroupKey = string | (Pick<KbdKeyProps, 'label' | 'arrow' | 'shadow'> & { 'aria-label'?: string });

export interface KbdShortcutGroupItem {
  /** Ordered key caps rendered for this shortcut, e.g. ["⌘", "K"] or `{ arrow: 'up', label: '', 'aria-label': 'Up arrow' }`. */
  keys: KbdShortcutGroupKey[];
  /** Text label describing what the shortcut does, e.g. "Open command menu". */
  label: string;
}

function isArrowKey(key: KbdShortcutGroupKey): key is Exclude<KbdShortcutGroupKey, string> {
  return typeof key !== 'string';
}

export interface KbdShortcutGroupProps {
  /** Shortcut definitions rendered left-to-right as a footer bar. */
  items: KbdShortcutGroupItem[];
  /** Visual separator rendered between groups. Omit for no separator. */
  separator?: string;
  /** Overrides forwarded to each inner `<KbdKey>`. */
  kbdProps?: Partial<KbdKeyProps>;
}

defineProps<KbdShortcutGroupProps>();

const rootClass = computed(() => clsx(styles.root));
</script>

<template>
  <div :class="rootClass">
    <template v-for="(item, itemIndex) in items" :key="`${item.label}-${itemIndex}`">
      <span v-if="itemIndex > 0 && separator" :class="styles.separator" aria-hidden="true">{{ separator }}</span>
      <div :class="styles.item">
        <span :class="styles.keys">
          <KbdKey
            v-for="(key, keyIndex) in item.keys"
            :key="`${isArrowKey(key) ? (key.arrow ?? key.label) : key}-${keyIndex}`"
            v-bind="{ ...kbdProps, ...(isArrowKey(key) ? key : { label: key }) }"
          />
        </span>
        <span :class="styles.label">{{ item.label }}</span>
      </div>
    </template>
  </div>
</template>
