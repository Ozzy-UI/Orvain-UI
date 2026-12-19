<script setup lang="ts">
/**
 * TimeLabel — a media time in tabular figures: the time played, the time left
 * ("−0:53") or the time over the length ("0:32 / 1:00"). One part for every
 * clock of the players, wave pills, transcript lines and chapter cards.
 */
import { computed } from 'vue';
import { formatMediaTime } from '@orvain/utils';
import Text from '../Text/Text.vue';

/** `elapsed` "0:43", `remaining` "−0:53", `total` "0:32 / 1:00". */
export type TimeLabelKind = 'elapsed' | 'remaining' | 'total';

export interface TimeLabelProps {
  /** Seconds: the time shown (for `total`, where playback is). */
  value: number;
  /** Default `elapsed`. */
  kind?: TimeLabelKind;
  /** `total` only: the length, in seconds. */
  total?: number;
  /** Where playback is now: ink. Otherwise muted. */
  now?: boolean;
  /** Sits on a picture: the colour comes from the glass it sits on. */
  onMedia?: boolean;
  /** Default `sm`. */
  size?: 'xs' | 'sm';
}

const props = withDefaults(defineProps<TimeLabelProps>(), { kind: 'elapsed', total: 0, now: false, onMedia: false, size: 'sm' });
const text = computed(() =>
  props.kind === 'remaining' ? `−${formatMediaTime(props.value)}` : props.kind === 'total' ? `${formatMediaTime(props.value)} / ${formatMediaTime(props.total)}` : formatMediaTime(props.value),
);
</script>

<template>
  <Text as="span" :size="size === 'xs' ? 12 : 14" weight="medium" :tone="onMedia ? 'inherit' : now ? 'primary' : 'muted'" numeric :data-kind="kind" :data-now="now ? '' : undefined">{{ text }}</Text>
</template>
