/**
 * Looks up a CSS Module class by a computed key, such as a variant name or
 * `` `size-${px}` ``. A key the stylesheet doesn't define (typically the
 * default variant, which the base rules already style) gives `undefined`,
 * which clsx and Vue's `:class` drop.
 *
 * The class map must still define at least one key of the key's type, so a
 * misspelt key family (`` `varaint-${v}` ``) fails to compile.
 *
 * @example clsx(styles.root, moduleClass(styles, variant))
 */
export function moduleClass<K extends string>(
  styles: Partial<Record<NoInfer<K>, string>>,
  key: K,
): string | undefined {
  return styles[key];
}
