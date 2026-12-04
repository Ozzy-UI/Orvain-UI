<script setup lang="ts">
import { computed, inject } from 'vue';
import type { CmFace } from '@orvain/utils';
import AvatarGroup from '../../../AvatarGroup/AvatarGroup.vue';
import CommandMenuEmpty from '../../../CommandMenu/CommandMenuEmpty.vue';
import { CM_FACES_KEY, cmFace } from './faces';

/** The empty state: a few faces and "+9", then what is missing and what to try. */
const props = defineProps<{ title: string; help: string; faces?: readonly CmFace[] }>();
const photos = inject(CM_FACES_KEY, {});
const avatars = computed(() => (props.faces ?? []).map((f) => cmFace(f, photos[f])));
</script>

<template>
  <CommandMenuEmpty :title="title" :description="help">
    <template v-if="faces" #icon>
      <AvatarGroup
        variant="tight"
        :size="32"
        :avatars="avatars"
        :max="faces.length"
        :total="faces.length + 9"
        aria-hidden="true"
      />
    </template>
  </CommandMenuEmpty>
</template>
