<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed } from 'vue';
import { clsx } from 'clsx';
import { KbdKey, type KbdKeyProps, type KbdKeySize, type KbdKeySurface } from '../KbdKey';
import styles from '@orvain/styles/components/KbdShortcutGroup/KbdShortcutGroup.module.css';


/** A key cap: a plain label string, or overrides (e.g. `arrow`) forwarded to `<KbdKey>`. */
export type KbdShortcutGroupKey = string | (Pick<KbdKeyProps, 'label' | 'arrow' | 'shadow'> & { 'aria-label'?: string });

export interface KbdShortcutGroupItem {
  /** Ordered key caps rendered for this shortcut, e.g. ["⌘", "K"] or `{ arrow: 'up', label: '', 'aria-label': 'Up arrow' }`. */
  keys: KbdShortcutGroupKey[];
  /** Text label describing what the shortcut does, e.g. "Open command menu".
   *  Omit it for a bare key combo (e.g. ⌘ ↵ inside a button). */
  label?: string;
}

function isArrowKey(key: KbdShortcutGroupKey): key is Exclude<KbdShortcutGroupKey, string> {
  return typeof key !== 'string';
}

export interface KbdShortcutGroupProps {
  /** Shortcut definitions rendered left-to-right as a footer bar. */
  items: KbdShortcutGroupItem[];
  /** Visual separator rendered between groups. Omit for no separator. */
  separator?: string;
  /** Key size, passed to every `<KbdKey>`. `md` (default) is the Figma 32px
   *  cap with 14px labels. Code only: `xs` (20px) and `2xs` (18px) make the
   *  keyboard-hint strip of a menu footer, with 12px muted labels. */
  size?: KbdKeySize;
  /** Quiet keys (no hairline, faint wash), passed to every `<KbdKey>`. Default false. */
  quiet?: boolean;
  /** The surface the strip sits on, passed to every `<KbdKey>`: `ink` for a dark
   *  surface (a primary button, a dark tooltip), see {@link KbdKeySurface}. Default `default`. */
  surface?: KbdKeySurface;
  /** Overrides forwarded to each inner `<KbdKey>` (they win over `size` / `quiet`).
   *  A `class` passed here lands on every key too (e.g. a block's key colours). */
  kbdProps?: Partial<KbdKeyProps>;
}

const props = withDefaults(defineProps<KbdShortcutGroupProps>(), { size: 'md', quiet: false, surface: 'default' });

const SIZE_CLASS: Record<KbdKeySize, string | undefined> = {
  md: undefined,
  xs: styles.sizeXs,
  '2xs': styles.size2xs,
};

const rootClass = computed(() => clsx(styles.root, SIZE_CLASS[props.size], props.surface === 'ink' && styles.surfaceInk));
const keyProps = computed<Partial<KbdKeyProps>>(() => ({ size: props.size, quiet: props.quiet, surface: props.surface, ...props.kbdProps }));
</script>

<template>
  <span :class="rootClass" data-kbd="">
    <template v-for="(item, itemIndex) in items" :key="`${item.label ?? ''}-${itemIndex}`">
      <span v-if="itemIndex > 0 && separator" :class="styles.separator" aria-hidden="true">{{ separator }}</span>
      <span :class="styles.item">
        <span :class="styles.keys">
          <KbdKey
            v-for="(key, keyIndex) in item.keys"
            :key="`${isArrowKey(key) ? (key.arrow ?? key.label) : key}-${keyIndex}`"
            v-bind="{ ...keyProps, ...(isArrowKey(key) ? key : { label: key }) }"
          />
        </span>
        <span v-if="item.label" :class="styles.label" @pointerenter="titleWhenCut">{{ item.label }}</span>
      </span>
    </template>
  </span>
</template>
