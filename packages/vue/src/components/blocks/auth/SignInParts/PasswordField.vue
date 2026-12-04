<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { AUTH_RULES, authTier } from '@orvain/utils';
import Link from '../../../Link/Link.vue';
import { styles, useShell, useT } from './shell';
import PasswordInput from '../../../PasswordField/PasswordField.vue';
import AuthField from './AuthField.vue';
import PasswordStrength, { type PasswordStrengthScore } from '../../../PasswordStrength/PasswordStrength.vue';

/** A password with a reveal, a Caps Lock hint, an optional link on the label row and, for a new password, the strength bar and the four rules. */
const props = withDefaults(
  defineProps<{
    label: string;
    value: string;
    placeholder: string;
    completion: 'current-password' | 'new-password';
    error?: string | undefined;
    /** Show the Forgot password? link on the label row. */
    forgot?: boolean;
    /** Show the strength bar and the four rules under the box. */
    rules?: boolean;
  }>(),
  { error: undefined, forgot: false, rules: false },
);
const emit = defineEmits<{ input: [v: string]; forgot: []; enter: [] }>();
const t = useT();
const { say } = useShell();
const id = useId();
const inputC = ref<InstanceType<typeof PasswordInput> | null>(null);
const input = computed<HTMLInputElement | null>(() => ((inputC.value?.$el as HTMLElement | undefined)?.querySelector('input') as HTMLInputElement | null) ?? null);
/** The field binds listeners on its root: only the input's own keys count (not the eye's). */
const own = (e: Event) => e.target === input.value;
const shown = ref(false);
const caps = ref(false);
defineExpose({ focus: () => input.value?.focus(), select: () => input.value?.select(), input });
const tone = computed(() => (props.error ? 'err' : caps.value ? 'warn' : undefined));
const tier = computed(() => authTier(props.value) as PasswordStrengthScore);
const ruleKey = { len: 'Len', up: 'Up', num: 'Num', sym: 'Sym' } as const;
const ruleRows = computed(() => AUTH_RULES.map((r) => ({ id: r.key, label: t(`data.signIn.rule${ruleKey[r.key]}`), test: r.test })));
const caret = (e: KeyboardEvent) => {
  caps.value = Boolean(e.getModifierState?.('CapsLock'));
};
function reveal(v: boolean) {
  shown.value = v;
  say(t(v ? 'data.signIn.shownLive' : 'data.signIn.hiddenLive'));
}
</script>

<template>
  <AuthField :id="id" :label="props.label" :tone="tone">
    <template v-if="props.forgot" #end><Link :size="13" tone="muted" :class="styles.lnkEnd" @click="emit('forgot')">{{ t('data.signIn.forgot') }}</Link></template>
    <PasswordInput
      :id="`${id}-i`"
      ref="inputC"
      :size="44"
      :state="props.error ? 'error' : 'default'"
      :revealed="shown"
      :toggle-label="t('data.signIn.showPassword')"
      :auto-complete="props.completion"
      :placeholder="props.placeholder"
      aria-required="true"
      :aria-invalid="props.error ? true : undefined"
      :aria-describedby="props.rules ? `${id}-f ${id}-r` : `${id}-f`"
      :model-value="props.value"
      @update:revealed="reveal"
      @update:model-value="(v: string) => emit('input', v)"
      @keydown="
        (e: KeyboardEvent) => {
          if (!own(e)) return;
          caret(e);
          if (e.key === 'Enter') {
            e.preventDefault();
            emit('enter');
          }
        }
      "
      @keyup="(e: KeyboardEvent) => own(e) && caret(e)"
      @focusout="(e: FocusEvent) => { if (own(e)) caps = false; }"
    />
    <PasswordStrength
      v-if="props.rules"
      :id="`${id}-r`"
      :class="styles.str"
      header=""
      :score="tier"
      :columns="2"
      text-size="md"
      :value="props.value"
      :rules="ruleRows"
      :invalid="Boolean(props.error)"
      :list-label="t('data.signIn.requirements')"
      :met-text="t('data.signIn.ruleMet')"
      :not-met-text="t('data.signIn.ruleNotMet')"
    />
    <template v-if="props.error || caps" #foot>{{ props.error || t('data.signIn.capsOn') }}</template>
  </AuthField>
</template>
