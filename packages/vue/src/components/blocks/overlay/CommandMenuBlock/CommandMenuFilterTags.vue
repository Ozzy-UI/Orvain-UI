<script setup lang="ts">
import { clsx } from 'clsx';
import { FilterIcon, SettingsIcon } from './CommandMenuFigmaIcons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { slotHasContent } from '../../../../internal/slotContent';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuTag {
  key: string;
  label: string;
  active?: boolean;
}

export type CommandMenuFilterTagsVariant = 'default' | 'muted';

export interface CommandMenuFilterTagsProps {
  tags: CommandMenuTag[];
  variant?: CommandMenuFilterTagsVariant;
  showFilterButton?: boolean;
  showSettingsButton?: boolean;
}

withDefaults(defineProps<CommandMenuFilterTagsProps>(), {
  variant: 'default',
  showFilterButton: true,
  showSettingsButton: true,
});

const emit = defineEmits<{
  (e: 'tagClick', key: string): void;
  (e: 'filterClick'): void;
  (e: 'settingsClick'): void;
}>();

const slots = defineSlots<{
  /** Leading glyph of a tag (React `tags[].icon`). A tag the slot renders
   *  nothing for gets no icon. */
  icon?(props: { tag: CommandMenuTag }): unknown;
}>();
</script>

<template>
  <div :class="styles.tagFilterRow">
    <!-- Toggle buttons: aria-pressed exposes the active filter. -->
    <FlatButton
      v-for="tag in tags"
      :key="tag.key"
      :class="clsx(styles.tag, variant === 'muted' && !tag.active && styles.tagMuted)"
      :variant="tag.active ? 'primary' : variant === 'muted' ? 'tertiary' : 'secondary'"
      intent="neutral"
      size="2xs"
      :left-icon="false"
      :right-icon="false"
      :aria-pressed="!!tag.active"
      @click="emit('tagClick', tag.key)"
    >
      <template v-if="slotHasContent(slots.icon, { tag })" #swapLeftIcon><span :class="styles.tagIcon"><slot name="icon" :tag="tag" /></span></template>
      {{ tag.label }}
    </FlatButton>
    <div v-if="showFilterButton || showSettingsButton" :class="styles.tagFilterActions">
      <div :class="styles.tagFilterBlur" aria-hidden="true" />
      <FlatButton
        v-if="showFilterButton"
        :class="styles.tagFilterBtn"
        variant="secondary"
        intent="neutral"
        size="xs"
        pill
        icon-only
        label="Filter"
        :style="{ zIndex: 3 }"
        @click="emit('filterClick')"
      >
        <template #swapSoloIcon><FilterIcon /></template>
      </FlatButton>
      <FlatButton
        v-if="showSettingsButton"
        :class="styles.tagFilterBtn"
        variant="secondary"
        intent="neutral"
        size="xs"
        pill
        icon-only
        label="Settings"
        :style="{ zIndex: 2 }"
        @click="emit('settingsClick')"
      >
        <template #swapSoloIcon><SettingsIcon /></template>
      </FlatButton>
    </div>
  </div>
</template>
