<script lang="ts">
export type CommandMenusSuggestedDirection = 'refined' | 'ask' | 'actions';
</script>

<script setup lang="ts">
import { provide } from 'vue';
import type { CmFace } from '@orvain/utils';
import { CM_FACES_KEY } from '../CommandMenusParts';
import SuggestedActions from './SuggestedActions.vue';
import SuggestedAsk from './SuggestedAsk.vue';
import SuggestedRefined from './SuggestedRefined.vue';

export interface CommandMenusSuggestedBlockProps {
  /** Which menu: `refined` (three groups that run), `ask` (type what you want; the sentence becomes the command) or `actions` (→ opens a row's own actions in place). Default `refined`. */
  direction?: CommandMenusSuggestedDirection;
  /** Images for the demo faces; without them the faces draw initials. */
  faces?: Partial<Record<CmFace, string>>;
  /** ⌘ K (Ctrl K) focuses the field of the block nearest the middle of the screen. Default `true`. */
  globalShortcut?: boolean;
  /** Starts with the palette open. Default `true`; a block narrower than 560px starts closed (it would be a sheet). */
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Command menu · Suggested. A modal palette over the app (a real combobox with a listbox,
 * WAI-ARIA APG): three groups, each thing drawn as what it is (a doc file icon, the calendar's
 * app tile, people on circles, actions on flat squares), and every row runs and confirms with
 * Undo. Three directions: Refined, Ask or act (the typed sentence becomes the command, its
 * parts tokens), and Row actions (→ unfolds the highlighted row into its own actions).
 */
const props = withDefaults(defineProps<CommandMenusSuggestedBlockProps>(), {
  direction: 'refined',
  faces: () => ({}),
  globalShortcut: true,
  defaultOpen: true,
  className: undefined,
});
const emit = defineEmits<{ run: [key: string] }>();
provide(CM_FACES_KEY, props.faces);
</script>

<template>
  <SuggestedAsk
    v-if="direction === 'ask'"
    :global-shortcut="globalShortcut"
    :default-open="defaultOpen"
    :class-name="className"
    @run="emit('run', $event)"
  />
  <SuggestedActions
    v-else-if="direction === 'actions'"
    :global-shortcut="globalShortcut"
    :default-open="defaultOpen"
    :class-name="className"
    @run="emit('run', $event)"
  />
  <SuggestedRefined
    v-else
    :global-shortcut="globalShortcut"
    :default-open="defaultOpen"
    :class-name="className"
    @run="emit('run', $event)"
  />
</template>
