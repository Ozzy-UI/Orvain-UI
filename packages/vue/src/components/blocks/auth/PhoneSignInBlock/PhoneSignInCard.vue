<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import { AUTH_DEFAULT_COUNTRY } from '@orvain/utils';
import { styles, useAlive, useShell, useT } from '../SignInParts/shell';
import { useWait } from '../SignInParts/hooks';
import { useAuthPhone } from '../SignInParts/useAuthPhone';
import type { ProviderKey } from '../SignInParts/glyphs';
import { PV_NAMES } from '../SignInParts/glyphs';
import AuthCard from '../SignInParts/AuthCard.vue';
import AuthHead from '../SignInParts/AuthHead.vue';
import AuthAlert from '../SignInParts/AuthAlert.vue';
import AuthButton from '../SignInParts/AuthButton.vue';
import DoneCard from '../SignInParts/DoneCard.vue';
import Legal from '../SignInParts/Legal.vue';
import OrLine from '../SignInParts/OrLine.vue';
import Providers from '../SignInParts/Providers.vue';
import PasswordField from '../SignInParts/PasswordField.vue';
import Link from '../../../Link/Link.vue';
import PhoneCodeField from '../SignInParts/PhoneCodeField.vue';

const props = withDefaults(
  defineProps<{
    /** The person who signs in: the success state names them. */
    name?: string;
    /** Their email: the success state shows it for Google and Apple. */
    email?: string;
    defaultCountry?: string;
    focusFirst?: boolean;
  }>(),
  { name: 'Priya Raman', email: 'priya@orvain.dev', defaultCountry: AUTH_DEFAULT_COUNTRY, focusFirst: false },
);
const emit = defineEmits<{
  /** Fires with how they signed in: `phone`, `passkey`, `google` or `apple`. */
  signedIn: [how: string];
  again: [];
}>();

const t = useT();
const { say, alarm } = useShell();
const wait = useWait();
const alive = useAlive();
const ph = useAuthPhone(props.defaultCountry);
const step = ref<'phone' | 'code'>('phone');
const pw = ref('');
const pwErr = ref('');
const slot = ref<'reset' | 'mismatch' | null>(null);
const busy = ref(false);
const pv = ref<string | null>(null);
const won = ref<string | null>(null);
const field = ref<InstanceType<typeof PhoneCodeField> | null>(null);
const pwField = ref<InstanceType<typeof PasswordField> | null>(null);
const nameOf = (k: string) => (k === 'passkey' ? t('data.signIn.passkeyName') : k === 'google' || k === 'apple' ? PV_NAMES[k] : k === 'phone' ? t('data.signIn.nameYourPhone') : t('data.signIn.nameEmail'));
onMounted(() => {
  if (props.focusFirst) field.value?.focus();
});
const win = (how: string) => {
  won.value = how;
  emit('signedIn', how);
};
function forgot() {
  const m = ph.check(true);
  if (m) {
    field.value?.focus();
    alarm(t('data.signIn.resetNeedLive'));
    ph.setError(t('data.signIn.resetNeedField'));
    return;
  }
  slot.value = 'reset';
  say(`${t('data.signIn.resetTitle')} ${t('data.signIn.resetBody', { num: ph.num })}`);
}
async function submit() {
  if (busy.value) return;
  const m = ph.check(true);
  const w = pw.value ? '' : t('data.signIn.enterPassword');
  pwErr.value = w;
  if (m || w) {
    if (m) field.value?.focus();
    else pwField.value?.focus();
    alarm(t('data.signIn.checkFields'));
    return;
  }
  busy.value = true;
  await wait(900);
  if (!alive.value) return;
  busy.value = false;
  if (pw.value.toLowerCase() === 'password') {
    slot.value = 'mismatch';
    await nextTick();
    pwField.value?.focus();
    pwField.value?.select();
    alarm(t('data.signIn.mismatchTitle'));
    return;
  }
  win('phone');
}
async function provider(k: ProviderKey) {
  pv.value = k;
  say(k === 'passkey' ? t('data.signIn.liveWaitPasskey') : t('data.signIn.liveOpening', { name: nameOf(k) }));
  await wait(1400);
  if (!alive.value) return;
  pv.value = null;
  win(k);
}
</script>

<template>
  <AuthCard v-if="won" swap>
    <DoneCard :title="t('data.signIn.doneTitle')" :body="won === 'phone' ? t('data.signIn.doneBody') : t('data.signIn.doneVia', { name: nameOf(won) })" :who="{ name: props.name, sub: won === 'phone' ? ph.num : props.email }" @again="emit('again')" />
  </AuthCard>
  <AuthCard v-else :form-label="t('data.signIn.signInTitle')" @submit="submit">
    <AuthHead :title="t('data.signIn.signInTitle')" center><template #sub>{{ t('data.signIn.signInSub') }}</template></AuthHead>
    <div :class="styles.fs">
      <PhoneCodeField ref="field" :phone="ph" :step="step" @step="(s: 'phone' | 'code') => (step = s)" @ok="win('phone')" @enter="pwField?.focus()" />
      <PasswordField ref="pwField" :value="pw" :label="t('data.signIn.password')" :placeholder="t('data.signIn.passwordPh')" completion="current-password" :error="pwErr" forgot @input="(v: string) => { pw = v; slot = null; if (pwErr && v) pwErr = ''; }" @forgot="forgot" @enter="submit" />
    </div>
    <div :class="styles.slot">
      <AuthAlert v-if="slot === 'reset'" tone="info" :title="t('data.signIn.resetTitle')">{{ t('data.signIn.resetBody', { num: ph.num }) }}</AuthAlert>
      <AuthAlert v-if="slot === 'mismatch'" tone="error" :title="t('data.signIn.mismatchTitle')">
        {{ t('data.signIn.mismatchBody') }}
        <template #actions><Link :size="12" :class="styles.lnk" @click="() => { slot = null; step = 'code'; }">{{ t('data.signIn.textCode') }}</Link></template>
      </AuthAlert>
    </div>
    <AuthButton type="submit" :busy="busy" :busy-label="t('data.signIn.signingIn')">{{ t('data.signIn.signIn') }}</AuthButton>
    <OrLine />
    <Providers :busy="pv" @pick="provider" />
    <p :class="styles.alt">
      {{ t('data.signIn.newHere') }}
      <Link :size="12" :class="styles.lnk" @click="say(t('data.signIn.wouldOpenSignUp'))">{{ t('data.signIn.createAccountLink') }}</Link>
    </p>
    <Legal />
  </AuthCard>
</template>
