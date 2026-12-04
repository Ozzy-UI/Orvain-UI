<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import Avatar from '../../../Avatar/Avatar.vue';
import type { PersonaId } from '../../../Avatar/personas';
import type { AvatarVariant } from '../../../Avatar/Avatar.vue';
import FileTypeIcon, { type FileTypeIconType } from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineArrowUpRightRound, iconTimelineHome } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/data/TimelineMessageLabel/TimelineMessageLabel.module.css';

/** Figma "Type" axis of Message Label Items. */
export type TimelineMessageLabelType = 'avatar' | 'icon' | 'primary' | 'secondary' | 'tag' | 'action';
/** Figma "Size" axis: `md` = Label/Large (16), `sm` = Label/Medium (14). */
export type TimelineMessageLabelSize = 'md' | 'sm';

export interface TimelineMessageLabelProps {
  /** Figma "Type". Default `avatar` (the Figma default variant). */
  type?: TimelineMessageLabelType;
  /** Figma "Size". Default `md`. */
  size?: TimelineMessageLabelSize;
  /** The label text (Figma "Label" / "@Label"). */
  label: string;
  /** `avatar`: built-in persona photo. */
  persona?: PersonaId;
  /** `avatar`: image source (overrides the persona photo). */
  avatarSrc?: string;
  /** `avatar`: show the verified and online badges, as drawn. Default true. */
  avatarBadges?: boolean;
  /** `avatar`: show the verified badge (with `avatarBadges`). Default true;
   *  false keeps only the online dot. */
  avatarVerified?: boolean;
  /** `avatar`: Avatar style. Default `image`; `memoji` is cropped to the face. */
  avatarVariant?: AvatarVariant;
  /** `avatar`: disc colour behind a memoji / cut-out (any CSS colour). */
  avatarBg?: string;
  /** `icon`: glyph before the label. Default the Figma home glyph; `action`: leading glyph (none by default). */
  icon?: IconSource;
  /** `icon`: show a file type icon instead of a glyph (e.g. the uploaded file). */
  fileType?: FileTypeIconType;
  /** `action`: renders a link. */
  href?: string;
  /** `action`: trailing ↗ arrow (opens elsewhere). Default true. */
  external?: boolean;
}

withDefaults(defineProps<TimelineMessageLabelProps>(), {
  type: 'avatar',
  size: 'md',
  persona: undefined,
  avatarSrc: undefined,
  avatarBadges: true,
  avatarVerified: true,
  avatarVariant: 'image',
  avatarBg: undefined,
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

<!-- Figma "Message Label Items {1.0]" (7243:2473). -->
<template>
  <span :class="clsx(styles.root, styles[size], moduleClass(styles, type), type === 'avatar' && avatarVariant === 'memoji' && styles.memoji)">
    <Avatar
      v-if="type === 'avatar'"
      aria-hidden="true"
      :size="24"
      :variant="avatarVariant"
      :persona="persona"
      :src="avatarSrc"
      :style="avatarBg ? { '--avatar-bg': avatarBg } : undefined"
      alt=""
      :show-verified-badge="avatarBadges && avatarVerified"
      :show-online-status="avatarBadges"
    />
    <template v-if="type === 'icon'">
      <FileTypeIcon v-if="fileType" :type="fileType" :size="20" />
      <IconBase v-else :icon="icon ?? iconTimelineHome" :size="20" aria-hidden="true" />
    </template>
    <FlatButton
      v-if="type === 'action'"
      depth="raised"
      :href="href"
      :class="styles.actionButton"
      variant="secondary"
      intent="neutral"
      size="sm"
      :left-icon="false"
      :right-icon="false"
      @click="emit('click', $event)"
    >
      <template v-if="icon" #swapLeftIcon><IconBase :icon="icon" :size="16" /></template>
      <slot name="label">{{ label }}</slot>
      <template v-if="external" #swapRightIcon><IconBase :icon="iconTimelineArrowUpRightRound" :size="16" :class="styles.arrow" /></template>
    </FlatButton>
    <span v-else><slot name="label">{{ label }}</slot></span>
  </span>
</template>
