import { prefersReducedMotion } from './exitAnimation';
import { motionMs } from '@orvain/utils';

/** Ends a removal whose animations never report back (exit 160ms + base 220ms). */

/**
 * Plays an element's removal animation, then calls `done`.
 *
 * Setting `attr` on `el` starts the CSS animations (e.g. a tag shrinking and
 * fading, then closing the gap it leaves). `--remove-space` is set to the
 * room the element takes in its row (its width plus the row's column gap),
 * so the CSS can pull its neighbours in by exactly that much. `done` runs once
 * every animation the attribute started has finished, at once under reduced
 * motion or without the Web Animations API, or after a fallback delay.
 *
 * The owner usually unmounts the element from `done`; if it is still on the
 * page two frames later, it is restored. The returned function cancels a
 * pending removal without calling `done`.
 */
export function playRemoval(el: HTMLElement, attr: string, done: () => void): () => void {
  if (prefersReducedMotion() || typeof el.getAnimations !== 'function') {
    done();
    return () => {};
  }
  const parent = el.parentElement;
  const gap = parent ? parseFloat(getComputedStyle(parent).columnGap) || 0 : 0;
  el.style.setProperty('--remove-space', `${el.getBoundingClientRect().width + gap}px`);
  el.setAttribute(attr, '');

  let settled = false;
  const restore = () => {
    el.removeAttribute(attr);
    el.style.removeProperty('--remove-space');
  };
  const finish = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timer);
    done();
    // Kept on the page by its owner: bring it back.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (el.isConnected) restore();
      }),
    );
  };

  // Only the keyframe animations the attribute started: a hover transition that
  // `pointer-events: none` cuts short must not end the removal early.
  const animations = el.getAnimations().filter((a) => 'animationName' in a);
  const timer = window.setTimeout(finish, motionMs(undefined, 'slowest') * 1.6);
  if (animations.length === 0) finish();
  else void Promise.all(animations.map((a) => a.finished)).then(finish, finish);

  return () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timer);
    restore();
  };
}

/**
 * Removes the element of class `rootClass` that `trigger` (its × button) sits
 * in: plays its removal (`[data-removing]` in its CSS), then calls `done`.
 * A second press while it is leaving is ignored. Returns the cancel function
 * for an owner that unmounts mid-removal.
 */
export function removeClosest(
  trigger: Element,
  rootClass: string | undefined,
  done: () => void,
): (() => void) | undefined {
  const el = rootClass ? trigger.closest<HTMLElement>(`.${rootClass}`) : null;
  if (!el) {
    done();
    return undefined;
  }
  if (el.hasAttribute('data-removing')) return undefined;
  return playRemoval(el, 'data-removing', done);
}
