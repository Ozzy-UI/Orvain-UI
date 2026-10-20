<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconUploadArc } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import styles from '@orvain/styles/components/FileDropZone/FileDropZone.module.css';

/**
 * Figma "Style" axis on Upload Action Items [1.0] / Type=Single Container
 * (parent frame 5436:46815) — same look as `UploadDropzoneButtons`.
 */
export type FileDropZoneStyle = 'flat' | 'fancy';

export interface FileDropZoneProps {
  /** Figma "Style" axis. */
  styleVariant?: FileDropZoneStyle;
  /** Override the label text. Defaults to `Click to <accent>upload</accent> from device`. */
  label?: string;
  /** Secondary caption, announced as the input's description. */
  caption?: string;
  /** Native `accept` filter, e.g. `".pdf,image/*"`. */
  accept?: string;
  /** Allow more than one file. */
  multiple?: boolean;
  /** Disable picking and dropping. */
  disabled?: boolean;
  /** `id` for the native `<input type="file">`, so an external `<label for>` can name it. */
  inputId?: string;
  /** Extra ids (hint, footer) appended to the input's `aria-describedby`. */
  describedBy?: string;
  /** Marks the input `aria-invalid`. */
  invalid?: boolean;
  /** Form field name for the native `<input type="file">`. */
  name?: string;
  /** Overrides forwarded to the default `<Icon>`. */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<FileDropZoneProps>(), {
  styleVariant: 'flat',
  multiple:     false,
  disabled:     false,
});

const emit = defineEmits<{
  /** Files picked from the device dialog or dropped on the zone. */
  (e: 'filesSelected', files: File[]): void;
}>();

defineSlots<{
  icon?: () => unknown;
  label?: () => unknown;
  caption?: () => unknown;
}>();

/* Structural DragEvent shape — `DragEvent` / `FileList` are not in the
   shared ESLint browser globals. */
type ZoneDragEvent = MouseEvent & {
  readonly dataTransfer: { readonly files: ArrayLike<File>; dropEffect: string } | null;
};

const STYLE_CLASS: Record<FileDropZoneStyle, string | undefined> = {
  flat:  undefined,
  fancy: styles.styleFancy,
};

const dragOver = ref(false);
const captionId = useId();
const slots = useSlots();
const hasCaption = computed(() => Boolean(slots.caption) || Boolean(props.caption));

const describedByIds = computed(
  () => [props.describedBy, hasCaption.value ? captionId : undefined].filter(Boolean).join(' ') || undefined,
);

const rootClass = computed(() => clsx(styles.root, STYLE_CLASS[props.styleVariant]));

function handleChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = input.files ? Array.from(input.files) : [];
  if (files.length > 0) emit('filesSelected', files);
  /* Reset so picking the same file again still fires `change`. */
  input.value = '';
}

function handleDragOver(e: ZoneDragEvent) {
  if (props.disabled) return;
  /* preventDefault marks the zone as a valid drop target. */
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  dragOver.value = true;
}

function handleDragLeave(e: ZoneDragEvent) {
  /* Ignore leave events fired while moving between the zone's children. */
  if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) return;
  dragOver.value = false;
}

function handleDrop(e: ZoneDragEvent) {
  dragOver.value = false;
  if (props.disabled) return;
  e.preventDefault();
  const dropped = Array.from(e.dataTransfer?.files ?? []);
  const files = props.multiple ? dropped : dropped.slice(0, 1);
  if (files.length > 0) emit('filesSelected', files);
}
</script>

<!-- Figma "Upload DOCS/Field" drop zone: a <label> wrapping a visually
     hidden native file input, so click / Enter / Space open the device
     dialog, forms receive the files, and the label text names the input. -->
<template>
  <label
    :class="rootClass"
    :data-style="styleVariant"
    :data-dragover="dragOver || undefined"
    :data-disabled="disabled || undefined"
    @dragenter="handleDragOver"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <input
      :id="inputId"
      type="file"
      :class="styles.input"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :name="name"
      :aria-describedby="describedByIds"
      :aria-invalid="invalid || undefined"
      @change="handleChange"
    />

    <span :class="styles.iconSlot" aria-hidden="true">
      <slot name="icon">
        <IconBase :icon="iconUploadArc" :size="28" :stroke-width="0.8" v-bind="iconProps ?? {}" />
      </slot>
    </span>

    <span :class="styles.text">
      <span :class="styles.label">
        <slot name="label">
          <template v-if="label">{{ label }}</template>
          <template v-else>Click to <span :class="styles.labelAccent">upload</span> from device</template>
        </slot>
      </span>
      <span v-if="hasCaption" :id="captionId" :class="styles.caption">
        <slot name="caption">{{ caption }}</slot>
      </span>
    </span>
  </label>
</template>
