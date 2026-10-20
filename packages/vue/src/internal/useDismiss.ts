import { onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { addDismissLayer, type DismissReason } from '@orvain/utils';

export type { DismissReason };

/** A template ref's value: an element or a component instance. */
export type DismissTarget = Element | { $el?: unknown } | null | undefined;

const toElement = (target: DismissTarget): Element | null => {
  if (!target) return null;
  if (target instanceof Element) return target;
  const el = target.$el;
  return el instanceof Element ? el : null;
};

export interface UseDismissOptions {
  /** Listen only while the surface is open. */
  open: MaybeRefOrGetter<boolean>;
  /** Asks the owner to close (set `open` to false; `usePresence` then plays the exit). */
  onDismiss: (reason: DismissReason, event: Event) => void;
  /** Elements that count as inside: the surface, its trigger, any teleported part (template refs). */
  ignore: MaybeRefOrGetter<ReadonlyArray<MaybeRefOrGetter<DismissTarget>>>;
  /** Close on a pointer press outside. Default `true`. */
  outsidePress?: MaybeRefOrGetter<boolean>;
  /** Close on Escape while this is the topmost open surface. Default `true`. */
  escapeKey?: MaybeRefOrGetter<boolean>;
  /** Close when focus moves outside. Default `false`. */
  focusOut?: MaybeRefOrGetter<boolean>;
}

/**
 * Light-dismiss for an open surface: a pointer press outside, Escape, or
 * (opt-in) focus leaving closes it. Same contract as the React hook: nested
 * surfaces stack, so Escape closes the innermost first and a press inside a
 * submenu or teleported popover doesn't close its parent. Put the trigger in
 * `ignore`, or its own click would re-open what the press just closed.
 *
 * It only reports the request: the owner flips `open`, and `usePresence`
 * keeps the surface mounted for its exit animation.
 */
export function useDismiss({
  open,
  onDismiss,
  ignore,
  outsidePress = true,
  escapeKey = true,
  focusOut = false,
}: UseDismissOptions): void {
  let remove: (() => void) | null = null;

  watch(
    () => [toValue(open), toValue(outsidePress), toValue(escapeKey), toValue(focusOut)] as const,
    ([isOpen, press, escape, focus]) => {
      remove?.();
      remove = null;
      if (!isOpen) return;
      remove = addDismissLayer({
        getElements: () => toValue(ignore).map((target) => toElement(toValue(target))),
        onDismiss,
        outsidePress: press,
        escapeKey: escape,
        focusOut: focus,
      });
    },
    { immediate: true },
  );

  onScopeDispose(() => remove?.());
}
