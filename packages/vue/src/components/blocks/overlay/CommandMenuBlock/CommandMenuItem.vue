<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { iconChevronRight } from '@orvain/icons';
import KbdKey from '../../../KbdKey/KbdKey.vue';
import { matchesQuery, nextId, useCommandMenu } from './commandMenuContext';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export type CommandMenuItemLayout = 'compact' | 'detailed';

/** Detailed-row media frame: grey 40px tile (Left Icon), round (Avatar) or unboxed (Brand / Company / Flag). */
/** `outlined` = white tile with a border (website "Create a new doc"). */
export type CommandMenuItemMediaShape = 'tile' | 'round' | 'plain' | 'outlined';

export interface CommandMenuItemProps {
  layout?: CommandMenuItemLayout;
  /** Frame around the modal icon (detailed rows). */
  modalIconShape?: CommandMenuItemMediaShape;
  title: string;
  /** Figma "(Sub-Label)" shown after the title. */
  subLabel?: string;
  description?: string;
  /** Figma in-row tags. */
  tags?: ReadonlyArray<string>;
  /** Extra search terms matched by the built-in filter (besides title and description). */
  keywords?: ReadonlyArray<string>;
  badge?: string;
  badgeVariant?: 'default' | 'success';
  showChevron?: boolean;
  shortcut?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<CommandMenuItemProps>(), {
  layout: 'compact',
  modalIconShape: 'tile',
  badgeVariant: 'default',
  showChevron: false,
  disabled: false,
});

/** `click` runs the command — on click, or Enter while the option is active. */
const emit = defineEmits<{
  (e: 'click'): void;
}>();

defineSlots<{
  /** Compact-row icon (React `icon`). */
  icon?(): unknown;
  /** Detailed-row tile icon (React `modalIcon`). */
  modalIcon?(): unknown;
  /** Free trailing content, e.g. an AvatarGroup (Figma avatar-group rows). */
  trailing?(): unknown;
  /** Glyph after the `badge` text (React `badgeIcon`). */
  badgeIcon?(): unknown;
}>();

// One option of the command list (role="option"). Not a Tab stop: focus stays
// in the search and the active option is exposed with aria-activedescendant.
const ctx = useCommandMenu();
const id = nextId('cm-option');

const isDetailed = computed(() => props.layout === 'detailed');
const hidden = computed(() => {
  if (!ctx?.filter.value) return false;
  const searchFields = [
    props.title,
    props.subLabel,
    props.description,
    ...(props.tags ?? []),
    ...(props.keywords ?? []),
  ];
  return !matchesQuery(ctx.query.value, searchFields);
});
const active = computed(() => ctx?.activeId.value === id);

const classes = computed(() =>
  clsx(
    styles.item,
    isDetailed.value ? styles.itemDetailed : styles.itemCompact,
  ),
);

const modalIconClass = computed(() =>
  clsx(
    styles.itemModalIcon,
    props.modalIconShape === 'round' && styles.itemModalIconRound,
    props.modalIconShape === 'plain' && styles.itemModalIconPlain,
    props.modalIconShape === 'outlined' && styles.itemModalIconOutlined,
  ),
);

function run() {
  if (props.disabled) return;
  emit('click');
  ctx?.onItemSelect();
}

function onMousemove() {
  if (ctx && !active.value && !props.disabled) ctx.setActiveId(id);
}
</script>

<template>
  <div
    :id="id"
    :class="classes"
    role="option"
    :aria-selected="active"
    :aria-disabled="disabled || undefined"
    tabindex="-1"
    :hidden="hidden"
    @click="run"
    @keydown.enter.space.prevent="run"
    @mousedown.prevent
    @mousemove="onMousemove"
  >
    <div v-if="isDetailed && $slots.modalIcon" :class="modalIconClass" aria-hidden="true">
      <slot name="modalIcon" />
    </div>
    <span v-if="!isDetailed && $slots.icon" :class="styles.itemIcon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <div :class="clsx(styles.itemText, isDetailed && description && styles.itemTextGap)">
      <span :class="styles.itemTitleRow">
        <span :class="clsx(styles.itemTitle, !isDetailed && styles.itemTitleRegular)">
          {{ title }}
        </span>
        <span v-if="subLabel" :class="styles.itemSubLabel">{{ subLabel }}</span>
      </span>
      <span v-if="description" :class="styles.itemDescription">
        {{ description }}
      </span>
    </div>
    <span v-if="tags && tags.length > 0" :class="styles.itemTags">
      <span v-for="tag in tags" :key="tag" :class="styles.itemTag">{{ tag }}</span>
    </span>
    <span
      v-if="badge"
      :class="clsx(styles.itemBadge, badgeVariant === 'success' && styles.itemBadgeSuccess)"
    >
      {{ badge }}
      <slot name="badgeIcon" />
    </span>
    <span v-if="$slots.trailing" :class="styles.itemTrailing">
      <slot name="trailing" />
    </span>
    <KbdKey v-if="shortcut" :label="shortcut" />
    <span v-if="showChevron" :class="styles.itemChevron" aria-hidden="true">
      <IconBase
        :icon="iconChevronRight"
        :size="16"
        :class="styles.itemChevronIcon"
      />
    </span>
  </div>
</template>
