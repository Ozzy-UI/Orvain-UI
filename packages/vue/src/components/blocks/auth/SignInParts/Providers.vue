<script setup lang="ts">
import { clsx } from 'clsx';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconFingerprint } from './icons';
import { styles, useT } from './shell';
import { PV_NAMES, type ProviderKey } from './glyphs';
import GoogleMark from './GoogleMark.vue';
import AppleMark from './AppleMark.vue';

/** Passkey, Google and Apple with their names; the pressed one shows a spinner, then reports. */
const props = withDefaults(defineProps<{ up?: boolean; kinds?: readonly ProviderKey[]; busy: string | null }>(), { up: false, kinds: () => ['passkey', 'google', 'apple'] });
const emit = defineEmits<{ pick: [k: ProviderKey] }>();
const t = useT();
const nameOf = (k: ProviderKey) => (k === 'passkey' ? t('data.signIn.passkeyName') : PV_NAMES[k]);
const label = (k: ProviderKey) => (k === 'passkey' ? t('data.signIn.passkeyLabel') : PV_NAMES[k]);
</script>

<template>
  <div :class="clsx(styles.pvs, props.kinds.length === 2 && styles.pvs2)" role="group" :aria-label="t(props.up ? 'data.signIn.pvGroupUp' : 'data.signIn.pvGroupIn')">
    <FlatButton v-for="k in props.kinds" :key="k" variant="soft" intent="neutral" size="44" compact :right-icon="false" :loading="props.busy === k" :aria-label="t(props.up ? 'data.signIn.pvSignUp' : 'data.signIn.pvSignIn', { name: nameOf(k) })" @click="!props.busy && emit('pick', k)">
      <template #swapLeftIcon>
        <IconBase v-if="k === 'passkey'" :icon="iconFingerprint" :size="18" />
        <GoogleMark v-else-if="k === 'google'" />
        <AppleMark v-else />
      </template>
      <template v-if="props.busy === k">{{ t(k === 'passkey' ? 'data.signIn.waiting' : 'data.signIn.opening') }}</template>
      <template v-else>{{ label(k) }}</template>
    </FlatButton>
  </div>
</template>
