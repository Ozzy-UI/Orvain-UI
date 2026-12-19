import { motionMs, prefersReducedMotion } from '@orvain/utils';

export { prefersReducedMotion };

/** Ends an exit whose animation never reports back: past the longest exit (motion.duration.slow), with room to spare. */
const exitFallbackMs = (el: Element) => motionMs(el, 'slow') + motionMs(el, 'fast');

export interface PlayExitOptions {
  /** Leave `attr` set once the exit ends, for a caller that removes the node next
   *  (removing it first would show the element again until then). */
  keep?: boolean;
  /** Fallback delay for an exit longer than the default. */
  fallbackMs?: number | undefined;
}

/**
 * Plays an exit animation keyed on an attribute, then calls `done`.
 *
 * Setting `attr` on `el` starts the CSS exit (e.g. `.root[data-closing] .surface`);
 * `done` runs when `target`'s own animation ends, after a fallback delay, or at
 * once under reduced motion. The returned function cancels a pending exit
 * (for a re-open mid-exit) without calling `done`.
 */
export function playExit(
  el: HTMLElement,
  attr: string,
  done: () => void,
  target: Element | null = el,
  { keep = false, fallbackMs = exitFallbackMs(el) }: PlayExitOptions = {},
): () => void {
  if (prefersReducedMotion()) {
    done();
    return () => {};
  }
  let settled = false;
  const cleanup = (removeAttr: boolean) => {
    settled = true;
    target?.removeEventListener('animationend', onEnd);
    window.clearTimeout(timer);
    if (removeAttr) el.removeAttribute(attr);
  };
  const finish = () => {
    if (settled) return;
    cleanup(!keep);
    done();
  };
  // Only the target's own animation: children's animationend bubbles too.
  const onEnd = (event: Event) => {
    if (event.target === target) finish();
  };
  el.setAttribute(attr, '');
  target?.addEventListener('animationend', onEnd);
  const timer = window.setTimeout(finish, fallbackMs);
  return () => {
    if (!settled) cleanup(true);
  };
}

/**
 * Hides a leaving surface from assistive tech and the pointer while its exit
 * plays; the returned function restores what was there before.
 */
function quiet(el: HTMLElement): () => void {
  const hidden = el.getAttribute('aria-hidden');
  const wasInert = el.inert;
  el.setAttribute('aria-hidden', 'true');
  el.inert = true;
  return () => {
    if (hidden === null) el.removeAttribute('aria-hidden');
    else el.setAttribute('aria-hidden', hidden);
    el.inert = wasInert;
  };
}

/**
 * Marks `el` `[data-closing]` (its CSS plays the exit) and hides it from
 * assistive tech, then calls `onEnd` with a function that undoes both.
 * A surface whose styles define no exit (e.g. a parent kept its own
 * orvain.dev entrance) ends at once, as before. Returns a cancel.
 */
function runExit(el: HTMLElement, onEnd: (undo: () => void) => void, fallbackMs?: number): () => void {
  const before = getComputedStyle(el).animationName;
  const restore = quiet(el);
  const undo = () => {
    el.removeAttribute('data-closing');
    restore();
  };
  const cancel = playExit(el, 'data-closing', () => onEnd(undo), el, { keep: true, fallbackMs });
  // Only checked where the browser animates (jsdom has no getAnimations).
  if (typeof el.getAnimations === 'function' && el.hasAttribute('data-closing')) {
    const after = getComputedStyle(el).animationName;
    if (after === before || after === 'none') {
      cancel();
      onEnd(undo);
      return () => {};
    }
  }
  return () => {
    cancel();
    restore();
  };
}

/**
 * Starts the exit of a surface (menu, popover, tooltip, toast): once the fade
 * ends, `done` hides or unmounts it. The surface stays `[data-closing]` and
 * hidden until then; `done` gets `undo` to clear both once it is gone (or for
 * a node that stays in the DOM, hidden). Returns a cancel for a re-open mid-exit.
 */
export function startExit(el: HTMLElement, done: (undo: () => void) => void): () => void {
  return runExit(el, done);
}

/** Fade + collapse of a dismissed banner (motion.duration.exit + motion.duration.base), with room to spare. */
const dismissFallbackMs = (el: Element) => motionMs(el, 'slow') + motionMs(el, 'base');

/**
 * Plays a dismissed surface's `[data-closing]` exit, then calls `onDismissed`
 * so its parent can remove it. A parent that keeps it shows it again.
 * `--ods-exit-height` carries its height for the collapse.
 */
export function dismissWithExit(el: HTMLElement, onDismissed: () => void): () => void {
  if (prefersReducedMotion()) {
    onDismissed();
    return () => {};
  }
  el.style.setProperty('--ods-exit-height', `${el.offsetHeight}px`);
  const cancel = runExit(
    el,
    (undo) => {
      onDismissed();
      requestAnimationFrame(() => {
        if (!el.isConnected) return;
        undo();
        el.style.removeProperty('--ods-exit-height');
      });
    },
    dismissFallbackMs(el),
  );
  return () => {
    cancel();
    el.style.removeProperty('--ods-exit-height');
  };
}
