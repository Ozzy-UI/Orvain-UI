/** A stable ref callback that moves focus to the element when it mounts (a message that replaces the control the person was on). Internal to the upload blocks. */
export const focusOnMount = (el: HTMLElement | null): void => {
  el?.focus({ preventScroll: true });
};
