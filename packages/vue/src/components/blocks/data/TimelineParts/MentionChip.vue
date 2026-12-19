<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/MentionChip.module.css';

/** MentionChip — an inline "@name": a plain span, or the DS FlatButton (soft, pill) when it acts (`href` or `@click`). */
export interface MentionChipProps {
  /** The name, with or without the leading "@". */
  name: string;
  /** Renders a link. */
  href?: string | undefined;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focus';
}

const props = withDefaults(defineProps<MentionChipProps>(), { href: undefined, disabled: false, state: 'default' });
const emit = defineEmits<{ click: [event: MouseEvent] }>();
const instance = getCurrentInstance();
const text = computed(() => (props.name.startsWith('@') ? props.name : `@${props.name}`));
// Read at render time, so adding a listener later turns the span into a button.
const hasClick = () => !!instance?.vnode.props?.onClick;
const acts = () => !!props.href || hasClick();
</script>

<template>
  <FlatButton
    v-if="acts()"
    variant="soft"
    intent="neutral"
    size="2xs"
    pill
    :left-icon="false"
    :right-icon="false"
    :disabled="props.disabled"
    :href="props.href"
    :state="props.state === 'focus' ? 'focused' : props.state"
    @click="emit('click', $event)"
  >
    {{ text }}
  </FlatButton>
  <span v-else :class="styles.root">{{ text }}</span>
</template>
