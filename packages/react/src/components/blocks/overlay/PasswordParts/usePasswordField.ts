import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent, type MutableRefObject } from 'react';
import {
  enPopoverPassword,
  passwordCapsLock,
  passwordComplete,
  passwordFoot,
  passwordJoin,
  passwordMissing,
  passwordLeftAfterInput,
  passwordMet,
  passwordRuleStates,
  passwordTier,
  passwordVerdictKey,
  type OrvainTranslate,
  type PasswordFoot,
  type PasswordRuleState,
  type PasswordTier,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useAnnounce } from '../../checkboxes/CheckboxParts/useCheckboxes';
const DWELL_700_MS = 700;

export interface PasswordFieldOptions {
  /** The password the field starts with. */
  defaultValue?: string | undefined;
  /** The password changed (typed, suggested or rolled in). */
  onChange?: ((value: string) => void) | undefined;
}

export interface PasswordField {
  t: OrvainTranslate;
  /** The text of the polite live region. */
  said: string;
  say: (message: string) => void;
  value: string;
  shown: boolean;
  tier: PasswordTier;
  met: number;
  verdict: string;
  rules: PasswordRuleState[];
  foot: PasswordFoot;
  left: boolean;
  inputRef: MutableRefObject<HTMLInputElement | null>;
  boxRef: MutableRefObject<HTMLDivElement | null>;
  fieldRef: MutableRefObject<HTMLDivElement | null>;
  /** The text a typed value reports: "Fair. 2 of 4 requirements met." */
  summary: (value: string) => string;
  /** "Add an uppercase letter and a symbol." for what the value still misses. */
  addText: (value: string) => string;
  onInput: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Set the value from code (a suggestion landing): same path as typing. */
  commit: (value: string) => void;
  /** Set the value without the typing side effects (a frame of the roll). */
  frame: (value: string) => void;
  toggleShown: () => void;
  setShown: (shown: boolean) => void;
  /** Focus left the field group (the box, its chips and the card). */
  onGroupBlur: (e: FocusEvent<HTMLElement>) => void;
  onKeyEvent: (e: KeyboardEvent<HTMLInputElement>) => void;
  onCapsBlur: () => void;
  create: () => void;
}

/**
 * State of the sign-up password field the three Password popover blocks share:
 * the value, show / hide, Caps Lock, "left the field" (the rules turn red), the
 * footer line, and a verdict announced after a pause. Internal to the Password
 * popover blocks.
 */
export function usePasswordField({ defaultValue = '', onChange }: PasswordFieldOptions = {}): PasswordField {
  const t = useMessages(enPopoverPassword);
  const { say, text: said } = useAnnounce();
  const [value, setValue] = useState(defaultValue);
  const [shown, setShownState] = useState(false);
  const [left, setLeft] = useState(false);
  const [caps, setCaps] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef({ onChange, t });
  latest.current = { onChange, t };
  useEffect(() => () => clearTimeout(timer.current), []);

  const tier = passwordTier(value);
  const met = passwordMet(value);
  const summary = useCallback(
    (v: string) => t('popover.password.summary', { verdict: t(`popover.password.verdict${cap(passwordVerdictKey(passwordTier(v)))}` as 'popover.password.verdictWeak'), met: passwordMet(v) }),
    [t],
  );

  const addText = useCallback(
    (v: string) =>
      t('popover.password.footAdd', {
        list: passwordJoin(
          passwordMissing(v).map((k) => t(`popover.password.word${cap(k)}` as 'popover.password.wordLen')),
          t('popover.password.listAnd'),
        ),
      }),
    [t],
  );

  const change = (next: string) => {
    setValue(next);
    setLeft((prev) => passwordLeftAfterInput(prev, next));
    latest.current.onChange?.(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (next) say(summary(next));
    }, DWELL_700_MS);
  };

  const setShown = (on: boolean) => {
    setShownState(on);
    say(t(on ? 'popover.password.shown' : 'popover.password.hidden'));
  };

  return {
    t,
    said,
    say,
    value,
    shown,
    tier,
    met,
    verdict: t(`popover.password.verdict${cap(passwordVerdictKey(tier))}` as 'popover.password.verdictWeak'),
    rules: passwordRuleStates(value, left),
    foot: passwordFoot(value, left, caps),
    left,
    inputRef,
    boxRef,
    fieldRef,
    summary,
    addText,
    onInput: (e) => change(e.currentTarget.value),
    commit: change,
    frame: setValue,
    toggleShown: () => setShown(!shown),
    setShown,
    onGroupBlur: (e) => {
      const next = e.relatedTarget as Node | null;
      if (next && fieldRef.current?.contains(next)) return;
      setCaps(false);
      if (!value) return;
      setLeft(true);
      if (!passwordComplete(value)) say(addText(value));
    },
    onKeyEvent: (e) => setCaps(passwordCapsLock(e.nativeEvent)),
    onCapsBlur: () => setCaps(false),
    create: () => {
      if (!passwordComplete(value)) {
        inputRef.current?.focus();
        say(t('popover.password.finishFirst'));
      } else say(t('popover.password.created'));
    },
  };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
