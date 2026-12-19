<script setup lang="ts">
import { iconArrowUpRight, type IconSource } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/LinkChip.module.css';

/**
 * LinkChip — a clickable chip in a sentence: the DS FlatButton (soft, pill, sm)
 * with a leading icon, the label and a trailing arrow. Pass `aria-expanded` /
 * `aria-controls` when it opens a peek. Listen with `@click`.
 */
export interface LinkChipProps {
  /** What the chip says. */
  label: string;
  /** Glyph before the label. */
  icon?: IconSource | undefined;
  /** Renders a link. Without it the chip is a button. */
  href?: string | undefined;
  /** Trailing arrow-up-right: the chip opens something. Default true. */
  external?: boolean;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focused' | 'pressed';
}

const props = withDefaults(defineProps<LinkChipProps>(), { icon: undefined, href: undefined, external: true, disabled: false, state: 'default' });
const emit = defineEmits<{ click: [event: MouseEvent] }>();
</script>

<template>
  <FlatButton
    variant="soft"
    intent="neutral"
    size="3xs"
    pill
    :left-icon="false"
    :right-icon="false"
    :disabled="props.disabled"
    :href="props.href"
    :state="props.state"
    :class="styles.root"
    @click="emit('click', $event)"
  >
    <template v-if="props.icon" #swapLeftIcon><IconBase :icon="props.icon" :size="14" /></template>
    {{ props.label }}
    <template v-if="props.external" #swapRightIcon><IconBase :icon="iconArrowUpRight" :size="14" /></template>
  </FlatButton>
</template>
