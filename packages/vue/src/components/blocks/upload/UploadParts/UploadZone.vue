<script setup lang="ts">
import type { IconDefinition } from '@orvain/icons';
import { Badge } from '../../../Badge';
import { FileDropZone } from '../../../FileDropZone';
import IconBase from '../../../Icon/IconBase.vue';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** The drop target of the upload blocks: the base File Drop Zone in its soft look, with the block's words and limits. Internal. */
const props = withDefaults(
  defineProps<{
    /** Text before the "browse" link: "Drop files here or". */
    label: string;
    /** The link word: "browse". */
    link: string;
    /** What it reads while files hover it ("Drop 3 files to upload"). */
    overLabel: string;
    over: boolean;
    /** The limits stated as chips before anything is chosen. */
    limits?: readonly string[];
    /** One line of limits under the label (the compact zone). */
    hint?: string;
    compact?: boolean;
    icon?: IconDefinition;
    /** File extensions the picker offers ("pdf", "png"). */
    accept: readonly string[];
    multiple: boolean;
    describedBy?: string;
    /** The drag handlers of the intake. */
    handlers: Record<string, (e: DragEvent) => void>;
  }>(),
  { limits: undefined, hint: undefined, compact: false, icon: undefined, describedBy: undefined },
);
/** Files picked in the device dialog (dropped files arrive through `handlers`). */
const emit = defineEmits<{ files: [files: File[]] }>();
</script>

<template>
  <FileDropZone
    :layout="props.compact ? 'row' : 'stack'"
    :drag-over="props.over"
    :drop-target="false"
    :accept="props.accept.map((a) => `.${a}`).join(',')"
    :multiple="props.multiple"
    :described-by="props.describedBy"
    v-on="props.handlers"
    @files-selected="emit('files', $event)"
  >
    <template v-if="props.icon" #icon><IconBase :icon="props.icon" :size="props.compact ? 20 : 22" /></template>
    <template #label>
      <template v-if="props.over">{{ props.overLabel }}</template>
      <template v-else>{{ props.label }} <span :class="styles.zoneLink">{{ props.link }}</span></template>
    </template>
    <template v-if="props.compact ? props.hint : props.limits?.length" #caption>
      <template v-if="props.compact">{{ props.hint }}</template>
      <span v-else :class="styles.lims">
        <Badge v-for="l in props.limits" :key="l" intent="neutral" appearance="lighterOutline" size="xs" pill>{{ l }}</Badge>
      </span>
    </template>
  </FileDropZone>
</template>
