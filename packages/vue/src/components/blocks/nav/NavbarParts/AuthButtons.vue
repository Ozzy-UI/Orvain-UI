<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The Log in / Sign up pair of the marketing and compact bars and their phone sheets. */
const props = withDefaults(
  defineProps<{
    login: string;
    /** The primary button's label; left out, only Log in shows. */
    signup?: string | undefined;
    /** How Log in is drawn: a quiet ghost on the bars, a secondary button in the phone sheet and the compact bar. */
    loginLook?: 'ghost' | 'secondary' | undefined;
    /** Extra classes on Log in (where it hides as the bar collapses). */
    loginClass?: string | undefined;
    /** In the phone sheet: both buttons carry `data-in`, so the sheet reads a press on them as signing in. */
    sheet?: boolean | undefined;
  }>(),
  { loginLook: 'ghost' },
);
const emit = defineEmits<{ login: []; signup: [] }>();
const loginC = ref<{ $el: HTMLElement } | null>(null);
const signupC = ref<{ $el: HTMLElement } | null>(null);
const mark = computed(() => (props.sheet ? { 'data-in': '' } : {}));
defineExpose({ login: computed(() => loginC.value?.$el ?? null), signup: computed(() => signupC.value?.$el ?? null) });
</script>

<template>
  <FlatButton
    ref="loginC"
    :variant="loginLook === 'ghost' ? 'tertiary' : 'secondary'"
    intent="neutral"
    size="sm"
    pill
    :left-icon="false"
    :right-icon="false"
    :class="clsx(styles.pill, loginLook === 'ghost' ? styles.ghost : styles.sec, styles.nf, loginClass)"
    v-bind="mark"
    @click="emit('login')"
  >{{ login }}</FlatButton>
  <FlatButton v-if="signup" ref="signupC" variant="primary" intent="ink" size="sm" pill :left-icon="false" :right-icon="false" :class="clsx(styles.pill, styles.nf)" v-bind="mark" @click="emit('signup')">{{ signup }}</FlatButton>
</template>
