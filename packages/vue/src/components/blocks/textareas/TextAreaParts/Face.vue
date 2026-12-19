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

/** Two letters for the face: first and last initial of a name, or the first two letters of a single word. */
const twoLetters = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? `${w[0]![0]}${w[w.length - 1]![0]}` : (w[0] ?? '').slice(0, 2)).toUpperCase();
};

/** The soft Avatar for a person: their photo or first letter, with the online dot when `presence`. */
export function faceAvatar(person: FaceProps['person'], presence = true): AvatarProps {
  return {
    variant: 'soft',
    ...(person.photo ? { src: person.photo } : {}),
    alt: '',
    initials: twoLetters(person.name),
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
