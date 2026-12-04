import { nextTick } from 'vue';

/** Moves focus to a named element once the render that makes it exist has finished. */
export function useFocusRequest() {
  const targets = new Map<string, HTMLElement>();
  /** A function ref that files the element under these names: `:ref="register('act')"`. */
  const register = (...names: string[]) => {
    let current: HTMLElement | null = null;
    return (ref: unknown) => {
      // A library component's ref is its instance: file its root element.
      const el = ref && typeof ref === 'object' && '$el' in ref ? (ref as { $el: unknown }).$el : ref;
      if (el instanceof HTMLElement) {
        current = el;
        names.forEach((name) => targets.set(name, el));
      } else {
        names.forEach((name) => {
          if (targets.get(name) === current) targets.delete(name);
        });
      }
    };
  };
  const request = (name: string) => {
    void nextTick(() => targets.get(name)?.focus());
  };
  return { register, request };
}
