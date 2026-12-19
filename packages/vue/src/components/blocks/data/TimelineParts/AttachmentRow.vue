<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { iconCheck } from '@orvain/icons';
import FileTypeIcon from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import ListRow from '../../../ListRow/ListRow.vue';
import Text from '../../../Text/Text.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/AttachmentRow.module.css';

/** AttachmentRow — the Tone file tile, name, size (muted) and an optional done tick; a button or a link when it acts (`href` or `@click`). */
export interface AttachmentRowProps {
  /** File name. Its extension picks the file icon unless `fileType` is set. */
  name: string;
  /** Size, as it should read ("2.4 MB"). */
  size?: string | undefined;
  /** A format or extension for the file icon ("PDF"). */
  fileType?: string | undefined;
  /** A done tick after the name: it was sent or saved. */
  done?: boolean;
  /** Spoken for the tick. */
  doneLabel?: string;
  /** Renders a link. */
  href?: string | undefined;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focus';
}

const props = withDefaults(defineProps<AttachmentRowProps>(), {
  size: undefined,
  fileType: undefined,
  done: false,
  doneLabel: undefined,
  href: undefined,
  disabled: false,
  state: 'default',
});
const t = useMessages(enCommon);
const emit = defineEmits<{ click: [event: MouseEvent] }>();
const instance = getCurrentInstance();
const hasClick = () => !!instance?.vnode.props?.onClick;
const acts = () => !!props.href || hasClick();
</script>

<template>
  <ListRow
    v-if="acts()"
    look="plain"
    size="md"
    :title="props.name"
    :description="props.size"
    :disabled="props.disabled"
    :href="props.href"
    @click="emit('click', $event)"
  >
    <template #leading><FileTypeIcon :class="styles.icon" :type="props.fileType ?? props.name" :size="32" /></template>
    <template v-if="props.done" #trailing>
      <span :class="styles.tick">
        <IconBase :icon="iconCheck" :size="16" aria-hidden="true" />
        <VisuallyHidden>{{ props.doneLabel ?? t('common.done') }}</VisuallyHidden>
      </span>
    </template>
  </ListRow>
  <div v-else :class="styles.root">
    <FileTypeIcon :class="styles.icon" :type="props.fileType ?? props.name" :size="32" />
    <span :class="styles.body">
      <Text as="span" :size="14" weight="semiBold" tone="inherit" :leading="1.4" truncate full-text-on-hover>{{ props.name }}</Text>
      <span v-if="props.size != null" :class="styles.size">{{ props.size }}</span>
    </span>
    <span v-if="props.done" :class="styles.tick">
      <IconBase :icon="iconCheck" :size="16" aria-hidden="true" />
      <VisuallyHidden>{{ props.doneLabel ?? t('common.done') }}</VisuallyHidden>
    </span>
  </div>
</template>
