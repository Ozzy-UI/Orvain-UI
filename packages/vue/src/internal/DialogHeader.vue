<script setup lang="ts">
import CloseButton from './CloseButton.vue';
import styles from '@orvain/styles/internal/DialogHeader.module.css';

/** The one header of Modal and Drawer (internal). */
export interface DialogHeaderProps {
  /** Renders the ×; the owner listens to `close`. */
  closable?: boolean;
  /** Whether the lead slot has content. */
  hasLead?: boolean;
  hasContext?: boolean;
  hasTitle?: boolean;
  hasDescription?: boolean;
  hasActions?: boolean;
  titleId?: string;
  descId?: string;
  /** 'center': lead above a centred text column, × pinned to the corner. */
  align?: 'left' | 'center';
  /** Ruled variant, a hairline rule under the row: 'md' / 'sm' (Modal Header) or 'drawer' (Drawer Header). */
  ruled?: 'md' | 'sm' | 'drawer';
  /** With ruled="drawer": top-align the lead and actions (title + description). */
  top?: boolean;
  /** Class for the × (the owner positions it). */
  closeClass?: string;
}

withDefaults(defineProps<DialogHeaderProps>(), {
  closable: false,
  hasLead: false,
  hasContext: false,
  hasTitle: true,
  hasDescription: false,
  hasActions: false,
  titleId: undefined,
  descId: undefined,
  align: 'left',
  ruled: undefined,
  top: false,
  closeClass: undefined,
});

defineEmits<{ (e: 'close'): void }>();

defineSlots<{
  lead?(): unknown;
  context?(): unknown;
  title?(): unknown;
  description?(): unknown;
  actions?(): unknown;
}>();
</script>

<template>
  <header
    :class="styles.header"
    data-part="header"
    :data-align="align === 'center' ? 'center' : undefined"
    :data-ruled="ruled"
    :data-top="top ? '' : undefined"
    :data-lead="hasLead ? '' : undefined"
  >
    <slot name="lead" />
    <div :class="styles.text">
      <p v-if="hasContext" :class="styles.context"><slot name="context" /></p>
      <h2 v-if="hasTitle" :id="titleId" :class="styles.title" data-part="title"><slot name="title" /></h2>
      <p v-if="hasDescription" :id="descId" :class="styles.desc" data-part="description"><slot name="description" /></p>
    </div>
    <div v-if="hasActions" :class="styles.actions">
      <slot name="actions" />
      <CloseButton
        v-if="closable"
        :class="[styles.closeBtn, closeClass]"
        :size="ruled ? '2xs' : 'xs'"
        :glyph="16"
        data-dialog-close=""
        @click="$emit('close')"
      />
    </div>
    <CloseButton
      v-else-if="closable"
      :class="[styles.closeBtn, closeClass]"
      :size="ruled ? '2xs' : 'xs'"
      :glyph="16"
      data-dialog-close=""
      @click="$emit('close')"
    />
  </header>
</template>
