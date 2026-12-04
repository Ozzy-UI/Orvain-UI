<script setup lang="ts">
import { clsx } from 'clsx';
import type { IllustrationName } from '@orvain/assets';
import Illustration from '../../../Illustration/Illustration.vue';
import styles from '@orvain/styles/components/blocks/state/EmptyState/EmptyState.module.css';

export type EmptyStateTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error';

export interface EmptyStateProps {
  /** Title heading. */
  title: string;
  /** Supporting description. */
  description?: string | undefined;
  tone?: EmptyStateTone | undefined;
  /** Compact layout for use inside a Card/section. */
  compact?: boolean | undefined;
  /** For the empty result of a list inside a menu or listbox: a tight column at
   *  menu sizes, the title as bold text rather than a heading. Pass
   *  `illustration: false`; the `icon` slot holds a small visual (a few faces). */
  inline?: boolean | undefined;
  /** For the empty result of a filtered list: one centred sentence with the
   *  way out inline. The `title` slot holds the whole sentence (a `<b>` in it
   *  takes the primary ink); pass `illustration: false`. `hidden` hides it. */
  line?: boolean | undefined;
  /**
   * Empty-state illustration shown when the `icon` slot is empty. Each
   * block has its matching artwork by default (here `orders-filled-floor`); pass
   * another registry key to swap it, or `false` for none. Loaded lazily.
   */
  illustration?: IllustrationName | false;
}

const props = withDefaults(defineProps<EmptyStateProps>(), {
  tone: 'neutral',
  compact: false,
  inline: false,
  line: false,
  illustration: () => 'orders-filled-floor' as const,
});

defineSlots<{
  /** Leading visual — icon, emoji, illustration. Mirrors the React `icon` prop. */
  icon?(): unknown;
  /** CTA row — typically one or two Buttons. Mirrors the React `actions` prop. */
  actions?(): unknown;
  /** Optional secondary footer (e.g. "Learn more →"). Mirrors the React `footer` prop. */
  footer?(): unknown;
  /** Replaces `title` inside the level-3 heading (a paragraph when `inline` or `line`). */
  title?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
}>();
</script>

<template>
  <div :class="clsx(styles.root, styles[`tone-${props.tone}`], props.compact && styles.compact, props.inline && styles.inline, props.line && styles.line)">
    <div v-if="$slots.icon || props.illustration" :class="styles.icon">
      <slot name="icon">
        <Illustration v-if="props.illustration" :name="props.illustration" />
      </slot>
    </div>
    <div :class="styles.copy">
      <component :is="props.inline || props.line ? 'p' : 'h3'" :class="styles.title"><slot name="title">{{ title }}</slot></component>
      <p v-if="description != null || $slots.description" :class="styles.desc"><slot name="description">{{ description }}</slot></p>
    </div>
    <div v-if="$slots.actions" :class="styles.actions"><slot name="actions" /></div>
    <div v-if="$slots.footer" :class="styles.footer"><slot name="footer" /></div>
  </div>
</template>
