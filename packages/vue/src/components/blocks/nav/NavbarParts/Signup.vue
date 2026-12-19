<script setup lang="ts">
import BareInput from '../../../BareInput/BareInput.vue';
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { EMAIL_PATTERN, cssRect, focusQuietly } from '@orvain/utils';
import Ic from './Ic.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import { iconCancel01 } from '@orvain/icons';
import { useNavbarEnv } from './context';
import { NAV_MS, usePrefersReducedMotion } from './hooks';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** Sign up as a pill that grows into an email field, then becomes you. */
const emit = defineEmits<{
  /** The account was created. */
  done: [];
}>();
const env = useNavbarEnv();
const rm = usePrefersReducedMotion();
const open = ref(false);
const busy = ref(false);
const bad = ref(0);
const err = ref('');
const value = ref('');
const w0 = ref(96);
const width = ref(96);
const su = ref<HTMLElement | null>(null);
const bubble = ref<HTMLElement | null>(null);
const goC = ref<InstanceType<typeof FlatButton> | null>(null);
const go = computed(() => (goC.value?.$el as HTMLButtonElement | undefined) ?? null);
const input = ref<InstanceType<typeof BareInput> | null>(null);
const timers: ReturnType<typeof setTimeout>[] = [];
const errId = useId();
const inputId = useId();
const mk = computed(() => env.content.marketing);
onBeforeUnmount(() => timers.forEach(clearTimeout));
// The error bubble hangs 10px under the pill, 8px in from its right edge.
useFloating({ open: () => !!err.value, anchor: () => su.value, floating: () => bubble.value, options: () => ({ side: 'bottom', align: 'end', offset: 10, crossOffset: -8, flip: false, padding: 0 }) });

watch(bad, async (n) => {
  const e = su.value;
  if (!n || !e) return;
  e.classList.remove(...styles.bad!.split(" "));
  void e.offsetWidth;
  e.classList.add(...styles.bad!.split(" "));
});
// The pill's own width is the field's width when closed.
watch(
  () => [open.value, mk.value.signup],
  async () => {
    await nextTick();
    if (!open.value && go.value) {
      w0.value = go.value.offsetWidth;
      width.value = w0.value;
    }
  },
  { flush: 'post', immediate: true },
);

const sigining = (on: boolean) => {
  if (env.root) env.root.dataset.sigining = String(on);
};
const closeF = (focus: boolean) => {
  open.value = false;
  busy.value = false;
  bad.value = 0;
  err.value = '';
  value.value = '';
  width.value = w0.value;
  sigining(false);
  if (env.root) env.root.dataset.hideBrand = 'false';
  if (focus) go.value?.focus();
};
const openF = () => {
  const rootEl = env.root;
  const bar = su.value?.closest<HTMLElement>('[data-bar]');
  const brand = bar?.querySelector<HTMLElement>('[data-brand]');
  if (!rootEl || !bar || !brand || !su.value) return;
  const sr = cssRect(su.value);
  const barR = cssRect(bar);
  const narrow = rootEl.dataset.fit === 'n2';
  const leftBound = narrow ? barR.left + 10 : cssRect(brand).right + 16;
  open.value = true;
  width.value = Math.max(w0.value, sr.right - leftBound);
  sigining(true);
  if (narrow) rootEl.dataset.hideBrand = 'true';
  timers.push(setTimeout(() => focusQuietly(input.value?.input, { preventScroll: true }), rm.value ? 0 : NAV_MS.signupFocus));
  env.say(env.t('data.navbar.signupPrompt'));
};
const submit = () => {
  const v = value.value.trim();
  if (!EMAIL_PATTERN.test(v)) {
    const m = v ? env.t('data.navbar.emailMissing') : env.t('data.navbar.emailEmpty');
    err.value = m;
    bad.value += 1;
    env.say(m);
    input.value?.focus();
    return;
  }
  busy.value = true;
  timers.push(
    setTimeout(() => {
      closeF(false);
      timers.push(setTimeout(() => emit('done'), rm.value ? 0 : NAV_MS.signupDone));
    }, NAV_MS.signupBusy),
  );
};
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) {
    e.preventDefault();
    closeF(true);
  }
};
defineExpose({ go });
</script>

<template>
  <div :class="styles.slot" :style="{ width: `${w0}px` }">
    <!-- Escape closes the field from anywhere inside it. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div ref="su" :class="clsx(styles.su, open && styles.open)" :style="{ '--w': `${width}px`, position: 'absolute', right: '0', top: '0' }" @keydown="onKeydown">
      <FlatButton ref="goC" variant="tertiary" intent="neutral" size="sm" pill :left-icon="false" :class="clsx(styles.pill, styles.go, styles.nf)" :tabindex="open ? -1 : undefined" @click="openF">
        {{ mk.signup }}
        <template #swapRightIcon><Ic n="arrowR" /></template>
      </FlatButton>
      <form :class="styles.fld" novalidate @submit.prevent="submit">
        <Ic n="mail" :class="styles.mailic" />
        <VisuallyHidden as="label" :for="inputId">{{ env.t('data.navbar.workEmail') }}</VisuallyHidden>
        <BareInput :id="inputId" ref="input" v-model="value" :size="40" inherit-color type="email" autocomplete="email" :placeholder="env.t('data.navbar.workEmail')" :aria-describedby="errId" :aria-invalid="err ? true : undefined" :readonly="busy" @input="err = ''" />
        <IconButton :size="32" shape="round" :icon="iconCancel01" :class="clsx(styles.cx, styles.nf)" :aria-label="env.t('data.navbar.cancelSignup')" @click="closeF(true)" />
        <FlatButton type="submit" variant="primary" intent="neutral" size="xs" pill :left-icon="false" :loading="busy" :aria-label="busy ? env.t('data.navbar.creatingAccount') : undefined" :class="clsx(styles.cont, styles.nf)">
          {{ env.t('data.navbar.continue') }}
          <template #swapRightIcon><Ic n="arrowR" :size="15" /></template>
        </FlatButton>
      </form>
    </div>
    <VisuallyHidden :id="errId">{{ err }}</VisuallyHidden>
    <div v-if="err" ref="bubble" :class="clsx(floatingClass, styles.suErr)" aria-hidden="true">{{ err }}</div>
  </div>
</template>
