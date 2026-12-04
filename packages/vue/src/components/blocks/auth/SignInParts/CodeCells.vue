<script setup lang="ts">
import { ref } from 'vue';
import OtpInput from '../../../OtpInput/OtpInput.vue';
import { styles, useT } from './shell';

export type CodeState = 'idle' | 'err' | 'ok' | 'chk';

/** Six code cells (the approved Code direction), built on OtpInput: auto-advance, Backspace steps back, arrows/Home/End move, paste fills all six, it submits by itself on the sixth digit. */
const props = withDefaults(
  defineProps<{
    /** Six cells: a digit or ''. */
    cells: readonly string[];
    state?: CodeState;
    /** Bumps to play the one shake. */
    shake?: number;
    label: string;
    describedBy?: string | undefined;
  }>(),
  { state: 'idle', shake: 0 },
);
const emit = defineEmits<{ cells: [next: string[]]; complete: [code: string]; short: []; edit: [] }>();
const t = useT();
const group = ref<HTMLElement | null>(null);
function focus(i?: number) {
  const els = group.value?.querySelectorAll('input');
  if (!els?.length) return;
  const k = i ?? [...els].findIndex((el) => !el.value);
  els[k < 0 ? els.length - 1 : k]?.focus();
}
defineExpose({ focus });
const cellsOf = (code: string) => [...code].slice(0, 6).concat(['', '', '', '', '', '']).slice(0, 6);
function onKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const value = props.cells.join('');
  if (value.length === props.cells.length) emit('complete', value);
  else emit('short');
}
function onValueChange(v: string) {
  if (props.state === 'err') emit('edit');
  emit('cells', cellsOf(v));
}
</script>

<template>
  <div ref="group" :class="styles.otp">
    <OtpInput
      :size="48"
      :cell-label="(n: number) => t('data.signIn.digitN', { n })"
      :separator-after="3"
      :length="props.cells.length"
      :show-footer="false"
      :model-value="props.cells.join('')"
      :error="props.state === 'err'"
      :valid="props.state === 'ok'"
      :busy="props.state === 'chk'"
      :shake="props.shake"
      :aria-label="props.label"
      :aria-describedby="props.describedBy"
      @keydown="onKeyDown"
      @value-change="onValueChange"
      @complete="emit('complete', $event)"
    />
  </div>
</template>
