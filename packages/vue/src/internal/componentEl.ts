import type { ComponentPublicInstance } from 'vue';

/** The DOM element behind a template ref: the element itself, or a component's root element. */
export function componentEl<T extends HTMLElement = HTMLElement>(target: Element | ComponentPublicInstance | null): T | null {
  if (!target) return null;
  return ((target as ComponentPublicInstance).$el ?? target) as T;
}
