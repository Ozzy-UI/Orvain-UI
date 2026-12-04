<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import Avatar, { type AvatarPresence, type AvatarProps, type AvatarSize, type AvatarVariant } from '../Avatar/Avatar.vue';
import type { PersonaId } from '../Avatar/personas';
import styles from '@orvain/styles/components/AvatarButton/AvatarButton.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Presence of the person: the Avatar's presence dot on the corner (online green, away amber,
 *  busy red, offline grey). */
export type AvatarButtonPresence = AvatarPresence;

export interface AvatarButtonProps {
  /** Person's name: names the button ("Maya Chen, online") and gives the initials when there is no photo. */
  name?: string;
  /** Photo. Without `src` or `persona` the avatar shows the initials of `name`. */
  src?: string;
  /** Built-in persona (photo, name and colours). */
  persona?: PersonaId;
  /** Avatar variant. Default `image` with a photo or persona, `text` (initials) without. */
  variant?: AvatarVariant;
  /** Avatar diameter in px. Default `32`. */
  size?: AvatarSize;
  /** Presence dot on the avatar's bottom-right corner; announced in the button's name. */
  presence?: AvatarButtonPresence;
  /** Overflow mode: no avatar, a "+n" pill the same height as the avatars of a stack (`count=3` draws
   *  "+3"). Give it an `aria-label` that says what it opens ("3 more members"). */
  count?: number | string;
  /** Extra props for the inner `<Avatar>` (initials, colours…). */
  avatarProps?: Partial<AvatarProps>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

const props = withDefaults(defineProps<AvatarButtonProps>(), {
  name: undefined,
  src: undefined,
  persona: undefined,
  variant: undefined,
  size: 32,
  presence: undefined,
  count: undefined,
  avatarProps: undefined,
  type: 'button',
  disabled: false,
});
defineOptions({ inheritAttrs: false });
const { ariaLabel, restAttrs } = useAriaLabel();

const isCount = computed(() => props.count !== undefined);
const accessibleName = computed(
  () => ariaLabel.value ?? (isCount.value ? undefined : ([props.name, props.presence].filter(Boolean).join(', ') || undefined)),
);
const resolvedVariant = computed<AvatarVariant>(() => props.variant ?? (props.src || props.persona ? 'image' : 'text'));
const avatarBindings = computed(() => ({
  ...(props.name !== undefined ? { name: props.name } : {}),
  ...(props.src !== undefined ? { src: props.src } : {}),
  ...(props.persona !== undefined ? { persona: props.persona } : {}),
  ...(props.presence !== undefined ? { presence: props.presence } : {}),
  ...(props.avatarProps ?? {}),
}));
const rootClass = computed(() => clsx(styles.root, isCount.value ? styles.count : styles.face));
</script>

<!--
  AvatarButton — a person's avatar as a button (opens a profile, a menu or a team panel), with an
  optional presence dot, or the "+n" overflow pill of an avatar stack. Native <button>: Enter and Space
  activate it; it takes aria-expanded / aria-haspopup for a menu trigger. Hover dims the face a
  little (never a shadow); focus draws the brand ring, the overflow pill the neutral one.
-->
<template>
  <button
    :type="type"
    :disabled="disabled || undefined"
    v-bind="restAttrs()"
    :class="rootClass"
    :data-size="size"
  >
    <template v-if="isCount">+{{ count }}<span v-if="accessibleName" :class="styles.srOnly">, {{ accessibleName }}</span></template>
    <template v-else>
      <Avatar :variant="resolvedVariant" :size="size" aria-hidden="true" v-bind="avatarBindings" />
      <span v-if="accessibleName" :class="styles.srOnly">{{ accessibleName }}</span>
    </template>
  </button>
</template>
