<script setup lang="ts">
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { iconCheckCircle, iconInfoCircle, iconWarningCircle } from './icons';
import { styles } from './shell';

/** Label row (with an optional link at the end), hint, the box, and the footer line. */
const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    hint?: string | undefined;
    tone?: 'err' | 'warn' | 'ok' | undefined;
    labelFor?: boolean;
  }>(),
  { labelFor: true },
);
defineSlots<{
  default(): unknown;
  /** A link at the end of the label row. */
  end?(): unknown;
  /** The footer line; nothing when empty. */
  foot?(): unknown;
}>();
</script>

<template>
  <div :class="styles.fld">
    <div :class="styles.fTop">
      <label :class="styles.fLab" :for="props.labelFor ? `${props.id}-i` : undefined">{{ props.label }}</label>
      <slot name="end" />
    </div>
    <p v-if="props.hint" :id="`${props.id}-h`" :class="styles.fHint">{{ props.hint }}</p>
    <slot />
    <div :id="`${props.id}-f`" :class="styles.fFoot">
      <span :class="clsx(styles.fm, props.tone === 'err' && styles.fmErr, props.tone === 'ok' && styles.fmOk, props.tone === 'warn' && styles.fmWarn)">
        <template v-if="$slots.foot">
          <IconBase :icon="props.tone === 'err' || props.tone === 'warn' ? iconWarningCircle : props.tone === 'ok' ? iconCheckCircle : iconInfoCircle" :size="14" />
          <span :class="styles.msg"><slot name="foot" /></span>
        </template>
      </span>
    </div>
  </div>
</template>
