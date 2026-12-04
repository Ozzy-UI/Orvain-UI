<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import DropdownMenuItem from '../DropdownMenuItem/DropdownMenuItem.vue';
import KbdKey from '../KbdKey/KbdKey.vue';
import CommandMenuMatch from './CommandMenuMatch.vue';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuItemProps {
  /** The option id (the field's `aria-activedescendant`). */
  id: string;
  /** The row title; the matched run of `query` is set in bold. Also the `title` slot. */
  title?: string;
  /** A muted second line under the title. Also the `subtitle` slot. */
  subtitle?: string;
  /** The search text whose match is set in bold in the title. */
  query?: string | undefined;
  /** Muted trailing text (a time, a count, a path). Also the `meta` slot. */
  meta?: string;
  /** Keycaps drawn at the end of the row (quiet, xs). */
  keys?: readonly string[] | undefined;
  /** The option is the active one (`aria-selected`). */
  active?: boolean;
  /** The active option rests on a quiet wash. Off for a host that draws its own sliding highlight. Default true. */
  activeFill?: boolean;
  /** The option can't be run (`aria-disabled`). */
  disabled?: boolean;
  /** The arrow keys reached this option: it draws the row's keyboard focus ring while the
   *  field keeps the real focus (`aria-activedescendant`). For a host that slides its own
   *  highlight under the pointer and wants the ring only for keyboard moves. Default false. */
  keyboard?: boolean;
  /** Class of the title block. */
  textClassName?: string | undefined;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CommandMenuItemProps>(), {
  title: undefined,
  subtitle: undefined,
  query: undefined,
  meta: undefined,
  keys: undefined,
  active: false,
  activeFill: true,
  disabled: false,
  keyboard: false,
  textClassName: undefined,
});

defineSlots<{
  /** The leading visual (an icon tile, a face, a file icon). */
  lead?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
  /** Replaces `subtitle`. */
  subtitle?(): unknown;
  /** Replaces `meta`. */
  meta?(): unknown;
  /** Anything else at the end of the row (a go arrow, a row action face). */
  end?(): unknown;
}>();

const slots = useSlots();
const hasSubtitle = computed(() => props.subtitle != null || !!slots.subtitle);
const hasMeta = computed(() => props.meta != null || !!slots.meta);
const hasEnd = computed(() => hasMeta.value || (props.keys?.length ?? 0) > 0 || !!slots.end);
const rowClass = computed(() =>
  clsx(styles.option, props.activeFill && styles.activeFill, hasSubtitle.value && styles.twoLine),
);
</script>

<template>
  <DropdownMenuItem
    :id="id"
    role="option"
    :aria-selected="active ? 'true' : 'false'"
    :aria-disabled="disabled || undefined"
    :disabled="disabled"
    :tabindex="-1"
    :state="keyboard ? 'focused' : 'default'"
    :show-checkbox="false"
    wrap
    :show-sub-label="false"
    :show-leading="!!$slots.lead"
    :class="rowClass"
    v-bind="$attrs"
  >
    <template v-if="$slots.lead" #leading><span :class="styles.lead"><slot name="lead" /></span></template>
    <template #label>
      <span :class="clsx(styles.text, textClassName)">
        <span :class="styles.title">
          <slot name="title"><CommandMenuMatch :text="title ?? ''" :query="query" /></slot>
        </span>
        <span v-if="hasSubtitle" :class="styles.subtitle"><slot name="subtitle">{{ subtitle }}</slot></span>
      </span>
    </template>
    <template v-if="hasEnd" #trailing>
      <span :class="styles.end">
        <span v-if="hasMeta" :class="styles.meta"><slot name="meta">{{ meta }}</slot></span>
        <span v-if="keys && keys.length" :class="styles.keys" aria-hidden="true">
          <KbdKey v-for="(k, i) in keys" :key="i" size="xs" quiet :label="k" />
        </span>
        <slot name="end" />
      </span>
    </template>
  </DropdownMenuItem>
</template>
