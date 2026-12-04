<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { TaFileKind } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import Gl from './Gl.vue';
import Image from '../../../Image/Image.vue';
import FileTypeIcon from '../../../FileTypeIcon/FileTypeIcon.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';

const ART: Record<string, string> = { pdf: 'pdf', doc: 'doc', link: 'link', fig: 'fig', voice: 'mp3', img: 'png', zip: 'zip', code: 'code', file: 'file' };
const SIZE = { lg: [38, 6], sm: [28, 8], xs: [20, 6] } as const;

/** The thumbnail of a file, link or frame: a photo for images, the Tone file art otherwise. Corner = slot corner − inset. */
const props = withDefaults(defineProps<{ kind: TaFileKind; src?: string; size?: 'lg' | 'sm' | 'xs'; /** Still uploading: a small ring over the dimmed thumbnail. */ busy?: boolean }>(), { src: undefined, size: 'lg', busy: false });
const cls = computed(() => clsx(styles.thumb, (styles as Record<string, string>)[`thumb_${props.size}`]));
</script>

<template>
  <span :class="cls" :data-kind="kind" aria-hidden="true">
    <Gl v-if="kind === 'web'" n="globe" :size="size === 'xs' ? 12 : 16" />
    <Image v-else-if="kind === 'img' && src" :src="src" alt="" draggable="false" loading="eager" />
    <FileTypeIcon v-else :type="ART[kind] ?? 'file'" :size="SIZE[size][0]" :radius="SIZE[size][1]" />
    <SpinnerInline v-if="busy" type="ring" track :size="14" :class="styles.thumbSpin" aria-hidden="true" />
  </span>
</template>
