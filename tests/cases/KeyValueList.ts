/** Shared test-case titles for packages/{react,vue}/src/__tests__/KeyValueList.test.* */
export const keyValueList = {
  name: 'KeyValueList',
  semantics: 'is a <dl> of items, each a <div> holding the <dt> label and the <dd> value',
  defaults: 'defaults to the stacked layout, the plain label and the md size',
  props: 'layout, size, valueFirst and columns land on the list as classes',
  eyebrow: 'the deprecated eyebrow label style draws like plain (no eyebrow or uppercase class)',
  sizeXl: 'size xl lands on the list as the xl class',
  loading: 'loading sets aria-busy and draws a Skeleton in each value',
  empty: 'an empty value (null, undefined or empty text) shows the placeholder, or a custom emptyValue',
  richSlots: 'the label and value slots of an items entry take rich content',
  keyFallback: 'items without a key and with non-string labels render without a key collision',
  expose: 'the root element is reachable (ref in React, exposed el in Vue)',
  items: 'items renders one pair per entry, in order',
  icon: 'icon puts a glyph before the label',
  richLabel: 'a label can carry rich content (an element and text)',
  passThrough: 'class and data attributes reach the list and the item',
} as const;
