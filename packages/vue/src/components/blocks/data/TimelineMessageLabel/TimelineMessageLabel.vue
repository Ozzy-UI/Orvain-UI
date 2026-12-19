<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import Avatar from '../../../Avatar/Avatar.vue';
import type { PersonaId } from '../../../Avatar/personas';
import FileTypeIcon, { type FileTypeIconType } from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineArrowUpRightRound, iconTimelineHome } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/data/TimelineMessageLabel/TimelineMessageLabel.module.css';

/** `avatar`: a face + name. `icon`: a glyph or file icon + label. `primary` / `secondary`: plain text. `tag`: an @mention. `action`: a button or link pill. */
export type TimelineMessageLabelType = 'avatar' | 'icon' | 'primary' | 'secondary' | 'tag' | 'action';

export interface TimelineMessageLabelProps {
  /** Default `avatar`. */
  type?: TimelineMessageLabelType;
  /** The label text. */
  label: string;
  /** `avatar`: built-in persona photo. */
  persona?: PersonaId;
  /** `icon`: glyph before the label. Default the home glyph; `action`: leading glyph (none by default). */
  icon?: IconSource;
  /** `icon`: show a file type icon instead of a glyph (e.g. the uploaded file). */
  fileType?: FileTypeIconType;
  /** `action`: renders a link. */
  href?: string;
  /** `action`: trailing arrow (opens elsewhere). Default true. */
  external?: boolean;
}

withDefaults(defineProps<TimelineMessageLabelProps>(), {
  type: 'avatar',
  persona: undefined,
  icon: undefined,
  fileType: undefined,
  href: undefined,
  external: true,
});

defineSlots<{
  /** Overrides `label` with rich content. */
  label?(): unknown;
}>();

const emit = defineEmits<{
  /** `action`: the button / link was activated. */
  (e: 'click', event: MouseEvent): void;
}>();
</script>

<template>
  <span :class="clsx(styles.root, moduleClass(styles, type))">
    <Avatar v-if="type === 'avatar'" aria-hidden="true" :size="24" variant="image" :persona="persona" alt="" />
    <template v-if="type === 'icon'">
      <FileTypeIcon v-if="fileType" :type="fileType" :size="20" />
      <IconBase v-else :icon="icon ?? iconTimelineHome" :size="20" aria-hidden="true" />
    </template>
    <FlatButton
      v-if="type === 'action'"
      :href="href"
      :class="styles.actionButton"
      variant="secondary"
      intent="neutral"
      size="sm"
      pill
      :left-icon="false"
      :right-icon="false"
      @click="emit('click', $event)"
    >
      <template v-if="icon" #swapLeftIcon><IconBase :icon="icon" :size="16" /></template>
      <slot name="label">{{ label }}</slot>
      <template v-if="external" #swapRightIcon><IconBase :icon="iconTimelineArrowUpRightRound" :size="16" /></template>
    </FlatButton>
    <span v-else><slot name="label">{{ label }}</slot></span>
  </span>
</template>
