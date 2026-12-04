<script lang="ts">
import type { TaPerson } from '@orvain/utils';
import type { AvatarProps } from '../../../Avatar';

export type FaceSize = 20 | 24 | 28 | 32;
export interface FaceProps {
  person: Pick<TaPerson, 'name' | 'photo' | 'tone' | 'online'>;
  size?: FaceSize;
  presence?: boolean;
  flip?: string;
}

/** The soft Avatar for a person: their photo or first letter, with the online dot when `presence`. */
export function faceAvatar(person: FaceProps['person'], presence = true): AvatarProps {
  return {
    variant: 'soft',
    ...(person.photo ? { src: person.photo } : {}),
    alt: '',
    initials: person.name.charAt(0),
    ...(presence && person.online ? { presence: 'online' as const } : {}),
  };
}
</script>

<script setup lang="ts">
import Avatar from '../../../Avatar/Avatar.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';

/** A person's face: a soft Avatar, with the presence dot when `presence`. Decoration: the row names the person. */
withDefaults(defineProps<FaceProps>(), { size: 28, presence: true, flip: undefined });
</script>

<template>
  <Avatar v-bind="faceAvatar(person, presence)" :size="size" :class="styles.face" :data-flip="flip" aria-hidden="true" />
</template>
