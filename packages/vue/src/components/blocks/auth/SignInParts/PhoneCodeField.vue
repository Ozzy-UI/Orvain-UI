<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { useAlive, useShell, useT } from './shell';
import { useWait } from './hooks';
import type { AuthPhone } from './useAuthPhone';
import PhoneField from './PhoneField.vue';
import CodeStep from './CodeStep.vue';

/** The phone field that turns into the code: Send code inside the box, then the cells in its place. */
const props = defineProps<{
  phone: AuthPhone;
  step: 'phone' | 'code';
  /** An ink button inside the number box that sends the code; none when the code is asked for elsewhere. */
  sendLabel?: string | undefined;
  hint?: string | undefined;
}>();
const emit = defineEmits<{ step: [s: 'phone' | 'code']; ok: []; enter: [] }>();
const t = useT();
const { alarm } = useShell();
const wait = useWait();
const alive = useAlive();
const field = ref<InstanceType<typeof PhoneField> | null>(null);
const busy = ref(false);
defineExpose({ focus: () => field.value?.focus() });
watch(
  () => props.step,
  async (s, was) => {
    if (was === 'code' && s === 'phone') {
      await nextTick();
      field.value?.focus();
    }
  },
);
async function send() {
  const m = props.phone.check(true);
  if (m) {
    field.value?.focus();
    alarm(m);
    return;
  }
  busy.value = true;
  await wait(900);
  if (!alive.value) return;
  busy.value = false;
  emit('step', 'code');
}
</script>

<template>
  <CodeStep v-if="props.step === 'code'" :num="props.phone.num" @back="emit('step', 'phone')" @ok="emit('ok')" />
  <PhoneField v-else ref="field" :phone="props.phone" :hint="props.hint" :verify-label="props.sendLabel" :verify-busy="busy" :verify-busy-label="t('data.signIn.sending')" @verify="send" @enter="emit('enter')" />
</template>
