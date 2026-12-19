import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PASSWORD_FIRST_SUGGESTION,
  PASSWORD_ROLL_MS,
  passwordGenerate,
  passwordRollFrame,
  passwordRollSettled,
  passwordSpell,
  reducedMotion,
} from '@orvain/utils';
import type { PasswordField } from './usePasswordField';

/**
 * The strong password the Suggest card offers: another one on demand, and the
 * roll that writes it into the field left to right, shown so it can be read.
 * Reduced motion places it at once. Internal to the Password popover blocks.
 */
export function usePasswordSuggest(field: PasswordField, onDone?: () => void) {
  const [suggestion, setSuggestion] = useState(PASSWORD_FIRST_SUGGESTION);
  const raf = useRef(0);
  const done = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(done.current);
    },
    [],
  );
  const { t, say, setShown, inputRef, commit, frame } = field;

  const another = useCallback(() => {
    const next = passwordGenerate();
    setSuggestion(next);
    say(t('popover.password.newSuggestion', { chars: passwordSpell(next) }));
  }, [say, t]);

  const use = useCallback(() => {
    const target = suggestion;
    setShown(true);
    inputRef.current?.focus({ preventScroll: true });
    cancelAnimationFrame(raf.current);
    const finish = () => {
      commit(target);
      say(t('popover.password.filled'));
      clearTimeout(done.current);
      done.current = setTimeout(() => onDone?.(), reducedMotion() ? 0 : 900);
    };
    if (reducedMotion()) {
      finish();
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const settled = passwordRollSettled(target.length, now - t0, PASSWORD_ROLL_MS);
      if (now - t0 < PASSWORD_ROLL_MS) {
        frame(passwordRollFrame(target, settled));
        raf.current = requestAnimationFrame(step);
      } else finish();
    };
    raf.current = requestAnimationFrame(step);
  }, [suggestion, setShown, inputRef, commit, frame, say, t, onDone]);

  return { suggestion, another, use };
}
