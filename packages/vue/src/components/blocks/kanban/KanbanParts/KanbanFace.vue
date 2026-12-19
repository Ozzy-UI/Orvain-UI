<script lang="ts">
import type { AvatarProps } from '../../../Avatar';
import type { PersonaId } from '../../../Avatar/personas';
import type { KanbanPerson } from './types';

/** The Avatar props of a person: their photo (or persona), else filled initials. */
export function kanbanFaceProps(person: KanbanPerson): AvatarProps {
  return {
    variant: person.src || person.persona ? 'image' : 'text',
    name: person.name,
    alt: '',
    ...(person.src ? { src: person.src } : {}),
    ...(person.persona ? { persona: person.persona as PersonaId } : {}),
  };
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import Avatar from '../../../Avatar/Avatar.vue';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/** KanbanFace: one person as an Avatar at the ladder size (20 on cards, 24 in menus). Nothing without a person. */
export interface KanbanFaceProps {
  person: KanbanPerson | undefined;
  /** 20 on a card (default), 24 in a menu row. */
  size?: 20 | 24 | undefined;
}

const props = withDefaults(defineProps<KanbanFaceProps>(), { size: 20 });
const avatar = computed(() => (props.person ? kanbanFaceProps(props.person) : null));
</script>

<template>
  <Avatar v-if="avatar" :size="props.size" v-bind="avatar" :class="styles.face" />
</template>
