import { ref, type Ref } from 'vue';

export type FieldInteraction = 'active' | 'focused' | undefined;

/**
 * Shared "Text Input [1.0]" focus model for the premium fields
 * (MultiPurpose, CardPayment, Search, PhoneNumber, WebLink, Currency,
 * ShareLink). Same rules as `Input`:
 *
 *  - Figma "Active" / "Typing" = the input was focused with a pointer
 *    (muted wash, #070707 border, no ring).
 *  - Figma "Focused" = focus arrived from the keyboard (white surface,
 *    #070707 border, 2px white + 2px rgba(7,7,7,.2) ring).
 *
 * `:focus-visible` can't tell the two apart because browsers treat text
 * inputs as focus-visible on click too, so the source of focus is tracked
 * here. Only the text input drives the state: focusing a button inside the
 * field (Verify, Copy, the country trigger) leaves the field at rest.
 */
export function useFieldInteraction(
  inputRef: Ref<HTMLInputElement | null>,
  isDisabled: () => boolean,
) {
  let pointerDown = false;
  const interaction = ref<FieldInteraction>(undefined);

  /** Put on the field container. A click on the padding or a decorative
   *  icon focuses the input (as a pointer focus); interactive children keep
   *  their own behaviour. */
  function onFieldPointerDown(e: PointerEvent) {
    if (isDisabled()) return;
    const target = e.target as HTMLElement;
    if (target === inputRef.value) {
      // Already focused: no focus event follows, so don't leave the flag set.
      pointerDown = document.activeElement !== inputRef.value;
      return;
    }
    if (target.closest('button, a, [role="listbox"], [role="option"]')) return;
    e.preventDefault(); // keep the caret where it is, no text-selection drag
    pointerDown = true;
    inputRef.value?.focus();
  }

  function onInputFocus() {
    interaction.value = pointerDown ? 'active' : 'focused';
    pointerDown = false;
  }

  function onInputBlur() {
    interaction.value = undefined;
  }

  return { interaction, onFieldPointerDown, onInputFocus, onInputBlur };
}
