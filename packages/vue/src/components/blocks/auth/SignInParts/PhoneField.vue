<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { authDial, authDigits, authGroup } from '@orvain/utils';
import ListTip from '../../lists/ListParts/ListTip.vue';
import { styles, useT } from './shell';
import type { AuthPhone } from './useAuthPhone';
import AuthField from './AuthField.vue';
import CountryPop from './CountryPop.vue';
import Input from '../../../Input/Input.vue';
import InputGroup from '../../../InputGroup/InputGroup.vue';
import FieldTrigger from '../../../FieldTrigger/FieldTrigger.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Spinner from '../../../Spinner/Spinner.vue';
import CountryFlag from './CountryFlag.vue';

/** The welded phone field: the code segment (flag, dial code, chevron) joined to the number box; the segment opens the country card. */
const props = withDefaults(defineProps<{
  phone: AuthPhone;
  label?: string | undefined;
  hint?: string | undefined;
  /** An ink button inside the number box that sends the code (its label); none without it. */
  verifyLabel?: string | undefined;
  verifyBusy?: boolean;
  verifyBusyLabel?: string | undefined;
}>(), { verifyBusy: false });
const emit = defineEmits<{ enter: []; verify: [] }>();
const t = useT();
const id = useId();
const segC = ref<InstanceType<typeof FieldTrigger> | null>(null);
const seg = computed<HTMLButtonElement | null>(() => segC.value?.el ?? null);
const weld = ref<HTMLElement | null>(null);
const inputC = ref<InstanceType<typeof Input> | null>(null);
const input = computed<HTMLInputElement | null>(() => inputC.value?.input ?? null);
const open = ref(false);
defineExpose({ focus: () => input.value?.focus(), input });
const k = computed(() => props.phone.k);
const shown = computed(() => authGroup(props.phone.digits, k.value.groups));
/** Input binds listeners on its root: only the number input's own events count (not the verify button's). */
const own = (e: Event) => e.target === input.value;
/** Input's value event (not the root's `input` listener, which a button in the box can fire). */
async function onInput() {
  const el = input.value;
  if (!el) return;
  const raw = el.value;
  const pos = el.selectionStart ?? raw.length;
  const before = raw.slice(0, pos).replace(/\D/g, '').length;
  const nextText = authGroup(authDigits(raw, k.value), k.value.groups);
  let c = 0;
  let p = 0;
  while (p < nextText.length && c < before) {
    if (/\d/.test(nextText[p]!)) c += 1;
    p += 1;
  }
  props.phone.edit(raw);
  await nextTick();
  el.value = authGroup(props.phone.digits, props.phone.k.groups);
  try {
    el.setSelectionRange(p, p);
  } catch {
    /* a type without selection */
  }
}
function pickCountry(code: string) {
  props.phone.setCountry(code);
  setTimeout(() => input.value?.focus(), 0);
}
function onBlur(e: FocusEvent) {
  if (!own(e)) return;
  if (e.relatedTarget && weld.value?.parentElement?.contains(e.relatedTarget as Node)) return;
  if (!props.phone.error) props.phone.check(false);
}
</script>

<template>
  <AuthField :id="id" :label="props.label ?? t('data.signIn.phoneNumber')" :hint="props.hint" :tone="props.phone.error ? 'err' : undefined">
    <div ref="weld" :class="styles.weld">
      <InputGroup :aria-label="props.label ?? t('data.signIn.phoneNumber')">
        <ListTip :label="t('data.signIn.countryCode')">
          <FieldTrigger
            ref="segC"
            :size="44"
            haspopup="dialog"
            :expanded="open"
            :value="authDial(k)"
            :aria-label="t('data.signIn.countryCodeValue', { name: k.name, dial: authDial(k) })"
            @click="open = !open"
            @keydown="
              (e: KeyboardEvent) => {
                if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                  e.preventDefault();
                  open = true;
                }
              }
            "
          >
            <template #leadingIcon>
              <span :key="`${k.code}-${props.phone.moved}`" :class="clsx(styles.flagBox, props.phone.moved > 0 && styles.flagIn)"><CountryFlag :country="k" /></span>
            </template>
          </FieldTrigger>
        </ListTip>
        <Input
          :id="`${id}-i`"
          ref="inputC"
          :size="44"
          :state="props.phone.error ? 'error' : 'default'"
          type="tel"
          inputmode="tel"
          autocomplete="tel-national"
          :placeholder="k.example"
          aria-required="true"
          :aria-invalid="props.phone.error ? true : undefined"
          :aria-describedby="`${props.hint ? `${id}-h ` : ''}${id}-f`"
          :model-value="shown"
          @update:model-value="onInput"
          @focusout="onBlur"
          @keydown="
            (e: KeyboardEvent) => {
              if (!own(e) || e.key !== 'Enter') return;
              e.preventDefault();
              if (props.verifyLabel) emit('verify');
              else emit('enter');
            }
          "
        >
          <template v-if="props.verifyLabel" #endAdornment>
            <FlatButton size="xs" :class="styles.fieldBtn" variant="primary" intent="neutral" :left-icon="props.verifyBusy" :right-icon="false" :aria-busy="props.verifyBusy || undefined" @click="!props.verifyBusy && emit('verify')">
              <template v-if="props.verifyBusy" #swapLeftIcon><Spinner type="ring" :size="16" tone="inherit" :label="props.verifyBusyLabel" /></template>
              {{ props.verifyBusy ? props.verifyBusyLabel : props.verifyLabel }}
            </FlatButton>
          </template>
        </Input>
      </InputGroup>
    </div>
    <CountryPop v-if="open" :selected="props.phone.country" :trigger="seg" :anchor="weld" :list-id="`${id}-list`" @pick="pickCountry" @close="open = false" />
    <template v-if="props.phone.error" #foot>{{ props.phone.error }}</template>
  </AuthField>
</template>
