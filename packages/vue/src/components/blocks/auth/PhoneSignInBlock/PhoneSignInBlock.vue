<script setup lang="ts">
import { ref } from 'vue';
import { AUTH_DEFAULT_COUNTRY } from '@orvain/utils';
import AuthShell from '../SignInParts/AuthShell.vue';
import PhoneSignInCard from './PhoneSignInCard.vue';

export interface PhoneSignInBlockProps {
  /** The person who signs in: the success state names them. */
  name?: string;
  /** Their email: the success state shows it for Google and Apple. */
  email?: string;
  defaultCountry?: string;
}

/**
 * Sign in with phone, refined: the phone field with its country card, a password, Sign in that is
 * always live (it checks on press, marks what is missing and announces it), Forgot password? on the
 * label row, and Passkey, Google and Apple with their names. A wrong password keeps the typing and
 * offers Text me a code, which turns the number field into the six code cells.
 */
const props = withDefaults(defineProps<PhoneSignInBlockProps>(), { name: 'Priya Raman', email: 'priya@orvain.dev', defaultCountry: AUTH_DEFAULT_COUNTRY });
const emit = defineEmits<{ /** Fires with how they signed in: `phone`, `passkey`, `google` or `apple`. */ signedIn: [how: string] }>();
const run = ref(0);
</script>

<template>
  <AuthShell>
    <PhoneSignInCard :key="run" :name="props.name" :email="props.email" :default-country="props.defaultCountry" :focus-first="run > 0" @signed-in="(h: string) => emit('signedIn', h)" @again="run += 1" />
  </AuthShell>
</template>
