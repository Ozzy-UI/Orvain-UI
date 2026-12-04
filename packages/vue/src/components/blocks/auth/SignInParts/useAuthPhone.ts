import { computed, reactive, ref } from 'vue';
import { AUTH_DEFAULT_COUNTRY, authCountry, authDial, authDigits, authFromPaste, authGroup, authInName, authListWords, authMask, authMissingRules, authNeed, authSample } from '@orvain/utils';
import { useShell, useT } from './shell';

/** The phone number being typed: the country, the digits, and the error the field shows. */
export function useAuthPhone(initialCountry: string = AUTH_DEFAULT_COUNTRY) {
  const t = useT();
  const { say } = useShell();
  const country = ref(initialCountry);
  const digits = ref('');
  const error = ref('');
  const moved = ref(0);
  const k = computed(() => authCountry(country.value));
  const valid = computed(() => digits.value.length === authNeed(k.value));
  /** Checks the number and shows what is wrong; returns that message, or '' when the number is fine (an empty one only counts on press). */
  const check = (strict: boolean): string => {
    const n = authNeed(k.value);
    let m = '';
    if (!digits.value.length) {
      if (strict) m = t('data.signIn.phoneMissing');
    } else if (digits.value.length < n) m = t('data.signIn.phoneDigits', { where: authInName(k.value, t('data.signIn.the')), n, dial: authDial(k.value) });
    if (m) error.value = m;
    return m;
  };
  return reactive({
    country,
    digits,
    k,
    error,
    moved,
    valid,
    check,
    num: computed(() => `${authDial(k.value)} ${authGroup(digits.value, k.value.groups)}`),
    mask: computed(() => authMask(k.value, digits.value)),
    setError: (m: string) => {
      error.value = m;
    },
    clearError: () => {
      error.value = '';
    },
    setCountry: (code: string) => {
      const next = authCountry(code);
      country.value = code;
      digits.value = digits.value.slice(0, authNeed(next));
      error.value = '';
      moved.value += 1;
      say(`${next.name} ${authDial(next)}`);
    },
    fill: (c: string, d: string) => {
      country.value = c;
      digits.value = d;
    },
    fillSample: () => {
      digits.value = authSample(k.value);
    },
    /** Raw text typed or pasted into the number box. */
    edit: (raw: string) => {
      const pasted = authFromPaste(raw);
      if (pasted) {
        country.value = pasted.country.code;
        digits.value = pasted.digits;
        moved.value += 1;
        say(`${pasted.country.name} ${authDial(pasted.country)}`);
        error.value = '';
        return;
      }
      const d = authDigits(raw, k.value);
      digits.value = d;
      if (error.value && (d.length === authNeed(k.value) || !d)) error.value = '';
    },
  });
}
export type AuthPhone = ReturnType<typeof useAuthPhone>;

/** The error under a password that is not strong enough: "Add more characters and a symbol.", or "Create a password." when empty. */
export function usePasswordMessage() {
  const t = useT();
  const want = { len: 'Len', up: 'Up', num: 'Num', sym: 'Sym' } as const;
  return (v: string) => (v ? t('data.signIn.addMissing', { list: authListWords(authMissingRules(v).map((k) => t(`data.signIn.want${want[k]}`)), t('data.signIn.and')) }) : t('data.signIn.createPasswordErr'));
}
