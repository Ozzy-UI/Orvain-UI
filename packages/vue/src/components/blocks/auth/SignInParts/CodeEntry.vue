<script setup lang="ts">
import { ref } from 'vue';
import { clsx } from 'clsx';
import { authCodeOk } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import { iconWarningCircle } from './icons';
import { styles, useAlive, useShell, useT } from './shell';
import { useWait } from './hooks';
import CodeCells, { type CodeState } from './CodeCells.vue';

/** Six cells with the whole check: it submits by itself on the sixth digit, shows "Checking the code…", shakes and clears on the wrong code (000000 here) and turns green on the right one. */
const props = withDefaults(defineProps<{ label: string; describedBy?: string | undefined; okDelay?: number; acceptedLive?: string | undefined; center?: boolean }>(), { okDelay: 350, center: false });
const emit = defineEmits<{
  /** The code checked out, after `okDelay`. */
  ok: [];
  /** A check began (the sms chip leaves) or ended (a button stops spinning). */
  checking: [checking: boolean];
}>();
const t = useT();
const { say, alarm } = useShell();
const wait = useWait();
const alive = useAlive();
const empty = () => ['', '', '', '', '', ''];
const cells = ref<InstanceType<typeof CodeCells> | null>(null);
const vals = ref<string[]>(empty());
const state = ref<CodeState>('idle');
const shake = ref(0);
const msg = ref<{ kind: 'err' | 'busy'; text: string } | null>(null);
async function check(code: string) {
  emit('checking', true);
  state.value = 'chk';
  msg.value = { kind: 'busy', text: t('data.signIn.checkingCode') };
  await wait(800);
  if (!alive.value) return;
  emit('checking', false);
  if (!authCodeOk(code)) {
    const m = t('data.signIn.wrongCode');
    state.value = 'err';
    shake.value += 1;
    vals.value = empty();
    msg.value = { kind: 'err', text: m };
    alarm(m);
    setTimeout(() => cells.value?.focus(0), 0);
    return;
  }
  state.value = 'ok';
  msg.value = null;
  if (props.acceptedLive) say(props.acceptedLive);
  await wait(props.okDelay);
  if (alive.value) emit('ok');
}
function short() {
  const m = t('data.signIn.enterAll');
  msg.value = { kind: 'err', text: m };
  alarm(m);
}
function clear() {
  vals.value = empty();
  state.value = 'idle';
  msg.value = null;
  setTimeout(() => cells.value?.focus(0), 0);
}
function verify() {
  if (vals.value.every(Boolean)) void check(vals.value.join(''));
  else {
    short();
    cells.value?.focus();
  }
}
async function fill(code: string) {
  vals.value = empty();
  state.value = 'idle';
  msg.value = null;
  const ds = [...code];
  for (let i = 0; i < ds.length; i += 1) {
    await wait(70);
    if (!alive.value) return;
    vals.value = vals.value.map((c, j) => (j === i ? ds[i]! : c));
  }
  await check(code);
}
defineExpose({ focus: () => cells.value?.focus(), clear, verify, fill });
function unerr() {
  state.value = 'idle';
  msg.value = null;
}
</script>

<template>
  <CodeCells ref="cells" :cells="vals" :state="state" :shake="shake" :label="props.label" :described-by="props.describedBy" @cells="(c: string[]) => (vals = c)" @complete="(c: string) => check(c)" @short="short" @edit="unerr" />
  <div :class="clsx(styles.cmsg, msg?.kind === 'err' && styles.cmsgErr, props.center && styles.cmsgC)">
    <template v-if="msg">
      <SpinnerInline v-if="msg.kind === 'busy'" type="ring" :size="12" :class="styles.spin" aria-hidden="true" />
      <IconBase v-else :icon="iconWarningCircle" :size="14" />
      <span>{{ msg.text }}</span>
    </template>
  </div>
</template>
