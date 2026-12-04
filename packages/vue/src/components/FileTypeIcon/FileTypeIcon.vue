<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import { fileIconFamily, fileIconMarkup } from '@orvain/utils';
import styles from '@orvain/styles/components/FileTypeIcon/FileTypeIcon.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { FAMILY } from './family';

/** File formats with their own glyph. Any other extension or file name
 *  ("report.xlsx", "notes.md") also works and picks the matching glyph,
 *  or a plain page when it is unknown. */
export type FileTypeIconType =
  | 'PDF'
  | 'SVG'
  | 'JPG'
  | 'AI'
  | 'PSD'
  | 'DOC'
  | 'XLS'
  | 'PPT'
  | 'ZIP'
  | 'TXT'
  | 'AVI'
  | 'MP3'
  | 'GIF'
  | 'MKV'
  | 'WAV'
  | 'M4A'
  | 'MP4'
  | 'SRT'
  | 'CSV'
  | 'JSON'
  | 'SQL'
  | 'PARQUET';

/** Icon size in px (square). */
export type FileTypeIconSize = number;

export interface FileTypeIconProps {
  /** A format, an extension or a file name. Defaults to `'PDF'`. */
  type?: FileTypeIconType | (string & {});
  /** Size in px. Defaults to 40px, or the `--file-upload-icon-size` custom
   *  property set by a parent. */
  size?: FileTypeIconSize;
  /** Corner radius in px. Defaults to the icon set's own radius for the size. */
  radius?: number;
}

/** The Orvain file icon (the Tone set): a tile in the type's hue with a big
 *  glyph pressed in a step darker. */
const props = withDefaults(defineProps<FileTypeIconProps>(), { type: 'PDF' });
const { ariaLabel } = useAriaLabel();
const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
const isLabelled = computed(() => typeof ariaLabel.value === 'string' && ariaLabel.value.length > 0);
const markup = computed(() =>
  fileIconMarkup(props.type, props.size ?? 40, { ...(props.radius !== undefined ? { radius: props.radius } : {}), idPrefix: uid }),
);
const rootAttrs = computed(() => ({
  class: clsx(styles.root, FAMILY[fileIconFamily(props.type)]),
  'data-type': props.type,
  style: props.size !== undefined ? { height: `${props.size}px` } : undefined,
  role: isLabelled.value ? 'img' : undefined,
  'aria-label': isLabelled.value ? ariaLabel.value : undefined,
  'aria-hidden': isLabelled.value ? undefined : true,
}));
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- markup is our own generated SVG, never user input -->
  <span v-bind="rootAttrs" v-html="markup" />
</template>
