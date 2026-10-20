<script setup lang="ts">
import { nextTick, onMounted, onUpdated, ref, watch } from 'vue';
import CommandMenuSectionHeader from './CommandMenuSectionHeader.vue';
import { getVisibleOptions, nextId, useCommandMenu } from './commandMenuContext';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuGroupProps {
  /** Group title (Figma section label), also the group's accessible name. */
  label: string;
  /** Keep `label` as the accessible name only (no visible section title), e.g.
   *  the website "Recent activity" actions group under a plain divider. */
  hideLabel?: boolean;
}

withDefaults(defineProps<CommandMenuGroupProps>(), { hideLabel: false });

defineSlots<{ default?(): unknown }>();

// A labelled group of options (role="group" + aria-labelledby). Hides itself
// when the filter leaves it with no visible option. Figma draws a 1px divider
// between groups.
const ctx = useCommandMenu();
const labelId = nextId('cm-group');
const groupRef = ref<HTMLDivElement | null>(null);
const empty = ref(false);

function sync() {
  empty.value = !!ctx?.query.value && getVisibleOptions(groupRef.value).length === 0;
}

onMounted(sync);
onUpdated(sync);
if (ctx) watch(ctx.query, () => nextTick(sync), { flush: 'post' });
</script>

<template>
  <div
    ref="groupRef"
    role="group"
    :aria-labelledby="labelId"
    :class="styles.group"
    :hidden="empty"
  >
    <span v-if="hideLabel" :id="labelId" :class="styles.srOnly">{{ label }}</span>
    <CommandMenuSectionHeader v-else :id="labelId" :label="label" />
    <slot />
  </div>
</template>
