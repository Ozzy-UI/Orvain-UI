<script setup lang="ts">
import { computed } from 'vue';
import { authSlots } from '@orvain/utils';
import { styles, useShell, useT } from './shell';

/** "By continuing you agree to the Terms and Privacy policy." with real links. */
const props = withDefaults(
  defineProps<{
    /** "By creating an account…" instead of "By continuing…". */
    creating?: boolean;
  }>(),
  { creating: false },
);
const t = useT();
const { say } = useShell();
const parts = computed(() => authSlots(t(props.creating ? 'data.signIn.legalCreating' : 'data.signIn.legalContinuing')));
const open = (k: string) => say(t('data.signIn.wouldOpenTab', { name: t(k === 'terms' ? 'data.signIn.terms' : 'data.signIn.privacy') }));
</script>

<template>
  <p :class="styles.legal">
    <template v-for="(p, i) in parts" :key="i"><a v-if="'slot' in p" :href="`#${p.slot}`" @click.prevent="open(p.slot)">{{ t(p.slot === 'terms' ? 'data.signIn.terms' : 'data.signIn.privacy') }}</a><template v-else>{{ p.text }}</template></template>
  </p>
</template>
