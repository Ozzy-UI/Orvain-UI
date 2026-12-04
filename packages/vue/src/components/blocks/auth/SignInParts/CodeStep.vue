<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { styles, useShell, useT } from './shell';
import { useResend } from './hooks';
import AuthField from './AuthField.vue';
import CodeEntry from './CodeEntry.vue';
import ResendLine from './ResendLine.vue';
import Link from '../../../Link/Link.vue';
import BoldText from './BoldText.vue';

/** The Code direction's swap: the number above with Change, six cells, the hint and the resend clock. */
const props = defineProps<{ /** The number the code went to, as typed. */ num: string }>();
const emit = defineEmits<{ back: []; ok: [] }>();
const t = useT();
const { say } = useShell();
const cells = ref<InstanceType<typeof CodeEntry> | null>(null);
const { left, restart } = useResend();
onMounted(() => {
  cells.value?.focus();
  say(t('data.signIn.liveCodeTo', { num: props.num }));
});
function resend() {
  cells.value?.clear();
  restart();
  say(t('data.signIn.liveCodeAgain'));
}
</script>

<template>
  <AuthField id="code" :label="t('data.signIn.codeWord')" :label-for="false" foot>
    <div :class="styles.cardin">
      <div :class="styles.otpH">
        <BoldText :text="t('data.signIn.enterCodeTo', { num: '{num}' })" :values="{ num: String(props.num) }" />
        <Link :size="12" :class="styles.lnk" @click="emit('back')">{{ t('data.signIn.change') }}</Link>
      </div>
      <CodeEntry ref="cells" :label="t('data.signIn.codeSentTo', { num: props.num })" @ok="emit('ok')" />
    </div>
    <template #foot>{{ t('data.signIn.codeHint') }} <ResendLine :left="left" @resend="resend" /></template>
  </AuthField>
</template>
