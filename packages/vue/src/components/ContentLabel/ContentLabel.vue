<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import Text from '../Text/Text.vue';
import IconButton from '../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** What the leading visual is: a company logo or a brand mark. Both sit in a 40 square. */
export type ContentLabelType = 'brand' | 'company';

/** One trailing 40px round icon button of the interactive row (more, open). */
export interface ContentLabelAction {
  /** Passed back with the `action` emit. */
  id: string;
  /** The icon of the button. */
  icon: IconSource;
  /** Accessible name of the icon-only button. */
  label: string;
}

export interface ContentLabelProps {
  /** What the leading visual is. Default `brand`. */
  type?: ContentLabelType;
  /** Primary label text. */
  label: string;
  /** A second line under the label. Left out, the row is the label alone. */
  description?: string;
  /**
   * The row looks like a menu row (12 padding, 16 radius, surface-softer on hover and
   * keyboard focus) and carries `actions`. Default `false`: the label stays a plain, unpadded line.
   */
  interactive?: boolean;
  /** Trailing 40px round icon buttons. Clicks emit `action`. */
  actions?: ContentLabelAction[];
}

withDefaults(defineProps<ContentLabelProps>(), {
  type: 'brand',
  description: undefined,
  interactive: false,
  actions: undefined,
});

const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  (e: 'action', id: string): void;
}>();

defineSlots<{
  /** The leading visual: a logo, an Icon Tile, an image. Drawn in a 40 square. */
  leadingVisual?: () => unknown;
}>();
</script>

<template>
  <div
    :class="clsx(styles.root, interactive && styles.interactive)"
    :data-type="type"
    role="group"
    :aria-label="ariaLabel ?? label"
  >
    <span v-if="$slots.leadingVisual" :class="styles.plainVisual" aria-hidden="true">
      <slot name="leadingVisual" />
    </span>

    <div :class="styles.content">
      <div :class="styles.text">
        <Text :size="14" weight="medium" truncate full-text-on-hover :class="styles.label">{{ label }}</Text>
        <Text v-if="description" :size="14" tone="secondary" :class="styles.description">{{ description }}</Text>
      </div>
    </div>

    <div v-if="actions && actions.length" :class="styles.actions">
      <IconButton
        v-for="action in actions"
        :key="action.id"
        :icon="action.icon"
        :size="40"
        shape="round"
        look="secondary"
        type="button"
        :aria-label="action.label"
        :data-action="action.id"
        @click="emit('action', action.id)"
      />
    </div>
  </div>
</template>
