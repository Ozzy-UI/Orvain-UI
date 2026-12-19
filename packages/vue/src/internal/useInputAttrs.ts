import { useAttrs } from 'vue';

/**
 * Native attributes that describe the text control itself. React's field
 * components spread `...rest` onto the `<input>` / `<textarea>`, so these
 * land on the control there; in Vue they would otherwise fall through to the
 * wrapper `<div>`.
 */
const CONTROL_ATTRS = new Set([
  'name',
  'autocomplete',
  'autofocus',
  'inputmode',
  'enterkeyhint',
  'pattern',
  'min',
  'max',
  'step',
  'minlength',
  'list',
  'form',
  'spellcheck',
  'autocapitalize',
  'autocorrect',
  'role',
  'tabindex',
]);

const isControlAttr = (key: string) => key.startsWith('aria-') || CONTROL_ATTRS.has(key);

/**
 * Splits fallthrough attrs between a field's root and its native control.
 * Use with `defineOptions({ inheritAttrs: false })` and bind the results in
 * the template (`v-bind="rootAttrs()"`, `v-bind="controlAttrs()"`):
 *   - `controlAttrs` (aria-*, name, autocomplete…) go on the `<input>` /
 *     `<textarea>`, bound after the component's own aria so a parent such as
 *     a field wrapper can set `aria-describedby` / `aria-invalid` (React parity).
 *   - `rootAttrs` (class, style, data-*, listeners, everything else) stay on
 *     the root, so existing usage keeps working.
 */
export function useInputAttrs() {
  const attrs = useAttrs();
  // Plain functions, not computeds: $attrs is not reactive for computed
  // caching, but the template re-runs these on every render.
  // An `undefined` value (e.g. Field's aria-invalid when not in error) must not
  // wipe the control's own aria, so only defined values are forwarded.
  const controlAttrs = () =>
    Object.fromEntries(
      Object.entries(attrs).filter(([k, v]) => isControlAttr(k) && v !== undefined),
    );
  const rootAttrs = () =>
    Object.fromEntries(Object.entries(attrs).filter(([k]) => !isControlAttr(k)));
  return { controlAttrs, rootAttrs };
}
