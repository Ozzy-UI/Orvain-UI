<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconPlus, iconUploadCloud } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import styles from '@orvain/styles/components/FileDropZone/FileDropZone.module.css';

/**
 * Shape of the zone (code only). `stack`: icon over the text (the Figma zone).
 * `row`: a compact zone, icon beside the text. `tile`: one dashed line the size
 * of a File Tile ("Add files"). `slot`: a dashed square with a plus ("Add photo").
 */
export type FileDropZoneLayout = 'stack' | 'row' | 'tile' | 'slot';

export interface FileDropZoneProps {
  /** Shape of the zone. One look (soft): grey fill and a round icon plate; `tile` and `slot` are quiet dashed outlines. */
  layout?: FileDropZoneLayout;
  /** `slot` only: marks the next slot to fill (grey fill, stronger edge). */
  next?: boolean;
  /** Holds the drag-over look, for a zone inside a wider box that takes the drop. */
  dragOver?: boolean;
  /** `false`: the zone only opens the picker and leaves dropped files to the box around it. */
  dropTarget?: boolean;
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
  describedBy?: string | undefined;
  /** Marks the input `aria-invalid`. */
  invalid?: boolean;
  /** Form field name for the native `<input type="file">`. */
  name?: string;
  /** Overrides forwarded to the default `<Icon>`. */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<FileDropZoneProps>(), {
  layout:       'stack',
  next:         false,
  dragOver:     undefined,
  dropTarget:   true,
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

const LAYOUT_CLASS: Record<FileDropZoneLayout, string | undefined> = {
  stack: undefined,
  row:   styles.layoutRow,
  tile:  styles.layoutTile,
  slot:  styles.layoutSlot,
};

const dragging = ref(false);
const captionId = useId();
const slots = useSlots();
const hasCaption = computed(() => Boolean(slots.caption) || Boolean(props.caption));

const describedByIds = computed(
  () => [props.describedBy, hasCaption.value ? captionId : undefined].filter(Boolean).join(' ') || undefined,
);

const rootClass = computed(() => clsx(styles.root, styles.styleSoft, LAYOUT_CLASS[props.layout]));

function handleChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = input.files ? Array.from(input.files) : [];
  if (files.length > 0) emit('filesSelected', files);
  /* Reset so picking the same file again still fires `change`. */
  input.value = '';
}

function handleDragOver(e: ZoneDragEvent) {
  if (props.disabled || !props.dropTarget) return;
  /* preventDefault marks the zone as a valid drop target. */
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  dragging.value = true;
}

function handleDragLeave(e: ZoneDragEvent) {
  /* Ignore leave events fired while moving between the zone's children. */
  if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) return;
  dragging.value = false;
}

function handleDrop(e: ZoneDragEvent) {
  dragging.value = false;
  if (props.disabled || !props.dropTarget) return;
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
    :data-next="(layout === 'slot' && next) || undefined"
    :data-layout="layout"
    :data-dragover="(props.dragOver ?? dragging) || undefined"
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
        <IconBase v-if="layout === 'tile' || layout === 'slot'" :icon="iconPlus" :size="18" v-bind="iconProps ?? {}" />
        <IconBase v-else :icon="iconUploadCloud" :size="layout === 'row' ? 20 : 22" v-bind="iconProps ?? {}" />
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
