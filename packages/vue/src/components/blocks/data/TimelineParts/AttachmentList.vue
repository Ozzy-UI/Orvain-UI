<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import AttachmentRow from './AttachmentRow.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/AttachmentRow.module.css';

export interface AttachmentItem {
  id?: string;
  name: string;
  size?: string;
  fileType?: string;
  done?: boolean;
  href?: string;
  disabled?: boolean;
}

/** AttachmentList — a list of AttachmentRows kept apart by a gap, no lines. Listen with `@open` to make the rows buttons (a row with an `href` stays a link). */
export interface AttachmentListProps {
  items: AttachmentItem[];
}

const props = defineProps<AttachmentListProps>();
const emit = defineEmits<{ open: [item: AttachmentItem, index: number] }>();
// A listener on `open` turns the rows into buttons.
const instance = getCurrentInstance();
const hasOpen = () => !!instance?.vnode.props?.onOpen;
</script>

<template>
  <ul :class="styles.list">
    <li v-for="(item, i) in props.items" :key="item.id ?? `${item.name}-${i}`">
      <AttachmentRow
        :name="item.name"
        :size="item.size"
        :file-type="item.fileType"
        :done="item.done ?? false"
        :href="item.href"
        :disabled="item.disabled ?? false"
        v-bind="hasOpen() && !item.href ? { onClick: () => emit('open', item, i) } : {}"
      />
    </li>
  </ul>
</template>
