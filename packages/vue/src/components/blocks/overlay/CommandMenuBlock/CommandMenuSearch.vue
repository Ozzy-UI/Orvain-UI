<script setup lang="ts">
import { clsx } from 'clsx';
import { computed, ref } from 'vue';
import { keyToMove, moveIndex } from '@orvain/utils';
import { useControllableState } from '../../../../internal/useControllableState';
import KbdKey from '../../../KbdKey/KbdKey.vue';
import { useCommandMenu } from './commandMenuContext';
import { InfoCircleIcon, SearchIcon } from './CommandMenuFigmaIcons';
import FieldEdgeButton from '../../../../internal/FieldEdgeButton.vue';
import SearchField from '../../../SearchField/SearchField.vue';
import Tag from '../../../Tag/Tag.vue';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export type CommandMenuSearchVariant = 'bordered' | 'pill';

export interface CommandMenuSearchProps {
  variant?: CommandMenuSearchVariant;
  showInfoButton?: boolean;
  shortcutLabel?: string;
  /** Figma Filled: a tag chip (active scope / filter) before the text.
   *  Its × button and Backspace in an empty field emit `tagRemove`. */
  tag?: string;
  placeholder?: string;
  modelValue?: string;
  /** Accessible name of the search field. */
  label?: string;
  /** Figma Active / Filled: show a × clear button while there is text. */
  clearable?: boolean;
}

const props = withDefaults(defineProps<CommandMenuSearchProps>(), {
  variant: 'bordered',
  showInfoButton: false,
  placeholder: 'Search or jump to',
  modelValue: undefined,
  label: 'Search commands',
  clearable: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'infoClick'): void;
  (e: 'clear'): void;
  (e: 'tagRemove'): void;
}>();

defineSlots<{ trailing?(): unknown }>();

// Search field of the command menu. Inside a CommandMenuBlock with a list it is
// an APG combobox: it owns the query, ↑/↓ (Home/End) move the active option,
// Enter runs it.
const ctx = useCommandMenu();
const fieldRef = ref<InstanceType<typeof SearchField> | null>(null);
const inputRef = computed(() => (fieldRef.value?.input as HTMLInputElement | null | undefined) ?? null);
// Standalone (outside a CommandMenuBlock) the field keeps its own text.
const [ownValue, setOwnValue] = useControllableState({
  value: () => props.modelValue,
  defaultValue: '',
  name: 'CommandMenuSearch modelValue',
});

const value = computed(() => (ctx ? ctx.query.value : ownValue.value));
const hasList = computed(() => !!ctx?.listId.value);

const comboboxAttrs = computed(() =>
  hasList.value
    ? {
        role: 'combobox',
        'aria-expanded': ctx!.count.value > 0,
        'aria-controls': ctx!.listId.value,
        'aria-autocomplete': 'list' as const,
        'aria-activedescendant': ctx!.activeId.value ?? undefined,
      }
    : { role: 'searchbox' },
);

const classes = computed(() =>
  clsx(
    styles.searchInput,
    props.variant === 'bordered' ? styles.searchInputBordered : styles.searchInputPill,
  ),
);

function onInput(next: string) {
  if (ctx) ctx.setQuery(next);
  else setOwnValue(next);
  emit('update:modelValue', next);
  emit('valueChange', next);
}

function onKeydown(event: KeyboardEvent) {
  // Keys on the field's own buttons (tag ×, clear, info) are theirs.
  if (event.defaultPrevented || !(event.target instanceof HTMLInputElement)) return;
  // Footer hints: ← → move the tab selection, ⌘/Ctrl + ← → cycle the chips, ⌘/Ctrl + Enter opens.
  const input = event.target as HTMLInputElement;
  const root = input.closest<HTMLElement>('[role="dialog"]');
  const mod = event.metaKey || event.ctrlKey;
  if (root && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') && (mod || input.value === '')) {
    const items = Array.from(
      root.querySelectorAll<HTMLElement>(mod ? '[aria-pressed]' : '[role="tab"]'),
    );
    if (items.length > 0 && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      const cur = items.findIndex(
        (t) => t.getAttribute(mod ? 'aria-pressed' : 'aria-selected') === 'true',
      );
      const to = event.key === 'ArrowRight' ? 'next' : 'prev';
      items[moveIndex(to, cur, items.length, () => false, true)]!.click();
      return;
    }
  }
  if (event.key === 'Enter' && mod && ctx && !event.isComposing) {
    if (ctx.runActive()) event.preventDefault();
    return;
  }
  if (event.key === 'Backspace' && props.tag && (event.target as HTMLInputElement).value === '') {
    event.preventDefault();
    emit('tagRemove');
    return;
  }
  if (!ctx || !hasList.value) return;
  // ↑ / ↓ / Home / End move the active option; focus stays in the field.
  const to = keyToMove(event.key, 'vertical');
  if (to) {
    event.preventDefault();
    ctx.moveActive(to);
  } else if (event.key === 'Enter' && !event.isComposing) {
    if (ctx.runActive()) event.preventDefault();
  }
}

function removeTag() {
  emit('tagRemove');
  inputRef.value?.focus();
}

defineExpose({ focus: () => inputRef.value?.focus(), input: inputRef });
</script>

<template>
  <SearchField
    ref="fieldRef"
    :class="classes"
    hide-action-button
    :clearable="clearable"
    :placeholder="placeholder"
    :aria-label="label"
    autocomplete="off"
    spellcheck="false"
    v-bind="comboboxAttrs"
    :model-value="value"
    @update:model-value="onInput"
    @clear="emit('clear')"
    @keydown="onKeydown"
  >
    <template #leftIcon><SearchIcon :size="18" :class="styles.searchIcon" /></template>
    <template v-if="tag" #leading>
      <Tag
        variant="v1"
        appearance="stroke"
        :class="styles.searchTag"
        dismissible
        :dismiss-aria-label="`Remove ${tag}`"
        @dismiss="removeTag"
      >
        {{ tag }}
      </Tag>
    </template>
    <template #trailing>
      <slot name="trailing">
        <div :class="styles.searchTrailing">
          <KbdKey v-if="shortcutLabel" :label="shortcutLabel" />
          <FieldEdgeButton
            v-if="showInfoButton"
            variant="inline"
            :class="styles.searchInfoBtn"
            aria-label="Info"
            @click="emit('infoClick')"
          >
            <InfoCircleIcon :size="16" />
          </FieldEdgeButton>
        </div>
      </slot>
    </template>
  </SearchField>
</template>
