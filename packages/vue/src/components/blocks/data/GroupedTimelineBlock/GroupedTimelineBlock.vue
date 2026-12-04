<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import FileTypeIcon, { type FileTypeIconType } from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineCheck, iconTimelineSearch } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/data/GroupedTimelineBlock/GroupedTimelineBlock.module.css';

/* The logo slot holds an outline standing in for the glyph Figma fills, so it
   draws 0.25px heavier than the default line (on the 24-unit grid: 1.875 =
   1.25px at 16px, 1.75 = 1.75px at 24px). */
const LOGO_STROKE_16 = 1.875;
const LOGO_STROKE_24 = 1.75;

/** Figma "Content" axis. */
export type GroupedTimelineBlockContent = 'tooltip' | 'card' | 'list' | 'caption';
/** A piece of quoted text; `{ mention }` renders a brand-blue @mention. */
export type TimelineQuotePart = string | { mention: string };

export interface GroupedTimelineBlockProps {
  /** Figma "Content". Default `tooltip`. */
  content?: GroupedTimelineBlockContent;
  /** Figma "Visible Container" (tooltip and card): a bordered bubble with a tail
   *  (tooltip) or 20px padding (card). Default false. */
  container?: boolean;
  /** Primary label (Figma "Primary Label"). The `labels` slot replaces the label row. */
  label?: string;
  /** Secondary label next to it (Figma "Sub-Label"). */
  subLabel?: string;
  /** File layer text (tooltip / list). The file layer shows when this is set. */
  fileLabel?: string;
  /** Green checkmark before the file icon (Figma "Checkmark"). Default true. */
  checked?: boolean;
  /** File type icon (Figma "File Type Icon"). Default `PDF`; `null` hides it. */
  fileType?: FileTypeIconType | null;
  /** Logo glyph after the file icon (Figma "Logos"). None by default. */
  logo?: IconSource;
  /** Body text. */
  description?: string;
  /** Quote box (Figma "Tagged Label", content `caption`). */
  quote?: TimelineQuotePart[];
  /** Tooltip: label of the blue button; card: accessible name of the search action.
   *  The action renders when this is set. */
  actionLabel?: string;
}

const props = withDefaults(defineProps<GroupedTimelineBlockProps>(), {
  content: 'tooltip',
  container: false,
  label: undefined,
  subLabel: undefined,
  fileLabel: undefined,
  checked: true,
  fileType: 'PDF',
  logo: undefined,
  description: undefined,
  quote: undefined,
  actionLabel: undefined,
});

const emit = defineEmits<{
  /** The tooltip button / card search action was activated. */
  (e: 'action', event: MouseEvent): void;
}>();

defineSlots<{
  /** Replaces the label row (e.g. a sentence of TimelineMessageLabel items). */
  labels?(): unknown;
  /** Overrides `label` with rich content. */
  label?(): unknown;
  /** Overrides `subLabel` with rich content. */
  subLabel?(): unknown;
  /** Overrides `fileLabel` with rich content. */
  fileLabel?(): unknown;
  /** Overrides `description` with rich content. */
  description?(): unknown;
}>();

const slots = useSlots();
const big = computed(() => props.content === 'list');
const hasLabels = computed(
  () => !!slots.labels || !!slots.label || !!slots.subLabel || props.label != null || props.subLabel != null,
);
</script>

<!-- Figma "Content Block for v2 Timeline" (7243:2396 and 7237:3692). -->
<template>
  <div :class="clsx(styles.root, styles[content], container && styles.container)">
    <template v-if="content === 'card'">
      <div :class="styles.header">
        <div :class="styles.labels">
          <IconBase v-if="checked" :icon="iconTimelineCheck" :size="16" :class="styles.check" color="var(--orvain-color-success-border-focused)" aria-hidden="true" />
          <FileTypeIcon v-if="fileType" :type="fileType" :size="18" :class="styles.fileIcon" />
          <IconBase v-if="logo" :icon="logo" :size="16" :stroke-width="LOGO_STROKE_16" aria-hidden="true" />
          <slot name="labels">
            <span v-if="label != null || $slots.label" :class="styles.label"><slot name="label">{{ label }}</slot></span>
            <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
          </slot>
        </div>
        <IconButton
          v-if="actionLabel"
          look="tertiary"
          intent="brand"
          size="2xs"
          :aria-label="actionLabel"
          :class="styles.iconButton"
          @click="(e: MouseEvent) => emit('action', e)"
        >
          <IconBase :icon="iconTimelineSearch" :size="24" />
        </IconButton>
      </div>
      <p v-if="description != null || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p>
    </template>

    <template v-else-if="content === 'list'">
      <div :class="styles.fileLayer">
        <IconBase v-if="checked" :icon="iconTimelineCheck" :size="big ? 20 : 16" :class="styles.check" color="var(--orvain-color-success-border-focused)" aria-hidden="true" />
        <FileTypeIcon v-if="fileType" :type="fileType" :size="big ? 24 : 18" :class="styles.fileIcon" />
        <IconBase v-if="logo" :icon="logo" :size="big ? 24 : 16" :stroke-width="big ? LOGO_STROKE_24 : LOGO_STROKE_16" aria-hidden="true" />
        <span :class="styles.fileLabel"><slot v-if="fileLabel != null || $slots.fileLabel" name="fileLabel">{{ fileLabel }}</slot><slot v-else name="label">{{ label }}</slot></span>
      </div>
      <p v-if="description != null || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p>
    </template>

    <template v-else-if="content === 'caption'">
      <div v-if="hasLabels" :class="styles.labels">
        <slot name="labels">
          <span v-if="label != null || $slots.label" :class="styles.label"><slot name="label">{{ label }}</slot></span>
          <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
        </slot>
      </div>
      <p v-if="description != null || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p>
      <blockquote v-if="quote?.length" :class="styles.quote">
        <Text :size="14" weight="medium" tone="secondary" :leading="1.4" :class="styles.quoteText"><template v-for="(part, i) in quote" :key="i"><template v-if="typeof part === 'string'">{{ part }}</template><span v-else :class="styles.mention">{{ part.mention }}</span></template></Text>
      </blockquote>
    </template>

    <div v-else :class="styles.bubble">
      <div :class="styles.header">
        <div :class="styles.labels">
          <slot name="labels">
            <span v-if="label != null || $slots.label" :class="styles.label"><slot name="label">{{ label }}</slot></span>
            <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
          </slot>
        </div>
        <FlatButton
          v-if="actionLabel"
          depth="raised"
          :class="styles.button"
          variant="primary"
          intent="brand"
          size="xs"
          :left-icon="false"
          :right-icon="false"
          @click="emit('action', $event)"
        >
          {{ actionLabel }}
        </FlatButton>
      </div>
      <div v-if="fileLabel != null || $slots.fileLabel" :class="styles.fileLayer">
        <IconBase v-if="checked" :icon="iconTimelineCheck" :size="16" :class="styles.check" color="var(--orvain-color-success-border-focused)" aria-hidden="true" />
        <FileTypeIcon v-if="fileType" :type="fileType" :size="18" :class="styles.fileIcon" />
        <IconBase v-if="logo" :icon="logo" :size="16" :stroke-width="LOGO_STROKE_16" aria-hidden="true" />
        <span :class="styles.fileLabel"><slot name="fileLabel">{{ fileLabel }}</slot></span>
      </div>
      <p v-if="description != null || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p>
    </div>
  </div>
</template>
