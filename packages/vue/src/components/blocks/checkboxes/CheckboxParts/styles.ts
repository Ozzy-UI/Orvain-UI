import styles from '@orvain/styles/components/blocks/checkboxes/CheckboxParts/CheckboxParts.module.css';

export { styles };

/** The class a block outside the checkboxes gives RollText (look digits): the 1.3em digit window, set on the line's bottom. */
export const rollClass = styles.roll;

/** The tone class of an icon square, an avatar or a meter segment. */
export const toneClass: Record<string, string | undefined> = {
  ink: styles.toneInk,
  blue: styles.toneBlue,
  violet: styles.toneViolet,
  green: styles.toneGreen,
  orange: styles.toneOrange,
  discord: styles.toneDiscord,
  grey: styles.toneGrey,
};

/** Props of an element that behaves as an APG checkbox: `role`, `aria-checked` and the flags. */
import { ariaChecked, type CheckMark } from '@orvain/utils';
export const checkedAttrs = (mark: CheckMark, flags: { readOnly?: boolean | undefined; disabled?: boolean | undefined; keepFocus?: boolean | undefined } = {}) => ({
  role: 'checkbox',
  'aria-checked': ariaChecked(mark),
  'aria-readonly': flags.readOnly ? true : undefined,
  'aria-disabled': flags.disabled ? true : undefined,
  tabindex: flags.disabled && !flags.keepFocus ? -1 : 0,
});

/** Props of the decorative Checkbox that draws a row's mark: the same mark and flags as `checkedAttrs`. */
export const markAttrs = (mark: CheckMark, flags: { readOnly?: boolean | undefined; disabled?: boolean | undefined } = {}) => ({
  checked: mark === true,
  indeterminate: mark === 'mixed',
  readOnly: !!flags.readOnly,
  disabled: !!flags.disabled,
});

/** Click and Space toggle; `act` gets the event (for Shift). */
export function checkboxHandlers(act: (event: MouseEvent | KeyboardEvent) => void) {
  return {
    click: (e: MouseEvent) => act(e),
    keydown: (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.target !== e.currentTarget) return;
      e.preventDefault();
      act(e);
    },
  };
}
