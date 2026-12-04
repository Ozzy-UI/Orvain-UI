<script setup lang="ts">
import { clsx } from 'clsx';
import { iconInfoCircle } from '@orvain/icons';
import IconBase from '../components/Icon/IconBase.vue';
import styles from '@orvain/styles/internal/DialogFooter.module.css';

/** The one footer of Modal and Drawer (internal). */
export interface DialogFooterProps {
  /** Show the start row (start slot or note). */
  typed?: boolean;
  /** Show the note row (Figma Type=Information) inside the start. */
  hasNote?: boolean;
  /** Show the actions group. */
  hasActions?: boolean;
  /** 'fit' (buttons hug their label) or 'stretch' (they share the width). */
  layout?: 'fit' | 'stretch';
  /** The 1px top rule (Modal); Drawer has none. */
  rule?: boolean;
  /** On a phone, start content takes its own row above the actions (Modal). */
  stack?: boolean;
  /** 'status': the status dialog footer (auto height, hairline border, buttons left as passed). */
  look?: 'default' | 'status';
  /** In a Modal sheet: the status footer's phone paddings and full-width actions. */
  sheet?: boolean;
}

withDefaults(defineProps<DialogFooterProps>(), {
  typed: false,
  hasNote: false,
  hasActions: false,
  layout: 'fit',
  rule: false,
  stack: false,
  look: 'default',
  sheet: false,
});

defineSlots<{
  /** Note text next to the info glyph. */
  note?(): unknown;
  /** Start content. */
  start?(): unknown;
  /** The action buttons. */
  actions?(): unknown;
}>();
</script>

<template>
  <footer
    :class="clsx(
      styles.root,
      rule && styles.rule,
      typed && styles.typed,
      layout === 'stretch' && styles.stretch,
      stack && styles.stack,
      look === 'status' && styles.status,
    )"
    :data-sheet="sheet ? '' : undefined"
    data-part="footer"
  >
    <div v-if="typed" :class="styles.start" data-part="footer-start">
      <span v-if="hasNote" :class="styles.note">
        <IconBase :icon="iconInfoCircle" :size="16" :class="styles.noteIcon" />
        <slot name="note" />
      </span>
      <slot name="start" />
    </div>
    <div v-if="hasActions" :class="styles.actions" data-part="footer-actions"><slot name="actions" /></div>
  </footer>
</template>
