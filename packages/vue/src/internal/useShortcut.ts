import { onBeforeUnmount, onMounted, watch } from 'vue';
import { isTypingTarget, matchesShortcut, shortcutWorksWhileTyping } from '@orvain/utils';

/**
 * Runs `onShortcut` when the page-wide keyboard `shortcut()` ("Mod+K", "/") is
 * pressed, and cancels the key's default. A shortcut without Mod / Meta /
 * Control is ignored while the user types in a field. A key another handler
 * already handled (`defaultPrevented`) is left alone. Nothing is bound
 * without a shortcut. Same contract as the React hook.
 */
export function useShortcut(shortcut: () => string | undefined, onShortcut: (event: KeyboardEvent) => void): void {
  let remove: (() => void) | undefined;
  const bind = (value: string | undefined) => {
    remove?.();
    remove = undefined;
    if (!value || typeof document === 'undefined') return;
    const whileTyping = shortcutWorksWhileTyping(value);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (!matchesShortcut(event, value)) return;
      if (!whileTyping && isTypingTarget(event.target)) return;
      event.preventDefault();
      onShortcut(event);
    };
    document.addEventListener('keydown', onKeyDown);
    remove = () => document.removeEventListener('keydown', onKeyDown);
  };
  onMounted(() => bind(shortcut()));
  watch(shortcut, (value) => bind(value));
  onBeforeUnmount(() => remove?.());
}
