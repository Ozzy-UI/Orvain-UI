<script setup lang="ts">
import { ref } from 'vue';
import { fileMatchesAccept } from '@orvain/utils';
import styles from '@orvain/styles/components/FileInputTrigger/FileInputTrigger.module.css';

export interface FileInputTriggerHandle {
  /** Opens the device file dialog. */
  open: () => void;
}

/** Handlers for a drop target: bind them on the element that should take dropped files (`v-on="dropProps"`). */
export interface FileInputTriggerDropProps {
  dragover: (e: DragEvent) => void;
  drop: (e: DragEvent) => void;
}

export interface FileInputTriggerRenderProps {
  /** Opens the device file dialog; call it from the trigger's click. */
  open: () => void;
  disabled: boolean;
  /** Bind on a drop target to accept dropped files with the same `accept`, `multiple` and `files` event. */
  dropProps: FileInputTriggerDropProps;
}

export interface FileInputTriggerProps {
  /** Native `accept` filter, e.g. `".pdf,image/*"`. Applied to the dialog and to dropped files. */
  accept?: string;
  /** Allow more than one file. Without it, only the first dropped file is kept. */
  multiple?: boolean;
  disabled?: boolean;
  /** Form field name for the native input. */
  name?: string;
}

/**
 * FileInputTrigger — renders your trigger (the default slot) plus a visually
 * hidden `<input type="file">` it opens. The input is out of the accessibility
 * tree and the tab order: the trigger (a button) is the control, so it needs
 * its own accessible name. Call `open()` through a template ref too.
 */
const props = withDefaults(defineProps<FileInputTriggerProps>(), {
  accept: undefined,
  multiple: false,
  disabled: false,
  name: undefined,
});

const emit = defineEmits<{
  /** Files chosen in the dialog or dropped on a `dropProps` target. */
  (e: 'files', files: File[]): void;
}>();

defineSlots<{
  /** The trigger: a library button (or a drop target) wired to `open` / `dropProps`. */
  default(props: FileInputTriggerRenderProps): unknown;
}>();

const input = ref<HTMLInputElement | null>(null);

function open() {
  if (!props.disabled) input.value?.click();
}

const dropProps: FileInputTriggerDropProps = {
  dragover: (e) => {
    if (props.disabled) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  },
  drop: (e) => {
    if (props.disabled) return;
    e.preventDefault();
    const accepted = Array.from(e.dataTransfer?.files ?? []).filter((f) => fileMatchesAccept(f, props.accept));
    const files = props.multiple ? accepted : accepted.slice(0, 1);
    if (files.length > 0) emit('files', files);
  },
};

function onChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const files = Array.from(target.files ?? []);
  target.value = '';
  if (files.length > 0) emit('files', files);
}

defineExpose({ open });
</script>

<template>
  <slot :open="open" :disabled="disabled" :drop-props="dropProps" />
  <input
    ref="input"
    type="file"
    :class="styles.input"
    tabindex="-1"
    aria-hidden="true"
    :accept="accept"
    :multiple="multiple"
    :disabled="disabled"
    :name="name"
    @change="onChange"
  />
</template>
